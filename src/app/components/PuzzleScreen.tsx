"use client";
import { useState, useCallback } from "react";
import { CapturedPhoto, ZoneAlert, LabelData, PUZZLE_ITEMS, DROP_CATEGORIES } from "./GameState";
import { ArrowLeft, Check, ChevronRight, Sparkles } from "lucide-react";

interface PuzzleScreenProps {
  photo: CapturedPhoto;
  zone: ZoneAlert;
  onBack: () => void;
  onComplete: (labels: LabelData) => void;
}

type PuzzleStep = "sort" | "snow" | "lane" | "lighting" | "status";

export default function PuzzleScreen({ photo, zone, onBack, onComplete }: PuzzleScreenProps) {
  const [step, setStep] = useState<PuzzleStep>("sort");
  const [items, setItems] = useState(PUZZLE_ITEMS.map((p) => ({ ...p, placed: false })));
  const [placements, setPlacements] = useState<Record<string, string[]>>({});
  const [dragOverCategory, setDragOverCategory] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [snowCoverage, setSnowCoverage] = useState<LabelData["snowCoverage"]>(null);
  const [laneShift, setLaneShift] = useState<LabelData["laneShift"]>(null);
  const [lighting, setLighting] = useState<LabelData["lighting"]>(null);
  const [zoneStatus, setZoneStatus] = useState<LabelData["zoneStatus"]>(null);
  const [shakeWrong, setShakeWrong] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    e.dataTransfer.setData("text/plain", itemId);
  };

  const handleTouchDrop = useCallback((itemId: string, categoryId: string) => {
    const item = PUZZLE_ITEMS.find((p) => p.id === itemId);
    if (!item) return;

    if (item.category === categoryId) {
      setItems((prev) => prev.map((p) => (p.id === itemId ? { ...p, placed: true } : p)));
      setPlacements((prev) => ({
        ...prev,
        [categoryId]: [...(prev[categoryId] || []), itemId],
      }));
      setScore((s) => s + 100);
    } else {
      setShakeWrong(itemId);
      setTimeout(() => setShakeWrong(null), 500);
      setScore((s) => Math.max(0, s - 25));
    }
  }, []);

  const handleDrop = (e: React.DragEvent, categoryId: string) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData("text/plain");
    handleTouchDrop(itemId, categoryId);
    setDragOverCategory(null);
  };

  const handleDragOver = (e: React.DragEvent, categoryId: string) => {
    e.preventDefault();
    setDragOverCategory(categoryId);
  };

  const handleDragLeave = () => {
    setDragOverCategory(null);
  };

  const allPlaced = items.every((i) => i.placed);

  const nextStep = () => {
    const steps: PuzzleStep[] = ["sort", "snow", "lane", "lighting", "status"];
    const currentIdx = steps.indexOf(step);
    if (currentIdx < steps.length - 1) {
      setStep(steps[currentIdx + 1]);
    } else {
      const detectedObjects = Object.entries(placements).flatMap(([, ids]) =>
        ids.map((id) => PUZZLE_ITEMS.find((p) => p.id === id)?.label || "")
      );
      onComplete({
        snowCoverage,
        laneShift,
        lighting,
        zoneStatus,
        objects: detectedObjects,
      });
    }
  };

  const canProceed = () => {
    switch (step) {
      case "sort": return allPlaced;
      case "snow": return snowCoverage !== null;
      case "lane": return laneShift !== null;
      case "lighting": return lighting !== null;
      case "status": return zoneStatus !== null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f0f1a]">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 border-b border-white/10">
        <button onClick={onBack} className="p-2 rounded-xl bg-white/5 active:scale-95 transition-transform">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h2 className="text-sm font-bold">Classify Your Catch</h2>
          <p className="text-xs text-gray-500">{zone.critterEmoji} {zone.critterName}</p>
        </div>
        <div className="bg-orange-500/20 rounded-full px-3 py-1 flex items-center gap-1">
          <Sparkles size={12} className="text-orange-400" />
          <span className="text-sm font-bold text-orange-400">{score}</span>
        </div>
      </div>

      {/* Photo Preview */}
      <div className="relative h-40 overflow-hidden">
        <img src={photo.dataUrl} alt="Captured" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0f0f1a]" />
      </div>

      {/* Step Progress */}
      <div className="flex gap-1 px-4 py-3">
        {(["sort", "snow", "lane", "lighting", "status"] as PuzzleStep[]).map((s, i) => (
          <div
            key={s}
            className={`flex-1 h-1.5 rounded-full transition-all ${
              s === step ? "bg-orange-500" : i < ["sort", "snow", "lane", "lighting", "status"].indexOf(step) ? "bg-orange-500/60" : "bg-white/10"
            }`}
          />
        ))}
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {step === "sort" && (
          <div>
            <h3 className="text-lg font-bold mb-1">🧩 Organize the Barriers!</h3>
            <p className="text-xs text-gray-400 mb-4">Drag each item to the correct category. Tap an item then tap a category on mobile.</p>

            {/* Draggable Items */}
            <div className="flex flex-wrap gap-2 mb-4">
              {items.filter((i) => !i.placed).map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  className={`drag-item bg-white/10 rounded-xl px-3 py-2 border border-white/20 flex items-center gap-2 text-sm active:scale-95 transition-transform cursor-pointer ${
                    shakeWrong === item.id ? "shake-anim border-red-500" : ""
                  }`}
                  onClick={() => {
                    // Mobile: tap item then tap category
                    const sel = document.querySelector(".selected-item");
                    if (sel) sel.classList.remove("selected-item", "ring-2", "ring-orange-500");
                    document.getElementById(`item-${item.id}`)?.classList.add("selected-item", "ring-2", "ring-orange-500");
                  }}
                  id={`item-${item.id}`}
                >
                  <span className="text-lg">{item.emoji}</span>
                  <span>{item.label}</span>
                </div>
              ))}
              {allPlaced && (
                <div className="w-full text-center py-3">
                  <span className="text-green-400 text-sm font-bold">✅ All items classified!</span>
                </div>
              )}
            </div>

            {/* Drop Categories */}
            <div className="space-y-2">
              {DROP_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className={`drop-zone rounded-xl p-3 border-2 border-dashed transition-all ${
                    dragOverCategory === cat.id ? "border-orange-500 bg-orange-500/10" : "border-white/10 bg-white/5"
                  }`}
                  onDragOver={(e) => handleDragOver(e, cat.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, cat.id)}
                  onClick={() => {
                    // Mobile: tap category after selecting item
                    const sel = document.querySelector(".selected-item");
                    if (sel) {
                      const itemId = sel.id.replace("item-", "");
                      handleTouchDrop(itemId, cat.id);
                      sel.classList.remove("selected-item", "ring-2", "ring-orange-500");
                    }
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{cat.emoji}</span>
                    <span className="text-sm font-semibold" style={{ color: cat.color }}>{cat.label}</span>
                    {placements[cat.id]?.length > 0 && (
                      <span className="ml-auto bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded-full">
                        {placements[cat.id].length} placed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === "snow" && (
          <QuickChoice
            title="❄️ Snow on the Barriers?"
            subtitle="How much snow covers the construction objects?"
            options={[
              { value: "none", label: "None", emoji: "☀️" },
              { value: "light", label: "Light Dusting", emoji: "🌨️" },
              { value: "heavy", label: "Heavy Coverage", emoji: "❄️" },
            ]}
            selected={snowCoverage}
            onSelect={(v) => setSnowCoverage(v as LabelData["snowCoverage"])}
          />
        )}

        {step === "lane" && (
          <QuickChoice
            title="🛣️ Lane Shift Type?"
            subtitle="What kind of temporary lane change is present?"
            options={[
              { value: "left_merge", label: "Merge Left", emoji: "⬅️" },
              { value: "right_merge", label: "Merge Right", emoji: "➡️" },
              { value: "narrowed", label: "Narrowed", emoji: "↔️" },
              { value: "blocked", label: "Blocked", emoji: "🚫" },
            ]}
            selected={laneShift}
            onSelect={(v) => setLaneShift(v as LabelData["laneShift"])}
          />
        )}

        {step === "lighting" && (
          <QuickChoice
            title="💡 Lighting Condition?"
            subtitle="Current visibility at the construction zone"
            options={[
              { value: "daylight", label: "Daylight", emoji: "☀️" },
              { value: "dusk", label: "Dusk/Dawn", emoji: "🌅" },
              { value: "night", label: "Night/Low-Light", emoji: "🌙" },
            ]}
            selected={lighting}
            onSelect={(v) => setLighting(v as LabelData["lighting"])}
          />
        )}

        {step === "status" && (
          <QuickChoice
            title="🚧 Zone Status?"
            subtitle="Is this construction zone currently active?"
            options={[
              { value: "active", label: "Active", emoji: "🟢" },
              { value: "inactive", label: "Inactive", emoji: "🔴" },
            ]}
            selected={zoneStatus}
            onSelect={(v) => setZoneStatus(v as LabelData["zoneStatus"])}
          />
        )}
      </div>

      {/* Bottom action */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0f0f1a] via-[#0f0f1a] to-transparent">
        <button
          onClick={nextStep}
          disabled={!canProceed()}
          className="w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-gradient-to-r from-orange-500 to-amber-500 text-black active:scale-95"
        >
          {step === "status" ? (
            <>
              <Check size={20} /> Submit Catch
            </>
          ) : (
            <>
              Next <ChevronRight size={20} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function QuickChoice({
  title,
  subtitle,
  options,
  selected,
  onSelect,
}: {
  title: string;
  subtitle: string;
  options: { value: string; label: string; emoji: string }[];
  selected: string | null;
  onSelect: (value: string) => void;
}) {
  return (
    <div>
      <h3 className="text-lg font-bold mb-1">{title}</h3>
      <p className="text-xs text-gray-400 mb-4">{subtitle}</p>
      <div className="space-y-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className={`w-full text-left rounded-xl p-4 border-2 flex items-center gap-3 transition-all active:scale-[0.98] ${
              selected === opt.value
                ? "border-orange-500 bg-orange-500/15"
                : "border-white/10 bg-white/5 hover:border-white/20"
            }`}
          >
            <span className="text-2xl">{opt.emoji}</span>
            <span className="font-semibold">{opt.label}</span>
            {selected === opt.value && (
              <Check size={18} className="ml-auto text-orange-400" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
