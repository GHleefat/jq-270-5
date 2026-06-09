import { X, Settings, Train, Maximize2, Award, Brain } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import {
  MIN_CAR_COUNT,
  MAX_CAR_COUNT,
  WAITING_AREA_SIZES,
  WaitingAreaSize,
} from "@/types/game";

const SettingsPanel = () => {
  const {
    showSettingsPanel,
    toggleSettingsPanel,
    platformConfig,
    updatePlatformConfig,
    phase,
    achievements,
    achievementStats,
    showAISuggestions,
    toggleAISuggestions,
  } = useGameStore();

  if (!showSettingsPanel) return null;

  const isIdle = phase === "idle";
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop p-4">
      <div className="glass-panel rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-600/30">
        <div className="flex items-center justify-between px-8 pt-6 pb-4 border-b border-slate-700/50 sticky top-0 bg-slate-900/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-subway-blue to-subway-light flex items-center justify-center">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                游戏设置
              </h2>
              <p className="text-slate-400 text-sm">自定义站台布局和功能</p>
            </div>
          </div>
          <button
            onClick={toggleSettingsPanel}
            className="w-10 h-10 rounded-xl bg-slate-700/50 hover:bg-slate-600/60 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-8 py-6 space-y-8">
          <section>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-subway-accent rounded-full" />
              站台布局
            </h3>
            <div className="space-y-5">
              <div className="bg-slate-800/50 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Train className="w-5 h-5 text-subway-light" />
                    <span className="text-white font-medium">车厢数量</span>
                  </div>
                  <span className="font-display text-2xl font-bold text-subway-accent tabular-nums">
                    {platformConfig.carCount}
                  </span>
                </div>
                <p className="text-slate-400 text-sm mb-4">
                  设置列车的车厢节数，更多车厢意味着更大的疏导挑战
                </p>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={MIN_CAR_COUNT}
                    max={MAX_CAR_COUNT}
                    step={1}
                    value={platformConfig.carCount}
                    onChange={(e) =>
                      updatePlatformConfig({
                        carCount: parseInt(e.target.value, 10),
                      })
                    }
                    disabled={!isIdle}
                    className="flex-1 h-2 bg-slate-700 rounded-full appearance-none cursor-pointer accent-subway-accent disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{MIN_CAR_COUNT}</span>
                    <span>—</span>
                    <span>{MAX_CAR_COUNT}</span>
                  </div>
                </div>
                {!isIdle && (
                  <p className="text-subway-warning text-xs mt-3 flex items-center gap-1">
                    ⚠️ 游戏进行中无法修改车厢数量，请重新开始游戏
                  </p>
                )}
              </div>

              <div className="bg-slate-800/50 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Maximize2 className="w-5 h-5 text-subway-light" />
                    <span className="text-white font-medium">候车区大小</span>
                  </div>
                  <span className="font-display text-lg font-semibold text-subway-accent">
                    {WAITING_AREA_SIZES[platformConfig.waitingAreaSize].label}
                  </span>
                </div>
                <p className="text-slate-400 text-sm mb-4">
                  调整候车区域的显示尺寸，游戏开始前可修改
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {(Object.keys(WAITING_AREA_SIZES) as WaitingAreaSize[]).map(
                    (size) => (
                      <button
                        key={size}
                        onClick={() => {
                          if (!isIdle) return;
                          updatePlatformConfig({ waitingAreaSize: size });
                        }}
                        disabled={!isIdle}
                        className={`px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                          platformConfig.waitingAreaSize === size
                            ? "bg-gradient-to-r from-subway-accent to-cyan-600 text-white shadow-lg shadow-subway-accent/30"
                            : isIdle
                              ? "bg-slate-700/50 text-slate-300 hover:bg-slate-600/60 border border-slate-600/40"
                              : "bg-slate-800/50 text-slate-500 border border-slate-700/40 cursor-not-allowed opacity-50"
                        }`}
                      >
                        {WAITING_AREA_SIZES[size].label}
                      </button>
                    ),
                  )}
                </div>
                {!isIdle && (
                  <p className="text-subway-warning text-xs mt-3 flex items-center gap-1">
                    ⚠️ 游戏进行中无法修改候车区大小，请重新开始游戏
                  </p>
                )}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-subway-accent rounded-full" />
              智能辅助
            </h3>
            <div className="bg-slate-800/50 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-400" />
                  <div>
                    <span className="text-white font-medium">AI疏导建议</span>
                    <p className="text-slate-400 text-sm mt-0.5">
                      根据实时人流推荐疏导员最佳站位
                    </p>
                  </div>
                </div>
                <button
                  onClick={toggleAISuggestions}
                  className={`relative w-14 h-8 rounded-full transition-colors ${
                    showAISuggestions
                      ? "bg-gradient-to-r from-purple-500 to-pink-500"
                      : "bg-slate-600"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${
                      showAISuggestions ? "translate-x-7" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-yellow-400 rounded-full" />
              成就收藏
              <span className="ml-auto text-sm font-normal text-slate-400">
                {unlockedCount}/{achievements.length} 已解锁
              </span>
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`rounded-2xl p-4 border transition-all ${
                    achievement.unlocked
                      ? "bg-gradient-to-br from-yellow-500/10 to-amber-500/5 border-yellow-500/30"
                      : "bg-slate-800/30 border-slate-700/40 opacity-60"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${
                        achievement.unlocked
                          ? "bg-gradient-to-br from-yellow-400 to-amber-600"
                          : "bg-slate-700 grayscale"
                      }`}
                    >
                      {achievement.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`font-semibold text-sm ${
                          achievement.unlocked
                            ? "text-yellow-300"
                            : "text-slate-400"
                        }`}
                      >
                        {achievement.name}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="bg-slate-800/40 rounded-xl p-3 text-center">
                <Award className="w-5 h-5 text-subway-accent mx-auto mb-1" />
                <div className="font-display text-lg font-bold text-white">
                  {achievementStats.maxConsecutiveOnTime}
                </div>
                <div className="text-xs text-slate-500">最长连续准点</div>
              </div>
              <div className="bg-slate-800/40 rounded-xl p-3 text-center">
                <div className="text-xl mb-1">🚇</div>
                <div className="font-display text-lg font-bold text-white">
                  {achievementStats.gamesPlayed}
                </div>
                <div className="text-xs text-slate-500">游戏局数</div>
              </div>
              <div className="bg-slate-800/40 rounded-xl p-3 text-center">
                <div className="text-xl mb-1">⭐</div>
                <div className="font-display text-lg font-bold text-white">
                  {achievementStats.bestGrade ?? "-"}
                </div>
                <div className="text-xs text-slate-500">最佳评级</div>
              </div>
            </div>
          </section>
        </div>

        <div className="px-8 py-5 border-t border-slate-700/50 flex items-center justify-end">
          <button
            onClick={toggleSettingsPanel}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-subway-accent to-cyan-600 text-white font-semibold hover:shadow-lg hover:shadow-subway-accent/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            完成设置
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
