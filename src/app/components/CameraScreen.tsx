"use client";
import { useRef, useState, useCallback, useEffect } from "react";
import { ZoneAlert, CapturedPhoto } from "./GameState";
import { ArrowLeft, Camera, RotateCcw, Zap } from "lucide-react";

interface CameraScreenProps {
  zone: ZoneAlert;
  onBack: () => void;
  onCapture: (photo: CapturedPhoto) => void;
  userLocation: { lat: number; lng: number } | null;
}

export default function CameraScreen({ zone, onBack, onCapture, userLocation }: CameraScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [isReady, setIsReady] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [critterVisible, setCritterVisible] = useState(false);

  const startCamera = useCallback(async (facing: "environment" | "user") => {
    try {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        await videoRef.current.play();
      }
      setStream(newStream);
      setIsReady(true);
    } catch {
      console.error("Camera access denied or unavailable");
      setIsReady(false);
    }
  }, [stream]);

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setCritterVisible(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 200);

    onCapture({
      dataUrl,
      timestamp: Date.now(),
      location: userLocation,
    });
  };

  const toggleCamera = () => {
    const newFacing = facingMode === "environment" ? "user" : "environment";
    setFacingMode(newFacing);
    startCamera(newFacing);
  };

  return (
    <div className="relative min-h-screen bg-black flex flex-col">
      {/* Camera Feed */}
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover absolute inset-0"
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Flash overlay */}
        {showFlash && <div className="absolute inset-0 bg-white z-30 pointer-events-none" />}

        {/* AR Overlay - Critter */}
        {critterVisible && (
          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <div className="float-anim text-center">
              <div className="text-8xl drop-shadow-2xl">{zone.critterEmoji}</div>
              <div className="mt-2 bg-black/60 backdrop-blur-sm rounded-full px-4 py-1.5 border border-orange-500/50">
                <p className="text-orange-400 text-sm font-bold">{zone.critterName}</p>
                <p className="text-xs text-gray-300">+{zone.xpValue} XP</p>
              </div>
            </div>
          </div>
        )}

        {/* AR scan lines */}
        <div className="absolute inset-0 z-5 pointer-events-none">
          <div className="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-orange-500/60 rounded-tl-xl" />
          <div className="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-orange-500/60 rounded-tr-xl" />
          <div className="absolute bottom-32 left-8 w-16 h-16 border-b-2 border-l-2 border-orange-500/60 rounded-bl-xl" />
          <div className="absolute bottom-32 right-8 w-16 h-16 border-b-2 border-r-2 border-orange-500/60 rounded-br-xl" />
        </div>

        {/* Top info bar */}
        <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/80 to-transparent p-4 pt-6">
          <div className="flex items-center justify-between">
            <button onClick={onBack} className="p-2 rounded-xl bg-black/40 backdrop-blur-sm active:scale-95 transition-transform">
              <ArrowLeft size={20} className="text-white" />
            </button>
            <div className="bg-black/40 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2">
              <Zap size={14} className="text-orange-400" />
              <span className="text-xs font-bold text-orange-300">{zone.type.toUpperCase()}</span>
            </div>
            <button onClick={toggleCamera} className="p-2 rounded-xl bg-black/40 backdrop-blur-sm active:scale-95 transition-transform">
              <RotateCcw size={20} className="text-white" />
            </button>
          </div>
        </div>

        {/* Zone info banner */}
        <div className="absolute bottom-36 left-4 right-4 z-20">
          <div className="bg-black/60 backdrop-blur-md rounded-2xl p-3 border border-orange-500/30">
            <p className="text-sm font-bold text-orange-300">{zone.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{zone.description}</p>
          </div>
        </div>
      </div>

      {/* Bottom capture bar */}
      <div className="bg-black/90 backdrop-blur-sm p-6 flex items-center justify-center gap-6 z-20">
        <p className="text-xs text-gray-500 text-center absolute left-4">
          Point at the<br />construction zone
        </p>
        <button
          onClick={handleCapture}
          disabled={!isReady}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg active:scale-90 transition-transform disabled:opacity-50 ring-4 ring-white/20"
        >
          <Camera size={32} className="text-white" />
        </button>
        <p className="text-xs text-gray-500 text-center absolute right-4">
          Tap to<br />catch!
        </p>
      </div>
    </div>
  );
}
