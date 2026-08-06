import React, { useMemo, useCallback } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, Legend, LabelList, AreaChart, Area,
} from "recharts";
import { useTheme } from "../../lib/theme";

export const DEFAULT_PIE_COLORS = [
  "#10b981", "#00f0ff", "#a855f7", "#34d399", "#f59e0b", "#f43f5e", "#3b82f6", "#ec4899", "#8b5cf6"
];

// Custom sleek Glassmorphism Tooltip adaptive to Theme
const CustomTooltip = React.memo(function CustomTooltip({ active, payload, label, formatter, labelFormatter }) {
  const { theme } = useTheme();
  if (!active || !payload || !payload.length) return null;
  const displayLabel = labelFormatter ? labelFormatter(label) : label;

  return (
    <div
      style={{
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        color: theme.textPrimary,
        boxShadow: `0 12px 32px rgba(0,0,0,0.4), 0 0 20px ${theme.glow}`,
      }}
      className="backdrop-blur-xl border rounded-xl p-3.5 text-xs font-mono min-w-[150px]"
    >
      {displayLabel && (
        <div
          style={{ color: theme.textMuted, borderColor: theme.isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }}
          className="text-[11px] font-bold pb-2 mb-2 border-b uppercase tracking-wider"
        >
          {displayLabel}
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => {
          const name = entry.name || entry.dataKey;
          const color = entry.color || entry.fill || theme.primary;
          const formatted = formatter ? formatter(entry.value, name, entry) : entry.value;
          const valString = Array.isArray(formatted) ? formatted[0] : formatted;
          const labelString = Array.isArray(formatted) ? formatted[1] : name;

          return (
            <div key={idx} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shadow-sm"
                  style={{ backgroundColor: color }}
                />
                <span style={{ color: theme.textMuted }} className="font-sans text-[12px]">{labelString}</span>
              </div>
              <span style={{ color: theme.textPrimary }} className="font-bold font-mono-tab text-[12.5px]">{valString}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

function Empty({ label }) {
  const { theme } = useTheme();
  return (
    <div
      style={{
        color: theme.textMuted,
        borderColor: theme.isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)",
        backgroundColor: theme.isDark ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.5)",
      }}
      className="h-full flex flex-col items-center justify-center text-sm font-body italic gap-2 rounded-xl border p-6"
    >
      <div className="w-8 h-8 rounded-full border flex items-center justify-center opacity-70">
        📊
      </div>
      <span>{label}</span>
    </div>
  );
}

export function NetWorthTrendChart({ data }) {
  const { theme } = useTheme();
  const formatTooltip = useCallback((v) => [`\u20b9${Number(v).toFixed(1)}L`, "Net worth"], []);
  const tooltipContent = useMemo(() => <CustomTooltip formatter={formatTooltip} />, [formatTooltip]);

  if (!data || !data.length) return <Empty label="Add months to see the trend" />;
  const gridColor = theme.isDark ? "#1e293b" : "#e2e8f0";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 24, right: 16, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="netWorthGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity={0.4} />
            <stop offset="100%" stopColor={theme.primary} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={{ stroke: gridColor }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v)}L`} />
        <Tooltip content={tooltipContent} />
        <Area
          type="monotone"
          dataKey="netWorth"
          stroke={theme.primary}
          strokeWidth={3}
          fill="url(#netWorthGrad)"
          dot={{ r: 4, fill: theme.bg, stroke: theme.primary, strokeWidth: 2 }}
          activeDot={{ r: 6, fill: theme.primary, stroke: "#ffffff", strokeWidth: 2 }}
        >
          <LabelList
            dataKey="netWorth"
            position="top"
            formatter={(v) => `${Math.round(v)}L`}
            style={{ fontSize: 10, fill: theme.textPrimary, fontFamily: "JetBrains Mono", fontWeight: 700 }}
          />
        </Area>
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function AllocationPieChart({ data }) {
  const { theme } = useTheme();
  if (!data || !data.length) return <Empty label="No assets yet" />;
  const pieColors = theme.chartColors || DEFAULT_PIE_COLORS;
  const totalValue = data.reduce((acc, curr) => acc + (curr.value || 0), 0);

  const formatTooltip = useCallback(
    (v, name) => [
      `\u20b9${Number(v).toFixed(1)}L (${totalValue ? Math.round((v / totalValue) * 100) : 0}%)`,
      name,
    ],
    [totalValue]
  );
  const tooltipContent = useMemo(() => <CustomTooltip formatter={formatTooltip} />, [formatTooltip]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="48%"
          innerRadius="50%"
          outerRadius="72%"
          paddingAngle={3}
          cornerRadius={4}
        >
          {data.map((_, i) => (
            <Cell
              key={i}
              fill={pieColors[i % pieColors.length]}
              stroke={theme.bg}
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip content={tooltipContent} />
        <Legend
          verticalAlign="bottom"
          height={36}
          formatter={(value) => <span style={{ color: theme.textPrimary }} className="text-xs font-medium px-1">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ExpensePieChart({ data }) {
  const { theme } = useTheme();
  if (!data || !data.length) return <Empty label="Log an expense to see the split" />;
  const pieColors = theme.chartColors || DEFAULT_PIE_COLORS;
  const totalValue = data.reduce((acc, curr) => acc + (curr.value || 0), 0);

  const formatTooltip = useCallback(
    (v, name) => [
      `\u20b9${Math.round(v).toLocaleString("en-IN")} (${totalValue ? Math.round((v / totalValue) * 100) : 0}%)`,
      name,
    ],
    [totalValue]
  );
  const tooltipContent = useMemo(() => <CustomTooltip formatter={formatTooltip} />, [formatTooltip]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="48%"
          innerRadius="50%"
          outerRadius="72%"
          paddingAngle={3}
          cornerRadius={4}
        >
          {data.map((_, i) => (
            <Cell
              key={i}
              fill={pieColors[i % pieColors.length]}
              stroke={theme.bg}
              strokeWidth={2}
            />
          ))}
        </Pie>
        <Tooltip content={tooltipContent} />
        <Legend
          verticalAlign="bottom"
          height={36}
          formatter={(value) => <span style={{ color: theme.textPrimary }} className="text-xs font-medium px-1">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SavingsRateTrendChart({ data }) {
  const { theme } = useTheme();
  const formatTooltip = useCallback((v) => [`${(v * 100).toFixed(1)}%`, "Savings rate"], []);
  const tooltipContent = useMemo(() => <CustomTooltip formatter={formatTooltip} />, [formatTooltip]);

  const hasAny = data && data.some((d) => d.rate !== null && d.rate !== undefined);
  if (!hasAny) return <Empty label="Add salary income to see savings rate" />;
  const gridColor = theme.isDark ? "#1e293b" : "#e2e8f0";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 24, right: 16, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity={0.4} />
            <stop offset="100%" stopColor={theme.primary} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={{ stroke: gridColor }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
        <Tooltip content={tooltipContent} />
        <Area
          type="monotone"
          dataKey="rate"
          stroke={theme.primary}
          strokeWidth={3}
          fill="url(#savingsGrad)"
          connectNulls
          dot={{ r: 4, fill: theme.bg, stroke: theme.primary, strokeWidth: 2 }}
          activeDot={{ r: 6, fill: theme.primary, stroke: "#ffffff", strokeWidth: 2 }}
        >
          <LabelList
            dataKey="rate"
            position="top"
            formatter={(v) => (v === null || v === undefined ? "" : `${Math.round(v * 100)}%`)}
            style={{ fontSize: 10, fill: theme.primary, fontFamily: "JetBrains Mono", fontWeight: 700 }}
          />
        </Area>
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ExpenseTrendChart({ data }) {
  const { theme } = useTheme();
  const formatTooltip = useCallback((v) => [`\u20b9${Math.round(v).toLocaleString("en-IN")}`, "Expenses"], []);
  const tooltipContent = useMemo(() => <CustomTooltip formatter={formatTooltip} />, [formatTooltip]);

  const hasAny = data && data.some((d) => d.total > 0);
  if (!hasAny) return <Empty label="Log an expense to see the trend" />;
  const gridColor = theme.isDark ? "#1e293b" : "#e2e8f0";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 24, right: 16, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="expenseBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity={1} />
            <stop offset="100%" stopColor="#e11d48" stopOpacity={0.7} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={{ stroke: gridColor }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
        <Tooltip
          cursor={{ fill: "rgba(244, 63, 94, 0.06)", radius: 8 }}
          content={tooltipContent}
        />
        <Bar dataKey="total" fill="url(#expenseBarGrad)" radius={[6, 6, 0, 0]}>
          <LabelList
            dataKey="total"
            position="top"
            formatter={(v) => (v > 0 ? `\u20b9${Math.round(v / 1000)}k` : "")}
            style={{ fontSize: 10, fill: theme.textPrimary, fontFamily: "JetBrains Mono", fontWeight: 700 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AssetGrowthComparisonChart({ data }) {
  const { theme } = useTheme();
  const formatTooltip = useCallback((v) => [`\u20b9${Number(v).toFixed(1)}L`], []);
  const tooltipContent = useMemo(() => <CustomTooltip formatter={formatTooltip} />, [formatTooltip]);

  const hasAny = data && data.some((d) => d.invested > 0 || d.profit > 0);
  if (!hasAny) return <Empty label="Add Invested Amount to compare" />;
  const gridColor = theme.isDark ? "#1e293b" : "#e2e8f0";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 24, right: 16, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="investedGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.secondary} stopOpacity={1} />
            <stop offset="100%" stopColor={theme.secondary} stopOpacity={0.7} />
          </linearGradient>
          <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity={1} />
            <stop offset="100%" stopColor={theme.primary} stopOpacity={0.7} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={{ stroke: gridColor }} />
        <YAxis tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v)}L`} />
        <Tooltip
          cursor={{ fill: "rgba(255, 255, 255, 0.03)", radius: 8 }}
          content={tooltipContent}
        />
        <Legend
          verticalAlign="top"
          align="right"
          wrapperStyle={{ paddingBottom: 12 }}
          formatter={(value) => <span style={{ color: theme.textPrimary }} className="text-xs font-medium px-1">{value}</span>}
        />
        <Bar dataKey="invested" name="Invested" fill="url(#investedGrad)" radius={[6, 6, 0, 0]}>
          <LabelList
            dataKey="invested"
            position="top"
            formatter={(v) => (v ? `\u20b9${Math.round(v)}L` : "")}
            style={{ fontSize: 10, fill: theme.secondary, fontFamily: "JetBrains Mono", fontWeight: 700 }}
          />
        </Bar>
        <Bar dataKey="profit" name="Profit" fill="url(#profitGrad)" radius={[6, 6, 0, 0]}>
          <LabelList
            dataKey="profit"
            position="top"
            formatter={(v) => (v ? `\u20b9${Math.round(v)}L` : "")}
            style={{ fontSize: 10, fill: theme.primary, fontFamily: "JetBrains Mono", fontWeight: 700 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function InsuranceCoverageChart({ data }) {
  const { theme } = useTheme();
  const formatTooltip = useCallback((v) => [`\u20b9${Number(v).toLocaleString("en-IN")}`, "Sum Assured"], []);
  const tooltipContent = useMemo(() => <CustomTooltip formatter={formatTooltip} />, [formatTooltip]);

  const hasAny = data && data.some((d) => d.value > 0);
  if (!hasAny) return <Empty label="Add sum assured to see coverage" />;
  const gridColor = theme.isDark ? "#1e293b" : "#e2e8f0";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 12, right: 60, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="insuranceBarGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={theme.primary} stopOpacity={0.7} />
            <stop offset="100%" stopColor={theme.secondary} stopOpacity={1} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={{ stroke: gridColor }} tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`} />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={false} width={110} />
        <Tooltip
          cursor={{ fill: "rgba(16, 185, 129, 0.05)", radius: 6 }}
          content={tooltipContent}
        />
        <Bar dataKey="value" fill="url(#insuranceBarGrad)" radius={[0, 6, 6, 0]}>
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v) => (v > 0 ? `\u20b9${(v / 100000).toFixed(1)}L` : "")}
            style={{ fontSize: 10, fill: theme.textPrimary, fontFamily: "JetBrains Mono", fontWeight: 700 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ProjectionsStackedChart({ data, series }) {
  const { theme } = useTheme();
  const pieColors = theme.chartColors || DEFAULT_PIE_COLORS;
  const gridColor = theme.isDark ? "#1e293b" : "#e2e8f0";

  const formatTooltip = useCallback((v, name) => [`\u20b9${Number(v).toFixed(1)}L`, name], []);
  const formatLabel = useCallback((v) => `Year ${v}`, []);
  const tooltipContent = useMemo(
    () => <CustomTooltip formatter={formatTooltip} labelFormatter={formatLabel} />,
    [formatTooltip, formatLabel]
  );

  const hasNonZeroValues = data && data.some((d) => {
    return series.some((s) => (d[s.key] || 0) > 0);
  });

  if (!hasNonZeroValues) {
    return <Empty label={"All starting values and contributions are 0 \u2014 add a starting value or a monthly contribution below"} />;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 16, right: 16, left: -4, bottom: 0 }}>
        <defs>
          {series.map((s, i) => {
            const color = pieColors[i % pieColors.length];
            return (
              <linearGradient key={s.key} id={`projGrad-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.65} />
                <stop offset="100%" stopColor={color} stopOpacity={0.15} />
              </linearGradient>
            );
          })}
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="year" tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={{ stroke: gridColor }} tickFormatter={(v) => `Yr ${v}`} />
        <YAxis tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v)}L`} />
        <Tooltip content={tooltipContent} />
        <Legend
          verticalAlign="top"
          align="right"
          wrapperStyle={{ paddingBottom: 12 }}
          formatter={(value) => <span style={{ color: theme.textPrimary }} className="text-xs font-medium px-1">{value}</span>}
        />
        {series.map((s, i) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stackId="1"
            isAnimationActive={true}
            stroke={pieColors[i % pieColors.length]}
            strokeWidth={2}
            fill={`url(#projGrad-${i})`}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function PortfolioVsInvestedChart({ data }) {
  const { theme } = useTheme();
  const formatTooltip = useCallback((v, name) => [`\u20b9${Number(v).toFixed(1)}L`, name], []);
  const tooltipContent = useMemo(() => <CustomTooltip formatter={formatTooltip} />, [formatTooltip]);

  const hasAny = data && data.some((d) => d.current > 0 || d.invested > 0);
  if (!hasAny) return <Empty label="Log values in Monthly Tracker to see this" />;
  const gridColor = theme.isDark ? "#1e293b" : "#e2e8f0";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 12, right: 10, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="currentValGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity={0.35} />
            <stop offset="100%" stopColor={theme.primary} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 10, fill: theme.textMuted }} tickLine={false} axisLine={{ stroke: gridColor }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 10, fill: theme.textMuted }} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v)}L`} width={34} />
        <Tooltip content={tooltipContent} />
        <Legend
          verticalAlign="top"
          align="right"
          wrapperStyle={{ paddingBottom: 8 }}
          formatter={(value) => <span style={{ color: theme.textPrimary }} className="text-xs font-medium px-1">{value}</span>}
        />
        <Area
          type="monotone"
          dataKey="current"
          name="Current Value"
          stroke={theme.primary}
          strokeWidth={3}
          fill="url(#currentValGrad)"
          connectNulls
          dot={{ r: 3, fill: theme.bg, stroke: theme.primary, strokeWidth: 2 }}
          activeDot={{ r: 5, fill: theme.primary, stroke: "#ffffff", strokeWidth: 2 }}
        />
        <Line
          type="monotone"
          dataKey="invested"
          name="Invested"
          stroke={theme.textMuted}
          strokeOpacity={0.7}
          strokeWidth={2}
          strokeDasharray="4 4"
          dot={{ r: 2.5, fill: theme.textMuted }}
          connectNulls
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Convenient Export Aliases
export { InsuranceCoverageChart as InsuranceBarChart };
export { PortfolioVsInvestedChart as InvestedVsCurrentChart };
export { ProjectionsStackedChart as ProjectionAreaChart };
export { AssetGrowthComparisonChart as AssetBarChart };
