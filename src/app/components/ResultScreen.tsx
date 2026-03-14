"use client";
import { CapturedPhoto, ZoneAlert, LabelData } from "./GameState";
import { Home, Share2, Download, Sparkles, MapPin, Clock, Camera } from "lucide-react";

interface ResultScreenProps {
  photo: CapturedPhoto;
  zone: ZoneAlert;
  labels: LabelData;
  xpEarned: number;
  onHome: () => void;
}

export default function ResultScreen({ photo, zone, labels, xpEarned, onHome }: ResultScreenProps) {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Road Runners",
          text: `I just caught a ${zone.critterName} and earned ${xpEarned} XP! Training AVs to handle Chicago winter construction zones 🐉🚧`,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    }
  };

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = photo.dataUrl;
    a.download = `zone-critter-${Date.now()}.jpg`;
    a.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f0f1a] p-4">
      {/* Celebration Header */}
      <div className="text-center mt-6 mb-4">
        <div className="text-7xl mb-3 float-anim">{zone.critterEmoji}</div>
        <h1 className="text-2xl font-black bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
          {zone.critterName} Caught!
        </h1>
        <div className="flex items-center justify-center gap-2 mt-2">
          <Sparkles size={16} className="text-orange-400" />
          <span className="text-xl font-bold text-orange-400">+{xpEarned} XP</span>
        </div>
      </div>

      {/* Photo Card */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 mb-4">
        <img src={photo.dataUrl} alt="Captured zone" className="w-full h-48 object-cover" />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
          <p className="text-xs text-white/80 flex items-center gap-1">
            <MapPin size={10} />
            {photo.location ? `${photo.location.lat.toFixed(4)}, ${photo.location.lng.toFixed(4)}` : "Location unavailable"}
          </p>
          <p className="text-xs text-white/60 flex items-center gap-1 mt-0.5">
            <Clock size={10} />
            {new Date(photo.timestamp).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Labels Summary */}
      <div className="bg-white/5 rounded-2xl p-4 border border-white/10 mb-4">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <Camera size={14} className="text-orange-400" />
          Your Annotations
        </h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-white/5 rounded-xl p-2.5">
            <span className="text-gray-400">Snow Coverage</span>
            <p className="font-bold mt-0.5 capitalize">{labels.snowCoverage || "—"}</p>
          </div>
          <div className="bg-white/5 rounded-xl p-2.5">
            <span className="text-gray-400">Lane Shift</span>
            <p className="font-bold mt-0.5 capitalize">{labels.laneShift?.replace("_", " ") || "—"}</p>
          </div>
          <div className="bg-white/5 rounded-xl p-2.5">
            <span className="text-gray-400">Lighting</span>
            <p className="font-bold mt-0.5 capitalize">{labels.lighting || "—"}</p>
          </div>
          <div className="bg-white/5 rounded-xl p-2.5">
            <span className="text-gray-400">Zone Status</span>
            <p className="font-bold mt-0.5 capitalize">{labels.zoneStatus || "—"}</p>
          </div>
        </div>
        {labels.objects.length > 0 && (
          <div className="mt-2">
            <span className="text-xs text-gray-400">Detected Objects:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {labels.objects.map((obj, i) => (
                <span key={i} className="bg-orange-500/20 text-orange-300 text-xs px-2 py-0.5 rounded-full">
                  {obj}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Impact Message */}
      <div className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-2xl p-4 border border-orange-500/20 mb-6">
        <p className="text-sm font-bold text-orange-300 mb-1">🎯 Dataset Impact</p>
        <p className="text-xs text-gray-300 leading-relaxed">
          Your catch added a rare <strong className="text-orange-400">{labels.lighting} {labels.snowCoverage !== "none" ? "snow-covered" : ""} {zone.type}</strong> scene
          to the Chicago Winter Construction Dataset. This will help train autonomous vehicles to safely navigate
          construction zones in winter conditions!
        </p>
      </div>

      {/* Actions */}
      <div className="space-y-2 mb-4">
        <div className="flex gap-2">
          <button
            onClick={handleShare}
            className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center gap-2 text-sm active:scale-95 transition-transform"
          >
            <Share2 size={16} /> Share
          </button>
          <button
            onClick={handleDownload}
            className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center gap-2 text-sm active:scale-95 transition-transform"
          >
            <Download size={16} /> Save Photo
          </button>
        </div>
        <button
          onClick={onHome}
          className="w-full py-4 rounded-2xl font-bold bg-gradient-to-r from-orange-500 to-amber-500 text-black flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <Home size={20} /> Catch More!
        </button>
      </div>
    </div>
  );
}
