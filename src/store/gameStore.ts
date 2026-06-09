import { create } from "zustand";
import {
  GameState,
  Car,
  Guide,
  RoundResult,
  PlatformConfig,
  Achievement,
  AchievementStats,
  AISuggestion,
  ACHIEVEMENTS,
  DEFAULT_CAR_COUNT,
  CAR_CAPACITY,
  TOTAL_GUIDES,
  WAITING_TIME,
  MAX_ROUNDS,
  GUIDE_REDUCTION_RATE,
  ON_TIME_BONUS,
  WaitingAreaSize,
} from "@/types/game";

const createInitialCars = (count: number): Car[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    capacity: CAR_CAPACITY,
    waitingPassengers: 0,
    boardedPassengers: 0,
    guides: 0,
  }));
};

const createInitialGuides = (): Guide[] => {
  return Array.from({ length: TOTAL_GUIDES }, (_, i) => ({
    id: i,
    isDeployed: false,
    deployedCarId: null,
  }));
};

const createInitialAchievements = (): Achievement[] => {
  return ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false }));
};

const createInitialAchievementStats = (): AchievementStats => ({
  consecutiveOnTimeRounds: 0,
  maxConsecutiveOnTime: 0,
  totalOnTimeRounds: 0,
  totalPerfectRounds: 0,
  guidesUsedEfficiency: 0,
  totalScore: 0,
  gamesPlayed: 0,
  bestGrade: null,
});

const createInitialPlatformConfig = (): PlatformConfig => ({
  carCount: DEFAULT_CAR_COUNT,
  waitingAreaSize: "medium" as WaitingAreaSize,
});

