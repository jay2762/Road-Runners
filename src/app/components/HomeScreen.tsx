"use client";
import { PlayerStats } from "./GameState";
import { MapPin, Camera, Trophy, Zap } from "lucide-react";

interface HomeScreenProps {
  stats: PlayerStats;
  onExplore: () => void;
  nearbyCount: number;
}

export default function HomeScreen({ stats, onExplore, nearbyCount }: HomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-between min-h-screen p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="text-center z-10 mt-8">
        <div className="text-6xl mb-4 float-anim">🐉</div>
        <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
          ROAD RUNNERS
        </h1>
        <p className="text-sm text-gray-400 mt-1 tracking-widest uppercase">
          Chicago Construction Scanner
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-sm z-10">
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-orange-400 mb-1">
            <Zap size={16} />
            <span className="text-xs uppercase tracking-wider">XP</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalXP.toLocaleString()}</p>
        </div>
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-amber-400 mb-1">
            <Camera size={16} />
            <span className="text-xs uppercase tracking-wider">Catches</span>
          </div>
          <p className="text-2xl font-bold">{stats.catches}</p>
        </div>
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-yellow-400 mb-1">
            <Trophy size={16} />
            <span className="text-xs uppercase tracking-wider">Streak</span>
          </div>
          <p className="text-2xl font-bold">{stats.streak}🔥</p>
        </div>
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
          <div className="flex items-center gap-2 text-green-400 mb-1">
            <MapPin size={16} />
            <span className="text-xs uppercase tracking-wider">Nearby</span>
          </div>
          <p className="text-2xl font-bold">{nearbyCount}</p>
        </div>
      </div>

      {/* Badges */}
      {stats.badges.length > 0 && (
        <div className="flex gap-2 flex-wrap justify-center z-10">
          {stats.badges.map((badge, i) => (
            <span key={i} className="bg-orange-500/20 text-orange-300 text-xs px-3 py-1 rounded-full border border-orange-500/30">
              {badge}
            </span>
          ))}
        </div>
      )}

      {/* Explore Button */}
      <div className="w-full max-w-sm z-10 mb-8">
        <button
          onClick={onExplore}
          className="w-full py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-orange-500 to-amber-500 text-black shadow-lg active:scale-95 transition-transform pulse-glow relative"
        >
          <span className="flex items-center justify-center gap-2">
            <MapPin size={20} />
            EXPLORE & CATCH
          </span>
          {nearbyCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold animate-bounce">
              {nearbyCount}
            </span>
          )}
        </button>
        <p className="text-center text-xs text-gray-500 mt-3">
          Walk near construction zones to find Zone Beasts
        </p>
      </div>
    </div>
  );
}
