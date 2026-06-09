export interface Car {
  id: number;
  capacity: number;
  waitingPassengers: number;
  boardedPassengers: number;
  guides: number;
  initialWaiting?: number;
  finalBoarded?: number;
}

export interface Guide {
  id: number;
  isDeployed: boolean;
  deployedCarId: number | null;
}

export type GamePhase = "idle" | "waiting" | "boarding" | "result" | "gameover";

export interface RoundResult {
  carId: number;
  boarded: number;
  capacity: number;
  isOverloaded: boolean;
  delayPenalty: number;
}

export type WaitingAreaSize = "small" | "medium" | "large";

export interface PlatformConfig {
  carCount: number;
  waitingAreaSize: WaitingAreaSize;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export interface AchievementStats {
  consecutiveOnTimeRounds: number;
  maxConsecutiveOnTime: number;
  totalOnTimeRounds: number;
  totalPerfectRounds: number;
  guidesUsedEfficiency: number;
  totalScore: number;
  gamesPlayed: number;
  bestGrade: string | null;
}

export interface AISuggestion {
  carId: number;
  priority: number;
  reason: string;
  estimatedReduction: number;
}

export interface GameState {
  score: number;
  level: number;
  round: number;
  maxRounds: number;
  countdown: number;
  phase: GamePhase;
  delays: number;
  cars: Car[];
  guides: Guide[];
  totalGuides: number;
  lastRoundResults: RoundResult[] | null;
  trainVisible: boolean;
  showResultModal: boolean;
  boardingProgress: number;

  platformConfig: PlatformConfig;
  achievements: Achievement[];
  achievementStats: AchievementStats;
  aiSuggestions: AISuggestion[];
  showAISuggestions: boolean;
  showSettingsPanel: boolean;

  initGame: () => void;
  startRound: () => void;
  deployGuide: (guideId: number, carId: number) => void;
  recallGuide: (guideId: number) => void;
  tickCountdown: () => void;
  triggerBoarding: () => void;
  tickBoarding: () => void;
  calculateResults: () => void;
  nextRound: () => void;
  closeResultModal: () => void;
  addPassengers: (carId: number, count: number) => void;
  redistributePassengers: () => void;

  updatePlatformConfig: (config: Partial<PlatformConfig>) => void;
  toggleAISuggestions: () => void;
  toggleSettingsPanel: () => void;
  calculateAISuggestions: () => void;
  checkAchievements: () => void;
}

export const ACHIEVEMENTS: Omit<Achievement, "unlocked" | "unlockedAt">[] = [
  {
    id: "first_on_time",
    name: "准点新手",
    description: "完成第一轮零延误发车",
    icon: "🎯",
  },
  {
    id: "three_consecutive",
    name: "稳定发挥",
    description: "连续3轮零延误",
    icon: "⭐",
  },
  {
    id: "five_consecutive",
    name: "零延误记录",
    description: "连续5轮零延误",
    icon: "🏆",
  },
  {
    id: "perfect_game",
    name: "最佳疏导员",
    description: "整局游戏所有轮次零延误",
    icon: "👑",
  },
  {
    id: "high_score",
    name: "高分达人",
    description: "单局得分超过500分",
    icon: "💎",
  },
  {
    id: "s_grade",
    name: "S级调度",
    description: "获得S级评级",
    icon: "🔥",
  },
  {
    id: "efficient_guide",
    name: "效率大师",
    description: "单轮使用所有疏导员且零延误",
    icon: "⚡",
  },
];

export const DEFAULT_CAR_COUNT = 6;
export const MIN_CAR_COUNT = 4;
export const MAX_CAR_COUNT = 10;
export const CAR_CAPACITY = 40;
export const TOTAL_GUIDES = 4;
export const WAITING_TIME = 30;
export const MAX_ROUNDS = 5;
export const GUIDE_REDUCTION_RATE = 0.25;
export const OVERLOAD_PENALTY = 100;
export const ON_TIME_BONUS = 50;

export const WAITING_AREA_SIZES: Record<WaitingAreaSize, { minHeight: string; label: string }> = {
  small: { minHeight: "160px", label: "紧凑" },
  medium: { minHeight: "200px", label: "标准" },
  large: { minHeight: "260px", label: "宽敞" },
};
