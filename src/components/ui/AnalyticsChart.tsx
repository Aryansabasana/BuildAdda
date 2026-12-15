"use client";

interface DataPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

interface AnalyticsChartProps {
  title: string;
  subtitle?: string;
  data: DataPoint[];
  valueUnit?: string;
}

export function AnalyticsChart({
  title,
  subtitle,
  data,
  valueUnit = "",
}: AnalyticsChartProps) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="border border-[#232734] bg-[#0D0F14] p-6">
      <div className="flex items-start justify-between border-b border-[#232734] pb-4 mb-6">
        <div>
          <p className="editorial-label text-[#38BDF8]">{subtitle || "Telemetry"}</p>
          <h3 className="text-[16px] font-semibold text-[#F8FAFC] mt-1">{title}</h3>
        </div>
        <span className="font-mono text-[11px] text-[#C8FF00] tabular-num">
          PEAK: {maxVal}
          {valueUnit}
        </span>
      </div>

      {data.length === 0 ? (
        <div className="py-10 text-center font-mono text-[12px] text-[#7C8598]">
          No telemetry points recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((item) => {
            const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
            return (
              <div key={item.label} className="grid grid-cols-[110px_1fr_56px] items-center gap-4">
                <span className="font-mono text-[11px] text-[#B4BCCB] truncate">
                  {item.label}
                </span>
                <div className="h-5 bg-[#07070A] border border-[#232734] relative overflow-hidden">
                  <div
                    className="h-full bg-[#C8FF00] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                  {item.secondaryValue !== undefined && (
                    <div
                      className="h-full bg-[#FF5500] absolute top-0 left-0 opacity-90"
                      style={{
                        width: `${Math.min(100, Math.round((item.secondaryValue / maxVal) * 100))}%`,
                      }}
                    />
                  )}
                </div>
                <span className="font-mono text-[12px] font-semibold text-[#F8FAFC] text-right tabular-num">
                  {item.value}
                  {valueUnit}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
