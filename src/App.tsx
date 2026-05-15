import React, { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { Camera, Monitor, Smartphone, Camera as CameraIcon, Video, VideoOff, RefreshCcw, Check, Copy, Share2, Circle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import confetti from "canvas-confetti";

// --- Types ---
type AppMode = "idle" | "remote" | "camera";

// --- Socket Manager ---
const socket: Socket = io();

// --- Components ---

const Header = () => (
  <header className="py-6 px-4 border-b border-white/10 flex items-center justify-between">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
        <CameraIcon className="w-5 h-5 text-white" />
      </div>
      <h1 className="text-xl font-bold tracking-tight">Remote Shutter</h1>
    </div>
    <div className="text-xs font-mono text-slate-400 bg-white/5 py-1 px-2 rounded">
      v1.0.0
    </div>
  </header>
);

const Landing = ({ onSelectMode }: { onSelectMode: (mode: AppMode) => void }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="max-w-md mx-auto mt-20 p-6 text-center"
  >
    <h2 className="text-3xl font-bold mb-4">¿Cómo quieres usar este dispositivo?</h2>
    <p className="text-slate-400 mb-10">Convierte tu PC en un control remoto o tu iPhone en una cámara inalámbrica.</p>
    
    <div className="grid grid-cols-1 gap-4">
      <button 
        onClick={() => onSelectMode("remote")}
        className="group relative overflow-hidden bg-white/5 border border-white/10 hover:border-blue-500/50 hover:bg-blue-500/5 p-6 rounded-2xl transition-all text-left"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
            <Monitor className="w-8 h-8 text-blue-500" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Modo Control (PC)</h3>
            <p className="text-sm text-slate-500">Usa este dispositivo para disparar la cámara.</p>
          </div>
        </div>
      </button>

      <button 
        onClick={() => onSelectMode("camera")}
        className="group relative overflow-hidden bg-white/5 border border-white/10 hover:border-green-500/50 hover:bg-green-500/5 p-6 rounded-2xl transition-all text-left"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors">
            <Smartphone className="w-8 h-8 text-green-500" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Modo Cámara (iPhone)</h3>
            <p className="text-sm text-slate-500">Usa este dispositivo como la cámara principal.</p>
          </div>
        </div>
      </button>
    </div>
  </motion.div>
);

const RemoteControl = ({ roomId }: { roomId: string }) => {
  const [copied, setCopied] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const baseUrl = process.env.APP_URL || window.location.origin;
  const shareUrl = `${baseUrl}/?room=${roomId}&mode=camera`;

  useEffect(() => {
    socket.on("user-joined", () => {
      setIsConnected(true);
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.8 }
      });
    });
    return () => { socket.off("user-joined"); };
  }, []);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCapture = () => {
    socket.emit("capture-photo", roomId);
  };

  const handleToggleRecord = () => {
    socket.emit("toggle-record", roomId);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-lg mx-auto py-10 px-6"
    >
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 mb-8 text-center relative overflow-hidden">
        {isConnected && (
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-green-500/20 text-green-500 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-green-500/50">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            iPhone Conectado
          </div>
        )}

        <h3 className="text-xl font-semibold mb-6">Conecta tu iPhone</h3>
        <div className="bg-white p-4 rounded-2xl inline-block mb-6 shadow-xl leading-none">
          <QRCodeSVG value={shareUrl} size={180} />
        </div>
        <p className="text-sm text-slate-400 mb-4 px-6">
          {isConnected 
            ? "¡Vínculo establecido! Ahora puedes controlar la cámara desde aquí abajo." 
            : "Escanea el código QR desde tu iPhone. Si recibes un error 403, abre la versión 'Shared' del sitio."}
        </p>
        
        <div className="flex items-center gap-2 bg-black/20 p-2 rounded-xl border border-white/5 mx-auto max-w-[300px]">
          <input 
            type="text" 
            readOnly 
            value={shareUrl} 
            className="bg-transparent border-none text-[10px] flex-1 px-2 focus:ring-0 text-slate-500 overflow-hidden text-ellipsis whitespace-nowrap"
          />
          <button 
            onClick={copyToClipboard}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
          >
            {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className={`flex justify-center gap-12 py-10 rounded-3xl transition-all ${isConnected ? 'bg-blue-600/10 border border-blue-500/30' : 'bg-white/5 border border-white/10 opacity-50 grayscale'}`}>
          <div className="text-center">
            <button 
              disabled={!isConnected}
              onClick={handleCapture}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center hover:enabled:scale-110 active:enabled:scale-95 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)] mb-3 disabled:cursor-not-allowed"
            >
              <div className="w-16 h-16 border-2 border-slate-900 rounded-full" />
            </button>
            <span className="text-sm font-medium">Foto</span>
          </div>

          <div className="text-center">
            <button 
              disabled={!isConnected}
              onClick={handleToggleRecord}
              className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center hover:enabled:scale-110 active:enabled:scale-95 transition-transform shadow-[0_0_20px_rgba(220,38,38,0.3)] mb-3 disabled:cursor-not-allowed"
            >
              <Circle className="w-8 h-8 fill-white text-white" />
            </button>
            <span className="text-sm font-medium text-red-500">Grabar</span>
          </div>
        </div>
        {!isConnected && (
            <p className="text-center text-[10px] text-slate-600 mt-2 italic">Esperando conexión para habilitar controles...</p>
        )}
      </div>
    </motion.div>
  );
};

