import { Train } from "lucide-react";
import { useGameStore } from "@/store/gameStore";

const TrainView = () => {
  const { trainVisible, cars, phase, boardingProgress } = useGameStore();

  if (!trainVisible) return null;

  const isLeaving = phase === "result" || phase === "gameover";
  const isBoarding = phase === "boarding";
  const carCount = cars.length;

  return (
    <div className="relative w-full mb-6">
      <div
        className={`flex items-end gap-1 ${isLeaving ? "animate-slide-out" : "animate-slide-in"}`}
      >
        {cars.map((car, idx) => {
          const isHead = idx === 0;
          const isTail = idx === carCount - 1;
          const overloaded = car.boardedPassengers > car.capacity;
          const warning =
            car.boardedPassengers > car.capacity * 0.75 && !overloaded;

          return (
            <div
              key={car.id}
              className={`relative train-shadow bg-gradient-to-b from-slate-500 to-slate-700 rounded-t-lg border border-slate-400/30 flex-1 flex flex-col items-center justify-center py-3 px-2 ${carCount > 8 ? "min-h-[80px]" : "min-h-[100px]"} ${
                isHead ? "rounded-l-2xl" : ""
              } ${isTail ? "rounded-r-2xl" : ""} ${overloaded ? "ring-2 ring-subway-danger glow-danger" : warning ? "ring-2 ring-subway-warning" : ""}`}
            >
              {isHead && (
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-6 h-10 bg-gradient-to-r from-subway-light to-slate-600 rounded-l-lg border border-subway-light/50 flex items-center justify-center">
                  <Train className="w-4 h-4 text-white" />
                </div>
              )}

              <div
                className={`${carCount > 8 ? "text-[10px]" : "text-xs"} text-slate-300 font-medium mb-1`}
              >
                {car.id + 1}号车厢
              </div>

              <div
                className={`grid gap-0.5 mb-1 ${carCount > 8 ? "grid-cols-3" : "grid-cols-4"}`}
              >
                {Array.from({ length: carCount > 8 ? 6 : 8 }).map((_, i) => (
                  <div
                    key={i}
                    className={`${carCount > 8 ? "w-2 h-2.5" : "w-3 h-4"} rounded-sm ${
                      i <
                      Math.ceil(
                        (car.boardedPassengers / car.capacity) *
                          (carCount > 8 ? 6 : 8),
                      )
                        ? overloaded
                          ? "bg-subway-danger"
                          : warning
                            ? "bg-subway-warning"
                            : "bg-subway-light"
                        : "bg-slate-800/60"
                    }`}
                  />
                ))}
              </div>

              <div
                className={`font-display font-bold tabular-nums ${carCount > 8 ? "text-[10px]" : "text-sm"} ${
                  overloaded
                    ? "text-subway-danger"
                    : warning
                      ? "text-subway-warning"
                      : "text-white"
                }`}
              >
                {car.boardedPassengers}/{car.capacity}
              </div>

              {overloaded && !isBoarding && carCount <= 8 && (
                <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-subway-danger text-white text-xs font-bold rounded-full animate-pulse">
                  超载!
                </div>
              )}

              {isBoarding && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2">
                  <div className="w-3 h-3 bg-subway-accent rounded-full animate-ping opacity-75" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isBoarding && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-1.5 bg-subway-accent/20 border border-subway-accent/40 rounded-full">
          <svg
            className="w-4 h-4 text-subway-accent"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
          <span className="text-subway-accent text-sm font-medium">
            乘客正在上车... {boardingProgress}%
          </span>
          <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-subway-accent rounded-full transition-all duration-150"
              style={{ width: `${boardingProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="h-3 bg-gradient-to-b from-slate-800 to-slate-900 rounded-b-xl mt-[-2px] relative">
        <div className="absolute inset-x-0 top-0 flex justify-around">
          {Array.from({ length: Math.max(10, carCount * 3) }).map((_, i) => (
            <div key={i} className="w-1 h-1 bg-slate-600 rounded-full" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrainView;
