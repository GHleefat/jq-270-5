import { useState, DragEvent } from "react";
import { Users, Shield, AlertTriangle, Sparkles } from "lucide-react";
import {
  Car as CarType,
  WaitingAreaSize,
  WAITING_AREA_SIZES,
} from "@/types/game";
import { useGameStore } from "@/store/gameStore";

interface WaitingAreaProps {
  car: CarType;
  size: WaitingAreaSize;
}

const WaitingArea = ({ car, size }: WaitingAreaProps) => {
  const {
    phase,
    deployGuide,
    guides,
    recallGuide,
    boardingProgress,
    aiSuggestions,
    showAISuggestions,
  } = useGameStore();
  const [isDragOver, setIsDragOver] = useState(false);

  const densityRatio = car.waitingPassengers / car.capacity;
  const isOverloaded = densityRatio > 1;
  const isWarning = densityRatio > 0.75 && !isOverloaded;

  const aiSuggestion = aiSuggestions.find((s) => s.carId === car.id);
  const hasSuggestion =
    showAISuggestions && aiSuggestion && phase === "waiting";

  const densityColor = isOverloaded
    ? "from-subway-danger to-red-700"
    : isWarning
      ? "from-subway-warning to-orange-600"
      : densityRatio > 0.4
        ? "from-subway-light to-subway-blue"
        : "from-subway-success to-emerald-700";

  const bgColor = isOverloaded
    ? "bg-red-950/40"
    : isWarning
      ? "bg-orange-950/30"
      : hasSuggestion
        ? "bg-purple-950/30"
        : "bg-slate-800/40";

  const borderColor = isDragOver
    ? "border-subway-accent"
    : hasSuggestion
      ? "border-purple-500/60"
      : isOverloaded
        ? "border-subway-danger/60"
        : isWarning
          ? "border-subway-warning/50"
          : "border-slate-600/40";

  const glowClass = isOverloaded
    ? "glow-danger"
    : isWarning
      ? "glow-warning"
      : hasSuggestion
        ? "glow-ai"
        : "";

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (phase === "waiting") {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const guideId = parseInt(e.dataTransfer.getData("guideId"), 10);
    if (!isNaN(guideId)) {
      deployGuide(guideId, car.id);
    }
  };

  const deployedGuides = guides.filter((g) => g.deployedCarId === car.id);

  const handleGuideClick = (guideId: number) => {
    if (phase === "waiting") {
      recallGuide(guideId);
    }
  };

  const passengerDots = Math.min(
    car.waitingPassengers,
    size === "large" ? 30 : size === "medium" ? 20 : 15,
  );
  const minHeight = WAITING_AREA_SIZES[size].minHeight;

  return (
    <div
      className={`drop-zone relative rounded-2xl border-2 ${borderColor} ${bgColor} ${glowClass} p-4 flex flex-col transition-all duration-300 ${isDragOver ? "drag-over" : ""} ${hasSuggestion ? "ai-highlight" : ""}`}
      style={{ minHeight }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {hasSuggestion && (
        <div className="absolute -top-2 -right-2 flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full shadow-lg animate-pulse">
          <Sparkles className="w-3 h-3" />
          {aiSuggestion!.priority >= 80
            ? "优先"
            : aiSuggestion!.priority >= 50
              ? "推荐"
              : "建议"}
        </div>
      )}

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`${size === "small" ? "w-7 h-7" : "w-8 h-8"} rounded-lg bg-slate-700/80 flex items-center justify-center border border-slate-600`}
          >
            <span
              className={`font-display font-bold ${size === "small" ? "text-xs" : "text-sm"} text-white`}
            >
              {car.id + 1}
            </span>
          </div>
          <span
            className={`text-slate-300 ${size === "small" ? "text-xs" : "text-sm"} font-medium`}
          >
            车厢 {car.id + 1}
          </span>
        </div>

        {deployedGuides.length > 0 && (
          <div className="flex -space-x-2">
            {deployedGuides.map((g) => (
              <button
                key={g.id}
                onClick={() => handleGuideClick(g.id)}
                title="点击回收疏导员"
                className={`${size === "small" ? "w-6 h-6" : "w-7 h-7"} rounded-full bg-gradient-to-br from-subway-accent to-cyan-600 border-2 border-slate-900 flex items-center justify-center shadow-md hover:scale-110 transition-transform`}
              >
                <Shield
                  className={`${size === "small" ? "w-3 h-3" : "w-3.5 h-3.5"} text-white`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mb-3">
        <Users
          className={`${size === "small" ? "w-3.5 h-3.5" : "w-4 h-4"} ${isOverloaded ? "text-subway-danger" : isWarning ? "text-subway-warning" : "text-slate-400"}`}
        />
        <span
          className={`font-display ${size === "small" ? "text-lg" : "text-xl"} font-bold tabular-nums ${isOverloaded ? "text-subway-danger" : isWarning ? "text-subway-warning" : "text-white"}`}
        >
          {car.waitingPassengers}
        </span>
        <span
          className={`text-slate-500 ${size === "small" ? "text-xs" : "text-sm"}`}
        >
          / {car.capacity}
        </span>
        {isOverloaded && (
          <AlertTriangle
            className={`${size === "small" ? "w-3.5 h-3.5" : "w-4 h-4"} text-subway-danger animate-pulse`}
          />
        )}
      </div>

      <div
        className={`${size === "small" ? "h-2" : "h-2.5"} bg-slate-700/50 rounded-full overflow-hidden mb-3`}
      >
        <div
          className={`h-full density-bar rounded-full bg-gradient-to-r ${densityColor}`}
          style={{ width: `${Math.min(densityRatio * 100, 120)}%` }}
        />
      </div>

      <div className="flex-1 flex flex-wrap gap-1 items-end content-end">
        {Array.from({ length: passengerDots }).map((_, i) => (
          <div
            key={i}
            className={`passenger-dot ${size === "small" ? "w-2.5 h-2.5" : "w-3 h-3"} rounded-full bg-gradient-to-br ${isOverloaded ? "from-red-400 to-subway-danger" : isWarning ? "from-orange-400 to-subway-warning" : "from-blue-400 to-subway-light"}`}
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
        {car.waitingPassengers > passengerDots && (
          <span
            className={`text-xs text-slate-400 ml-1 ${size === "small" ? "text-[10px]" : ""}`}
          >
            +{car.waitingPassengers - passengerDots}
          </span>
        )}
      </div>

      {phase === "waiting" && size !== "small" && (
        <div className="absolute bottom-2 right-2 text-xs text-slate-500">
          拖拽疏导员到此处
        </div>
      )}

      {hasSuggestion && size !== "small" && (
        <div className="absolute bottom-2 left-2 text-xs text-purple-400 font-medium">
          {aiSuggestion!.reason}
        </div>
      )}

      {phase === "boarding" && (
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-subway-accent/20 to-transparent flex items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              <div
                className="w-1.5 h-1.5 bg-subway-accent rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
              />
              <div
                className="w-1.5 h-1.5 bg-subway-accent rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <div
                className="w-1.5 h-1.5 bg-subway-accent rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
            </div>
            <span className="text-subway-accent text-xs font-medium">
              上车中 {boardingProgress}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default WaitingArea;