const generateRandomPassengers = (
  level: number,
  carCount: number,
): number[] => {
  const basePassengers = 20 + level * 8;
  const result: number[] = [];
  let remaining = basePassengers;

  for (let i = 0; i < carCount; i++) {
    if (i === carCount - 1) {
      result.push(remaining);
    } else {
      const minShare = Math.max(
        2,
        Math.floor((basePassengers / carCount) * 0.3),
      );
      const maxShare = Math.floor((basePassengers / carCount) * 2.5);
      const share =
        Math.floor(Math.random() * (maxShare - minShare + 1)) + minShare;
      const actual = Math.min(share, remaining);
      result.push(actual);
      remaining -= actual;
    }
  }

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const applyGuideEffect = (cars: Car[]): Car[] => {
  const result = cars.map((c) => ({ ...c }));
  const sourceCarIds: number[] = [];
  let totalToMove = 0;

  for (let i = 0; i < result.length; i++) {
    const car = result[i];
    if (car.guides > 0 && car.waitingPassengers > 0) {
      const moveCount = Math.min(
        car.waitingPassengers,
        Math.max(
          1,
          Math.floor(car.waitingPassengers * GUIDE_REDUCTION_RATE * car.guides),
        ),
      );
      if (moveCount > 0) {
        sourceCarIds.push(car.id);
        totalToMove += moveCount;
        result[i] = {
          ...car,
          waitingPassengers: car.waitingPassengers - moveCount,
        };
      }
    }
  }

  if (totalToMove === 0) return result;

  const targetCars = result
    .filter((c) => !sourceCarIds.includes(c.id))
    .sort((a, b) => a.waitingPassengers - b.waitingPassengers);

  const targets =
    targetCars.length > 0
      ? targetCars
      : result.sort((a, b) => a.waitingPassengers - b.waitingPassengers);

  let remaining = totalToMove;
  let idx = 0;
  while (remaining > 0 && idx < 10000) {
    const target = targets[idx % targets.length];
    const carIdx = result.findIndex((c) => c.id === target.id);
    result[carIdx] = {
      ...result[carIdx],
      waitingPassengers: result[carIdx].waitingPassengers + 1,
    };
    remaining--;
    idx++;
  }

  return result;
};

const redistributeOverflow = (cars: Car[]): Car[] => {
  const result = cars.map((c) => ({ ...c }));

  for (let iter = 0; iter < 10; iter++) {
    let changed = false;
    for (let i = 0; i < result.length; i++) {
      if (result[i].waitingPassengers > result[i].capacity) {
        const overflow = result[i].waitingPassengers - result[i].capacity;
        const underflowCars = result
          .map((c, idx) => ({ car: c, idx }))
          .filter(
            ({ car }) =>
              car.waitingPassengers < car.capacity && car.id !== result[i].id,
          )
          .sort((a, b) => a.car.waitingPassengers - b.car.waitingPassengers);

        if (underflowCars.length === 0) continue;

        let toMove = overflow;
        let ui = 0;
        while (toMove > 0 && ui < underflowCars.length) {
          const { car: underCar, idx: underIdx } = underflowCars[ui];
          const slot = underCar.capacity - underCar.waitingPassengers;
          if (slot > 0) {
            const move = Math.min(1, slot, toMove);
            result[i] = {
              ...result[i],
              waitingPassengers: result[i].waitingPassengers - move,
            };
            result[underIdx] = {
              ...result[underIdx],
              waitingPassengers: result[underIdx].waitingPassengers + move,
            };
            toMove -= move;
            changed = true;
          }
          ui++;
        }
      }
    }
    if (!changed) break;
  }

  return result;
};

const computeAISuggestions = (
  cars: Car[],
  availableGuides: number,
): AISuggestion[] => {
  if (availableGuides <= 0) return [];

  const suggestions: AISuggestion[] = cars
    .map((car) => {
      const densityRatio = car.waitingPassengers / car.capacity;
      let priority = 0;
      let reason = "";
      let estimatedReduction = 0;

      if (densityRatio > 1) {
        priority = 100;
        reason = "已超载！急需疏导";
        estimatedReduction = Math.floor(
          car.waitingPassengers * GUIDE_REDUCTION_RATE,
        );
      } else if (densityRatio > 0.85) {
        priority = 80;
        reason = "接近满载，强烈建议疏导";
        estimatedReduction = Math.floor(
          car.waitingPassengers * GUIDE_REDUCTION_RATE,
        );
      } else if (densityRatio > 0.7) {
        priority = 50;
        reason = "密度较高，建议疏导";
        estimatedReduction = Math.floor(
          car.waitingPassengers * GUIDE_REDUCTION_RATE,
        );
      } else if (densityRatio > 0.5) {
        priority = 20;
        reason = "密度适中，可选疏导";
        estimatedReduction = Math.floor(
          car.waitingPassengers * GUIDE_REDUCTION_RATE,
        );
      } else {
        priority = 0;
        reason = "密度较低，无需疏导";
      }

      if (car.guides > 0) {
        priority = Math.max(0, priority - 30 * car.guides);
      }

      return {
        carId: car.id,
        priority,
        reason,
        estimatedReduction,
      };
    })
    .filter((s) => s.priority > 0)
    .sort((a, b) => b.priority - a.priority);

  return suggestions.slice(0, Math.max(availableGuides, 3));
};

const getGrade = (
  score: number,
  round: number,
): { grade: string; color: string; desc: string } => {
  if (round === 0)
    return { grade: "N/A", color: "text-slate-400", desc: "暂无评级" };
  const avgScore = score / round;
  if (avgScore >= 120)
    return { grade: "S", color: "text-yellow-400", desc: "完美调度！" };
  if (avgScore >= 80)
    return { grade: "A", color: "text-subway-success", desc: "优秀调度！" };
  if (avgScore >= 50)
    return { grade: "B", color: "text-subway-accent", desc: "良好调度" };
  if (avgScore >= 20)
    return { grade: "C", color: "text-subway-warning", desc: "需要改进" };
  return { grade: "D", color: "text-subway-danger", desc: "加强练习" };
};

export const useGameStore = create<GameState>((set, get) => ({
  score: 0,
  level: 1,
  round: 0,
  maxRounds: MAX_ROUNDS,
  countdown: WAITING_TIME,
  phase: "idle",
  delays: 0,
  cars: createInitialCars(DEFAULT_CAR_COUNT),
  guides: createInitialGuides(),
  totalGuides: TOTAL_GUIDES,
  lastRoundResults: null,
  trainVisible: false,
  showResultModal: false,
  boardingProgress: 0,

  platformConfig: createInitialPlatformConfig(),
  achievements: createInitialAchievements(),
  achievementStats: createInitialAchievementStats(),
  aiSuggestions: [],
  showAISuggestions: true,
  showSettingsPanel: false,

  initGame: () => {
    const config = get().platformConfig;
    set({
      score: 0,
      level: 1,
      round: 0,
      countdown: WAITING_TIME,
      phase: "idle",
      delays: 0,
      cars: createInitialCars(config.carCount),
      guides: createInitialGuides(),
      lastRoundResults: null,
      trainVisible: false,
      showResultModal: false,
      boardingProgress: 0,
      aiSuggestions: [],
    });
  },

  startRound: () => {
    const state = get();
    const passengers = generateRandomPassengers(
      state.level,
      state.platformConfig.carCount,
    );
    const newCars = state.cars.map((car, i) => ({
      ...car,
      waitingPassengers: passengers[i],
      boardedPassengers: 0,
      guides: 0,
      initialWaiting: undefined,
      finalBoarded: undefined,
    }));
    const resetGuides = createInitialGuides();

    set({
      cars: newCars,
      guides: resetGuides,
      countdown: WAITING_TIME,
      phase: "waiting",
      round: state.round + 1,
      trainVisible: false,
      lastRoundResults: null,
      showResultModal: false,
      boardingProgress: 0,
    });

    setTimeout(() => {
      get().calculateAISuggestions();
    }, 100);
  },

  deployGuide: (guideId: number, carId: number) => {
    const state = get();
    if (state.phase !== "waiting") return;

    const guide = state.guides.find((g) => g.id === guideId);
    if (!guide || guide.isDeployed) return;

    const newGuides = state.guides.map((g) =>
      g.id === guideId ? { ...g, isDeployed: true, deployedCarId: carId } : g,
    );
    let newCars = state.cars.map((c) =>
      c.id === carId ? { ...c, guides: c.guides + 1 } : c,
    );

    newCars = applyGuideEffect(newCars);
    newCars = redistributeOverflow(newCars);

    const availableAfter = newGuides.filter((g) => !g.isDeployed).length;
    const newSuggestions = computeAISuggestions(newCars, availableAfter);

    set({ guides: newGuides, cars: newCars, aiSuggestions: newSuggestions });
  },

  recallGuide: (guideId: number) => {
    const state = get();
    if (state.phase !== "waiting") return;

    const guide = state.guides.find((g) => g.id === guideId);
    if (!guide || !guide.isDeployed || guide.deployedCarId === null) return;

    const carId = guide.deployedCarId;
    const newGuides = state.guides.map((g) =>
      g.id === guideId ? { ...g, isDeployed: false, deployedCarId: null } : g,
    );
    const newCars = state.cars.map((c) =>
      c.id === carId ? { ...c, guides: Math.max(0, c.guides - 1) } : c,
    );

    const availableAfter = newGuides.filter((g) => !g.isDeployed).length;
    const newSuggestions = computeAISuggestions(newCars, availableAfter);

    set({ guides: newGuides, cars: newCars, aiSuggestions: newSuggestions });
  },

  tickCountdown: () => {
    const state = get();
    if (state.phase !== "waiting") return;

    const newCountdown = state.countdown - 1;
    if (newCountdown <= 0) {
      get().triggerBoarding();
    } else {
      set({ countdown: newCountdown });
    }
  },

  triggerBoarding: () => {
    const state = get();
    const carsWithInitial = state.cars.map((car) => ({
      ...car,
      initialWaiting: car.waitingPassengers,
      finalBoarded: Math.min(car.waitingPassengers, car.capacity + 5),
      boardedPassengers: 0,
    }));
    set({
      phase: "boarding",
      trainVisible: true,
      countdown: 3,
      boardingProgress: 0,
      cars: carsWithInitial,
      aiSuggestions: [],
    });
  },

  tickBoarding: () => {
    const state = get();
    if (state.phase !== "boarding") return;

    const step = 10;
    const newProgress = Math.min(state.boardingProgress + step, 100);

    if (newProgress >= 100) {
      const finalCars = state.cars.map((car) => ({
        ...car,
        boardedPassengers: car.finalBoarded ?? car.boardedPassengers,
        waitingPassengers: 0,
        initialWaiting: undefined,
        finalBoarded: undefined,
      }));
      set({ cars: finalCars, boardingProgress: 100 });
      setTimeout(() => {
        get().calculateResults();
      }, 400);
    } else {
      const updatedCars = state.cars.map((car) => {
        const init = car.initialWaiting ?? car.waitingPassengers;
        const final = car.finalBoarded ?? car.boardedPassengers;
        const boarded = Math.floor(final * (newProgress / 100));
        const waiting = Math.max(0, init - boarded);
        return {
          ...car,
          boardedPassengers: boarded,
          waitingPassengers: waiting,
        };
      });
      set({ cars: updatedCars, boardingProgress: newProgress });
    }
  },

  calculateResults: () => {
    const state = get();
    let totalPenalty = 0;
    let totalBonus = 0;
    const results: RoundResult[] = [];
    let overloadCount = 0;

    state.cars.forEach((car) => {
      const boarded = car.boardedPassengers;
      const isOverloaded = boarded > car.capacity;
      const delayPenalty = isOverloaded
        ? Math.ceil((boarded - car.capacity) * 10)
        : 0;

      if (isOverloaded) {
        overloadCount++;
        totalPenalty += delayPenalty;
      }

      results.push({
        carId: car.id,
        boarded,
        capacity: car.capacity,
        isOverloaded,
        delayPenalty,
      });
    });

    if (overloadCount === 0) {
      totalBonus = ON_TIME_BONUS + state.level * 10;
    }

    const roundScore = totalBonus - totalPenalty;
    const isGameOver = state.round >= state.maxRounds;
    const onTime = overloadCount === 0;

    const deployedGuides = state.guides.filter((g) => g.isDeployed).length;
    const allGuidesUsed = deployedGuides === state.totalGuides;

    const newStats: AchievementStats = {
      ...state.achievementStats,
      consecutiveOnTimeRounds: onTime
        ? state.achievementStats.consecutiveOnTimeRounds + 1
        : 0,
      maxConsecutiveOnTime: onTime
        ? Math.max(
            state.achievementStats.maxConsecutiveOnTime,
            state.achievementStats.consecutiveOnTimeRounds + 1,
          )
        : state.achievementStats.maxConsecutiveOnTime,
      totalOnTimeRounds: onTime
        ? state.achievementStats.totalOnTimeRounds + 1
        : state.achievementStats.totalOnTimeRounds,
      totalPerfectRounds:
        onTime && allGuidesUsed
          ? state.achievementStats.totalPerfectRounds + 1
          : state.achievementStats.totalPerfectRounds,
      totalScore: state.score + roundScore,
      gamesPlayed: isGameOver
        ? state.achievementStats.gamesPlayed + 1
        : state.achievementStats.gamesPlayed,
    };

    if (isGameOver) {
      const gradeInfo = getGrade(state.score + roundScore, state.round);
      newStats.bestGrade = state.achievementStats.bestGrade
        ? gradeInfo.grade > state.achievementStats.bestGrade
          ? gradeInfo.grade
          : state.achievementStats.bestGrade
        : gradeInfo.grade;
    }

    set({
      score: Math.max(0, state.score + roundScore),
      delays: state.delays + overloadCount,
      lastRoundResults: results,
      phase: isGameOver ? "gameover" : "result",
      showResultModal: true,
      achievementStats: newStats,
    });

    setTimeout(() => {
      get().checkAchievements();
    }, 50);
  },

  nextRound: () => {
    const state = get();
    const newLevel = state.round % 2 === 0 ? state.level + 1 : state.level;
    set({ level: newLevel, trainVisible: false, showResultModal: false });
    get().startRound();
  },

  closeResultModal: () => {
    set({ showResultModal: false });
  },

  addPassengers: (carId: number, count: number) => {
    const state = get();
    if (state.phase !== "waiting") return;

    let newCars = state.cars.map((c) =>
      c.id === carId
        ? { ...c, waitingPassengers: c.waitingPassengers + count }
        : c,
    );
    newCars = redistributeOverflow(newCars);

    const availableGuides = state.guides.filter((g) => !g.isDeployed).length;
    const newSuggestions = computeAISuggestions(newCars, availableGuides);

    set({ cars: newCars, aiSuggestions: newSuggestions });
  },

  redistributePassengers: () => {
    const state = get();
    const newCars = redistributeOverflow(state.cars);

    const availableGuides = state.guides.filter((g) => !g.isDeployed).length;
    const newSuggestions = computeAISuggestions(newCars, availableGuides);

    set({ cars: newCars, aiSuggestions: newSuggestions });
  },

  updatePlatformConfig: (config: Partial<PlatformConfig>) => {
    const state = get();
    const newConfig = { ...state.platformConfig, ...config };

    if (state.phase === "idle") {
      set({
        platformConfig: newConfig,
        cars: createInitialCars(
          newConfig.carCount ?? state.platformConfig.carCount,
        ),
      });
    } else {
      set({ platformConfig: newConfig });
    }
  },

  toggleAISuggestions: () => {
    set((state) => ({ showAISuggestions: !state.showAISuggestions }));
  },

  toggleSettingsPanel: () => {
    set((state) => ({ showSettingsPanel: !state.showSettingsPanel }));
  },

  calculateAISuggestions: () => {
    const state = get();
    const availableGuides = state.guides.filter((g) => !g.isDeployed).length;
    const suggestions = computeAISuggestions(state.cars, availableGuides);
    set({ aiSuggestions: suggestions });
  },

  checkAchievements: () => {
    const state = get();
    const stats = state.achievementStats;
    const newAchievements = [...state.achievements];
    let changed = false;

    const unlockAchievement = (id: string) => {
      const idx = newAchievements.findIndex((a) => a.id === id);
      if (idx !== -1 && !newAchievements[idx].unlocked) {
        newAchievements[idx] = {
          ...newAchievements[idx],
          unlocked: true,
          unlockedAt: Date.now(),
        };
        changed = true;
      }
    };

    if (stats.consecutiveOnTimeRounds >= 1) {
      unlockAchievement("first_on_time");
    }
    if (stats.consecutiveOnTimeRounds >= 3) {
      unlockAchievement("three_consecutive");
    }
    if (stats.consecutiveOnTimeRounds >= 5) {
      unlockAchievement("five_consecutive");
    }
    if (state.phase === "gameover" && state.delays === 0) {
      unlockAchievement("perfect_game");
    }
    if (stats.totalScore >= 500) {
      unlockAchievement("high_score");
    }
    if (state.phase === "gameover") {
      const gradeInfo = getGrade(state.score, state.round);
      if (gradeInfo.grade === "S") {
        unlockAchievement("s_grade");
      }
    }
    if (stats.totalPerfectRounds >= 1) {
      unlockAchievement("efficient_guide");
    }

    if (changed) {
      set({ achievements: newAchievements });
    }
  },
}));