const CameraView = ({ roomId }: { roomId: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    async function setupCamera() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: "environment" },
          audio: true 
        });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      } catch (err) {
        console.error("Camera access denied:", err);
      }
    }
    setupCamera();

    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const takePhoto = () => {
    if (!videoRef.current) return;
    
    // Flash effect
    const flash = document.createElement('div');
    flash.className = 'fixed inset-0 bg-white z-50 pointer-events-none opacity-100 transition-opacity duration-300';
    document.body.appendChild(flash);
    setTimeout(() => { flash.style.opacity = '0'; setTimeout(() => flash.remove(), 300); }, 50);

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL("image/png");
      
      // Auto download for demo purposes
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `photo-${Date.now()}.png`;
      link.click();
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      if (!stream) return;
      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `video-${Date.now()}.webm`;
        a.click();
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    }
  };

  useEffect(() => {
    socket.on("do-capture-photo", takePhoto);
    socket.on("do-toggle-record", toggleRecording);
    return () => {
      socket.off("do-capture-photo");
      socket.off("do-toggle-record");
    }
  }, [stream, isRecording]);

  return (
    <div className="fixed inset-0 bg-black flex flex-col">
      <div className="relative flex-1">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover"
        />
        
        {isRecording && (
          <div className="absolute top-6 left-6 flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full animate-pulse">
            <div className="w-2 h-2 bg-white rounded-full" />
            <span className="text-xs font-bold uppercase tracking-widest">REC</span>
          </div>
        )}

        {/* Mock Shutter on camera for manual use */}
        <div className="absolute bottom-10 left-0 right-0 flex justify-center items-center gap-8">
           <button 
              onClick={takePhoto}
              className="w-16 h-16 bg-white/20 backdrop-blur-md border-2 border-white rounded-full flex items-center justify-center"
            >
              <div className="w-12 h-12 bg-white rounded-full" />
            </button>
        </div>
      </div>
      
      <div className="p-4 bg-slate-900 flex items-center justify-between">
        <span className="text-xs text-slate-500">ID Sesión: {roomId}</span>
        <button 
          onClick={() => window.location.reload()}
          className="p-2 hover:bg-white/10 rounded-lg text-slate-400"
        >
          <RefreshCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [mode, setMode] = useState<AppMode>("idle");
  const [roomId, setRoomId] = useState("");

  useEffect(() => {
    // Sync mode and room from URL if present
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get("room");
    const modeParam = params.get("mode") as AppMode;

    if (roomParam) {
      setRoomId(roomParam);
      socket.emit("join-room", roomParam);
      if (modeParam) setMode(modeParam);
    } else {
      const newRoomId = Math.random().toString(36).substring(2, 8).toUpperCase();
      setRoomId(newRoomId);
      socket.emit("join-room", newRoomId);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-500/30">
      {mode !== "camera" && <Header />}
      
      <main>
        <AnimatePresence mode="wait">
          {mode === "idle" && (
            <Landing key="landing" onSelectMode={setMode} />
          )}
          
          {mode === "remote" && (
            <RemoteControl key="remote" roomId={roomId} />
          )}
          
          {mode === "camera" && (
            <CameraView key="camera" roomId={roomId} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
