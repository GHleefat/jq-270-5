import { Brain, Sparkles, TrendingDown } from "lucide-react";
import { useGameStore } from "@/store/gameStore";

const AISuggestionPanel = () => {
  const { aiSuggestions, showAISuggestions, phase, cars, guides } =
    useGameStore();

  if (!showAISuggestions || phase !== "waiting") return null;

  const availableGuides = guides.filter((g) => !g.isDeployed).length;

  return (
    <div className="glass-panel rounded-2xl px-6 py-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-white font-display font-semibold text-lg flex items-center gap-2">
              AI智能疏导建议
              <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
            </div>
            <div className="text-slate-400 text-xs">
              基于实时人流密度分析，推荐疏导员最佳站位
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">可用疏导员</div>
          <div className="font-display text-2xl font-bold text-purple-400 tabular-nums">
            {availableGuides}
          </div>
        </div>
      </div>

      {aiSuggestions.length === 0 ? (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <span className="text-lg">✅</span>
          </div>
          <div>
            <div className="text-emerald-400 font-medium text-sm">
              所有候车区状态良好
            </div>
            <div className="text-emerald-300/60 text-xs">
              当前无需额外疏导，保持现状即可
            </div>
          </div>
        </div>
      ) : (
        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns: `repeat(${Math.min(aiSuggestions.length, 3)}, 1fr)`,
          }}
        >
          {aiSuggestions.map((suggestion) => {
            const car = cars.find((c) => c.id === suggestion.carId);
            if (!car) return null;

            const priorityColor =
              suggestion.priority >= 80
                ? "from-red-500 to-rose-600"
                : suggestion.priority >= 50
                  ? "from-orange-500 to-amber-600"
                  : "from-blue-500 to-cyan-600";

            const priorityBorder =
              suggestion.priority >= 80
                ? "border-red-500/50"
                : suggestion.priority >= 50
                  ? "border-orange-500/50"
                  : "border-blue-500/50";

            const priorityBg =
              suggestion.priority >= 80
                ? "bg-red-500/10"
                : suggestion.priority >= 50
                  ? "bg-orange-500/10"
                  : "bg-blue-500/10";

            return (
              <div
                key={suggestion.carId}
                className={`rounded-xl p-4 border ${priorityBorder} ${priorityBg} ai-suggestion-card`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${priorityColor} flex items-center justify-center shadow-md`}
                    >
                      <span className="font-display font-bold text-white text-sm">
                        {suggestion.carId + 1}
                      </span>
                    </div>
                    <div>
                      <div className="text-white font-semibold text-sm">
                        {suggestion.carId + 1}号车厢
                      </div>
                      <div className="text-slate-400 text-xs">
                        当前 {car.waitingPassengers}/{car.capacity} 人
                      </div>
                    </div>
                  </div>
                  <div
                    className={`px-2 py-0.5 rounded-full text-xs font-bold text-white bg-gradient-to-r ${priorityColor}`}
                  >
                    {suggestion.priority >= 80
                      ? "紧急"
                      : suggestion.priority >= 50
                        ? "推荐"
                        : "可选"}
                  </div>
                </div>
                <p className="text-slate-300 text-xs mb-2">
                  {suggestion.reason}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span>预计可减少约 {suggestion.estimatedReduction} 人</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AISuggestionPanel;
