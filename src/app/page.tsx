"use client";
import { useState, useEffect, useCallback } from "react";
import {
  GameScreen,
  ZoneAlert,
  CapturedPhoto,
  LabelData,
  PlayerStats,
  MOCK_ZONES,
} from "./components/GameState";
import HomeScreen from "./components/HomeScreen";
import ExploreScreen from "./components/ExploreScreen";
import CameraScreen from "./components/CameraScreen";
import PuzzleScreen from "./components/PuzzleScreen";
import ResultScreen from "./components/ResultScreen";

function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function Home() {
  const [screen, setScreen] = useState<GameScreen>("home");
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [zones, setZones] = useState<ZoneAlert[]>([]);
  const [selectedZone, setSelectedZone] = useState<ZoneAlert | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<CapturedPhoto | null>(
    null
  );
  const [labels, setLabels] = useState<LabelData | null>(null);
  const [xpEarned, setXpEarned] = useState(0);
  const [stats, setStats] = useState<PlayerStats>({
    totalXP: 0,
    catches: 0,
    badges: [],
    streak: 0,
  });
  const [proximityAlert, setProximityAlert] = useState<ZoneAlert | null>(null);
  const [showProximityAlert, setShowProximityAlert] = useState(false);

  // Get user location
  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        // Fallback: use Chicago loop coords for demo
        setUserLocation({ lat: 41.8781, lng: -87.6298 });
      },
      { enableHighAccuracy: true, maximumAge: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // Calculate zones with distances + proximity alerts
  useEffect(() => {
    if (!userLocation) return;

    const zonesWithDistance: ZoneAlert[] = MOCK_ZONES.map((z) => ({
      ...z,
      distance: haversineDistance(
        userLocation.lat,
        userLocation.lng,
        z.lat,
        z.lng
      ),
    })).sort((a, b) => a.distance - b.distance);

    setZones(zonesWithDistance);

    // Check proximity (within 500m for demo — real app: 50m)
    const nearestInRange = zonesWithDistance.find((z) => z.distance < 500);
    if (nearestInRange && proximityAlert?.id !== nearestInRange.id) {
      setProximityAlert(nearestInRange);
      setShowProximityAlert(true);
      // Auto-dismiss after 5s
      setTimeout(() => setShowProximityAlert(false), 5000);
    }
  }, [userLocation, proximityAlert?.id]);

  const handleExplore = () => setScreen("explore");

  const handleSelectZone = (zone: ZoneAlert) => {
    setSelectedZone(zone);
    setScreen("camera");
  };

  const handleCapture = (photo: CapturedPhoto) => {
    setCapturedPhoto(photo);
    setScreen("puzzle");
  };

  const handlePuzzleComplete = useCallback(
    (newLabels: LabelData) => {
      setLabels(newLabels);
      const baseXP = selectedZone?.xpValue || 200;
      const bonuses =
        (newLabels.snowCoverage === "heavy" ? 150 : 0) +
        (newLabels.lighting === "night" ? 100 : 0) +
        newLabels.objects.length * 50;
      const earned = baseXP + bonuses;
      setXpEarned(earned);
      setStats((prev) => ({
        totalXP: prev.totalXP + earned,
        catches: prev.catches + 1,
        badges:
          prev.catches + 1 >= 3 && !prev.badges.includes("Snow Barrel Slayer")
            ? [...prev.badges, "Snow Barrel Slayer"]
            : prev.badges,
        streak: prev.streak + 1,
      }));
      setScreen("result");
    },
    [selectedZone]
  );

  const handleHome = () => {
    setSelectedZone(null);
    setCapturedPhoto(null);
    setLabels(null);
    setScreen("home");
  };

  return (
    <div className="max-w-md mx-auto relative">
      {/* Proximity Alert Toast */}
      {showProximityAlert && proximityAlert && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] animate-bounce cursor-pointer"
          onClick={() => {
            setShowProximityAlert(false);
            setSelectedZone(proximityAlert);
            setScreen("camera");
          }}
        >
          <div className="bg-orange-500 rounded-2xl p-4 shadow-2xl flex items-center gap-3">
            <div className="text-3xl">{proximityAlert.critterEmoji}</div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-black text-sm">
                Zone Beast Nearby!
              </p>
              <p className="text-xs text-black/70 truncate">
                {proximityAlert.name} —{" "}
                {Math.round(proximityAlert.distance)}m away
              </p>
            </div>
            <span className="text-black font-bold text-xs">TAP</span>
          </div>
        </div>
      )}

      {screen === "home" && (
        <HomeScreen
          stats={stats}
          onExplore={handleExplore}
          nearbyCount={zones.length}
        />
      )}
      {screen === "explore" && (
        <ExploreScreen
          zones={zones}
          onBack={handleHome}
          onSelectZone={handleSelectZone}
          userLocation={userLocation}
        />
      )}
      {screen === "camera" && selectedZone && (
        <CameraScreen
          zone={selectedZone}
          onBack={() => setScreen("explore")}
          onCapture={handleCapture}
          userLocation={userLocation}
        />
      )}
      {screen === "puzzle" && capturedPhoto && selectedZone && (
        <PuzzleScreen
          photo={capturedPhoto}
          zone={selectedZone}
          onBack={() => setScreen("camera")}
          onComplete={handlePuzzleComplete}
        />
      )}
      {screen === "result" &&
        capturedPhoto &&
        selectedZone &&
        labels && (
          <ResultScreen
            photo={capturedPhoto}
            zone={selectedZone}
            labels={labels}
            xpEarned={xpEarned}
            onHome={handleHome}
          />
        )}
    </div>
  );
}
