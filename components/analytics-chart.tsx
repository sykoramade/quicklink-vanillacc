"use client";

interface DataPoint {
  date: string;
  count: number;
}

interface AnalyticsChartProps {
  data: DataPoint[];
}

export function AnalyticsChart({ data }: AnalyticsChartProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00Z");
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  };

  const totalInPeriod = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <div>
          <span className="text-2xl font-bold text-slate-900">{totalInPeriod.toLocaleString()}</span>
          <span className="text-sm text-slate-500 ml-2">clicks this week</span>
        </div>
      </div>

      <div className="flex items-end gap-2 h-32">
        {data.map((point) => {
          const heightPercent = maxCount === 0 ? 0 : (point.count / maxCount) * 100;
          const minHeight = point.count > 0 ? 4 : 0;

          return (
            <div
              key={point.date}
              className="flex-1 flex flex-col items-center gap-1 group"
            >
              <div className="relative w-full flex items-end justify-center h-24">
                <div
                  className="w-full bg-blue-500 rounded-t-sm transition-all group-hover:bg-blue-600 relative"
                  style={{
                    height: `${Math.max(minHeight, (heightPercent / 100) * 96)}px`,
                  }}
                  title={`${point.count} click${point.count !== 1 ? "s" : ""}`}
                >
                  {point.count > 0 && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                      {point.count}
                    </div>
                  )}
                </div>
              </div>
              <span className="text-xs text-slate-400 text-center">
                {formatDate(point.date)}
              </span>
            </div>
          );
        })}
      </div>

      {totalInPeriod === 0 && (
        <p className="text-center text-slate-400 text-sm mt-4">
          No clicks in the last 7 days
        </p>
      )}
    </div>
  );
}
