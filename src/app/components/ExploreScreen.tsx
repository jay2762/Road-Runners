"use client";
import { ZoneAlert } from "./GameState";
import { ArrowLeft, MapPin, AlertTriangle, Navigation } from "lucide-react";

interface ExploreScreenProps {
  zones: ZoneAlert[];
  onBack: () => void;
  onSelectZone: (zone: ZoneAlert) => void;
  userLocation: { lat: number; lng: number } | null;
}

const typeColors: Record<string, string> = {
  construction: "from-orange-500 to-red-500",
  pothole: "from-yellow-500 to-orange-500",
  lane_shift: "from-blue-500 to-purple-500",
  barricade: "from-red-500 to-pink-500",
};

const typeIcons: Record<string, string> = {
  construction: "🚧",
  pothole: "🕳️",
  lane_shift: "↔️",
  barricade: "🚫",
};

export default function ExploreScreen({ zones, onBack, onSelectZone, userLocation }: ExploreScreenProps) {
  return (
    <div className="min-h-screen p-4 pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 rounded-xl bg-white/5 border border-white/10 active:scale-95 transition-transform">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold">Nearby Zones</h2>
          <p className="text-xs text-gray-400">
            {userLocation ? `📍 ${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : "📍 Getting location..."}
          </p>
        </div>
      </div>

      {/* Alert Banner */}
      {zones.length > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4 mb-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-orange-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-orange-300">Zone Beasts Detected!</p>
            <p className="text-xs text-gray-400 mt-1">{zones.length} construction zones nearby. Tap one to start scanning!</p>
          </div>
        </div>
      )}

      {/* Zone List */}
      <div className="space-y-3">
        {zones.map((zone) => (
          <button
            key={zone.id}
            onClick={() => onSelectZone(zone)}
            className="w-full text-left bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 active:scale-[0.98] transition-all hover:border-orange-500/40"
          >
            <div className="flex items-start gap-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${typeColors[zone.type]} flex items-center justify-center text-2xl shrink-0`}>
                {typeIcons[zone.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm truncate">{zone.name}</h3>
                  <span className="text-orange-400 text-xs font-bold ml-2 whitespace-nowrap">+{zone.xpValue} XP</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">{zone.description}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Navigation size={10} />
                    {zone.distance < 1000 ? `${Math.round(zone.distance)}m` : `${(zone.distance / 1000).toFixed(1)}km`}
                  </span>
                  <span className="text-xs text-gray-500">
                    Critter: <span className="text-amber-400">{zone.critterEmoji} {zone.critterName}</span>
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {zones.length === 0 && (
        <div className="text-center mt-20">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-gray-400">No zones detected nearby</p>
          <p className="text-xs text-gray-500 mt-2">Try walking closer to a construction area, or use Demo Mode</p>
        </div>
      )}

      {/* Demo Mode hint */}
      <div className="mt-6 text-center">
        <p className="text-xs text-gray-600">Demo mode: All zones shown regardless of distance</p>
      </div>
    </div>
  );
}
