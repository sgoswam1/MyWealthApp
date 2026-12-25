import React, { useMemo, useCallback, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  ResponsiveContainer, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, Legend, LabelList, AreaChart, Area,
  ReferenceLine, ComposedChart,
} from "recharts";
import { useTheme } from "../../lib/theme";
import { fmtAxisL, fmtAxisRs, fmtCompactL, fmtL, fmtRs } from "../../lib/calc";

export const DEFAULT_PIE_COLORS = [
  "#10b981", "#38bdf8", "#a78bfa", "#fbbf24", "#f43f5e",
  "#22d3ee", "#34d399", "#fb923c", "#818cf8",
];

// Clean theme-adaptive tooltip
const CustomTooltip = React.memo(function CustomTooltip({
  active,
  payload,
  label,
  formatter,
  labelFormatter,
  footer,
}) {
  const { theme } = useTheme();
  if (!active || !payload || !payload.length) return null;
  const displayLabel = labelFormatter ? labelFormatter(label, payload) : label;
  const footerLine = footer ? footer(payload, label) : null;

  return (
    <div
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-strong)",
        color: theme.textPrimary,
        boxShadow: "0 16px 36px rgba(0, 0, 0, 0.45)",
      }}
      className="border rounded-lg px-3.5 py-2.5 text-xs min-w-[168px]"
    >
      {displayLabel && (
        <div
          className="text-[11px] font-semibold pb-1.5 mb-2 border-b text-ink-muted"
          style={{ borderColor: "var(--border-subtle)" }}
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
            <div key={`${entry.dataKey || idx}-${idx}`} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-2 rounded-sm shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="font-body text-xs text-ink-secondary truncate">
                  {labelString}
                </span>
              </div>
              <span className="font-bold font-mono-tab text-xs text-ink-primary whitespace-nowrap">
                {valString}
              </span>
            </div>
          );
        })}
      </div>
      {footerLine && (
        <div
          className="mt-2 pt-1.5 border-t flex items-center justify-between gap-3 text-[11px]"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <span className="text-ink-muted">{footerLine.label}</span>
          <span className={`font-mono-tab font-semibold ${footerLine.className || "text-ink-primary"}`}>
            {footerLine.value}
          </span>
        </div>
      )}
    </div>
  );
});

function Empty({ label }) {
  return (
    <div
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-canvas)",
      }}
      className="h-full flex flex-col items-center justify-center text-xs font-body text-ink-muted gap-2 rounded-lg border border-dashed p-6 text-center"
    >
      <BarChart3 size={20} className="opacity-60" />
      <span className="max-w-[240px] leading-relaxed">{label}</span>
    </div>
  );
}

/** Tiny inline SVG sparkline for KPI cards. */
export function MiniSparkline({ values, color }) {
  const { theme } = useTheme();
  const clean = (values || []).filter((v) => typeof v === "number" && Number.isFinite(v));
  if (clean.length < 2) return null;

  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const range = max - min || 1;
  const w = 120;
  const h = 28;
  const pad = 2;

  const points = clean
    .map((v, i) => {
      const x = (i / (clean.length - 1)) * w;
      const y = h - pad - ((v - min) / range) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const stroke = color || theme.primary;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-7 overflow-visible mt-2"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

/** Revamped Net Worth Trend supporting single Net Worth curve or Assets vs Debt overlay. */
export function NetWorthTrendChart({ data, mode = "netWorth" }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";

  const formatTooltip = useCallback((v, name) => [fmtL(v), name], []);
  const tooltipFooter = useCallback((payload) => {
    const row = payload?.[0]?.payload;
    if (!row || row.delta === null || row.delta === undefined) return null;
    const sign = row.delta >= 0 ? "+" : "";
    const pct = row.deltaPct !== null && row.deltaPct !== undefined ? ` (${sign}${(row.deltaPct * 100).toFixed(1)}%)` : "";
    return {
      label: "vs previous month",
      value: `${sign}${fmtL(row.delta)}${pct}`,
      className: row.delta >= 0 ? "text-positive" : "text-negative",
    };
  }, []);

  if (!data || !data.length) return <Empty label="Add months to see the net worth trend" />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      {mode === "assetsDebt" ? (
        <ComposedChart data={data} margin={{ top: 14, right: 12, left: -4, bottom: 2 }}>
          <defs>
            <linearGradient id="nwAssetsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.primary} stopOpacity={0.28} />
              <stop offset="100%" stopColor={theme.primary} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: theme.textMuted }}
            tickLine={false}
            axisLine={{ stroke: gridColor }}
            minTickGap={16}
          />
          <YAxis
            tick={{ fontSize: 11, fill: theme.textMuted }}
            tickLine={false}
            axisLine={false}
            tickFormatter={fmtAxisL}
            width={48}
          />
          <Tooltip content={<CustomTooltip formatter={formatTooltip} footer={tooltipFooter} />} />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="plainline"
            wrapperStyle={{ paddingBottom: 8, fontSize: 12 }}
            formatter={(value) => <span className="text-xs text-ink-secondary">{value}</span>}
          />
          <Area
            type="monotone"
            dataKey="assets"
            name="Total Assets"
            stroke={theme.primary}
            strokeWidth={2.25}
            fill="url(#nwAssetsGrad)"
            activeDot={{ r: 5, fill: theme.primary, stroke: theme.bg, strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="netWorth"
            name="Net Worth"
            stroke="#38bdf8"
            strokeWidth={2.25}
            dot={false}
            activeDot={{ r: 5, fill: "#38bdf8", stroke: theme.bg, strokeWidth: 2 }}
          />
          <Bar
            dataKey="loan"
            name="Loan"
            fill="#f43f5e"
            fillOpacity={0.8}
            radius={[3, 3, 0, 0]}
            maxBarSize={20}
          />
        </ComposedChart>
      ) : (
        <AreaChart data={data} margin={{ top: 14, right: 12, left: -4, bottom: 2 }}>
          <defs>
            <linearGradient id="netWorthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.primary} stopOpacity={0.32} />
              <stop offset="100%" stopColor={theme.primary} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: theme.textMuted }}
            tickLine={false}
            axisLine={{ stroke: gridColor }}
            minTickGap={16}
          />
          <YAxis
            tick={{ fontSize: 11, fill: theme.textMuted }}
            tickLine={false}
            axisLine={false}
            tickFormatter={fmtAxisL}
            width={48}
            domain={["auto", "auto"]}
          />
          <Tooltip content={<CustomTooltip formatter={formatTooltip} footer={tooltipFooter} />} />
          <Area
            type="monotone"
            dataKey="netWorth"
            name="Net Worth"
            stroke={theme.primary}
            strokeWidth={2.5}
            fill="url(#netWorthGrad)"
            dot={{ r: 3, fill: theme.bg, stroke: theme.primary, strokeWidth: 2 }}
            activeDot={{ r: 5.5, fill: theme.primary, stroke: "#ffffff", strokeWidth: 2 }}
          />
        </AreaChart>
      )}
    </ResponsiveContainer>
  );
}

/** New: Month-over-month net worth change bars (positive emerald / negative rose) + average line. */
export function MonthlyDeltaChart({ data, average }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";
  const formatTooltip = useCallback((v) => {
    const num = Number(v);
    return [`${num >= 0 ? "+" : ""}${fmtL(num)}`, "MoM change"];
  }, []);

  const valid = (data || []).filter((d) => d.delta !== null && d.delta !== undefined);
  if (!valid.length) return <Empty label="Add at least two months to see monthly net worth changes" />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={valid} margin={{ top: 18, right: 12, left: -4, bottom: 2 }}>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          minTickGap={16}
        />
        <YAxis
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={false}
          tickFormatter={fmtAxisL}
          width={48}
        />
        <ReferenceLine y={0} stroke="rgba(148, 163, 184, 0.35)" />
        {average !== null && average !== undefined && Number.isFinite(average) && (
          <ReferenceLine
            y={average}
            stroke={theme.primary}
            strokeDasharray="4 4"
            strokeOpacity={0.75}
            label={{
              value: `Avg ${average >= 0 ? "+" : ""}${fmtCompactL(average)}`,
              position: "insideTopRight",
              fill: theme.primary,
              fontSize: 10,
              fontFamily: "JetBrains Mono",
            }}
          />
        )}
        <Tooltip
          cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
          content={<CustomTooltip formatter={formatTooltip} />}
        />
        <Bar dataKey="delta" name="MoM change" radius={[4, 4, 4, 4]} maxBarSize={32}>
          {valid.map((entry, idx) => (
            <Cell
              key={idx}
              fill={entry.delta >= 0 ? "#10b981" : "#f43f5e"}
              fillOpacity={0.85}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** New: Wealth composition stacked area chart (Equity vs Property vs Fixed & Locked). */
export function WealthCompositionChart({ data }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";
  const formatTooltip = useCallback((v, name) => [fmtL(v), name], []);
  const tooltipFooter = useCallback((payload) => {
    const total = (payload || []).reduce((s, p) => s + (Number(p.value) || 0), 0);
    return { label: "Total assets", value: fmtCompactL(total), className: "text-accent" };
  }, []);

  if (!data || !data.length) return <Empty label="Add months to see wealth composition over time" />;

  const series = [
    { key: "equity", label: "Equity (MF + Stocks)", color: theme.primary },
    { key: "property", label: "Property", color: "#fbbf24" },
    { key: "stable", label: "Fixed & Locked", color: "#38bdf8" },
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 14, right: 12, left: -4, bottom: 2 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`comp-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.08} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          minTickGap={16}
        />
        <YAxis
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={false}
          tickFormatter={fmtAxisL}
          width={48}
        />
        <Tooltip content={<CustomTooltip formatter={formatTooltip} footer={tooltipFooter} />} />
        <Legend
          verticalAlign="top"
          align="right"
          wrapperStyle={{ paddingBottom: 8, fontSize: 12 }}
          formatter={(value) => <span className="text-xs text-ink-secondary">{value}</span>}
        />
        {series.map((s) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stackId="1"
            stroke={s.color}
            strokeWidth={2}
            fill={`url(#comp-${s.key})`}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Shared Donut + side breakdown list so legends NEVER clip or overlap. */
function SplitDonutChart({ data, formatValue, centerLabel, emptyLabel }) {
  const { theme } = useTheme();
  const [activeIndex, setActiveIndex] = useState(null);
  const colors = theme.chartColors || DEFAULT_PIE_COLORS;

  const sorted = useMemo(
    () => [...(data || [])].filter((d) => d.value > 0).sort((a, b) => b.value - a.value),
    [data]
  );

  const total = useMemo(() => sorted.reduce((s, d) => s + d.value, 0), [sorted]);

  const formatTooltip = useCallback(
    (v, name) => [
      `${formatValue(v)} (${total ? ((v / total) * 100).toFixed(1) : 0}%)`,
      name,
    ],
    [formatValue, total]
  );

  if (!sorted.length) return <Empty label={emptyLabel} />;

  const activeItem = activeIndex !== null ? sorted[activeIndex] : null;

  return (
    <div className="h-full flex flex-col sm:flex-row items-center gap-3 min-w-0">
      <div className="relative w-full sm:w-[46%] h-[155px] sm:h-full shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={sorted}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="58%"
              outerRadius="86%"
              paddingAngle={2}
              cornerRadius={3}
              onMouseEnter={(_, i) => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {sorted.map((_, i) => (
                <Cell
                  key={i}
                  fill={colors[i % colors.length]}
                  stroke={theme.bg}
                  strokeWidth={2}
                  opacity={activeIndex === null || activeIndex === i ? 1 : 0.45}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip formatter={formatTooltip} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-2 text-center">
          <span className="text-[10px] text-ink-muted truncate max-w-full">
            {activeItem ? activeItem.name : centerLabel}
          </span>
          <span className="font-mono-tab font-bold text-sm text-ink-primary">
            {activeItem ? formatValue(activeItem.value) : formatValue(total)}
          </span>
          {activeItem && total > 0 && (
            <span className="text-[10px] font-mono-tab text-accent">
              {((activeItem.value / total) * 100).toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 w-full min-w-0 max-h-full overflow-y-auto pr-1 space-y-1.5">
        {sorted.map((item, i) => {
          const pct = total > 0 ? (item.value / total) * 100 : 0;
          const isActive = activeIndex === i;
          return (
            <div
              key={item.name}
              onMouseEnter={() => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex(null)}
              className="flex items-center justify-between gap-2 px-2 py-1 rounded-md transition-colors cursor-default"
              style={{
                backgroundColor: isActive ? "var(--bg-surface-2)" : "transparent",
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: colors[i % colors.length] }}
                />
                <span className="text-xs text-ink-secondary truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 font-mono-tab text-xs">
                <span className="text-ink-primary font-medium">{formatValue(item.value)}</span>
                <span className="text-ink-muted w-10 text-right">{pct.toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AllocationPieChart({ data }) {
  const formatVal = useCallback((v) => fmtCompactL(v), []);
  return (
    <SplitDonutChart
      data={data}
      formatValue={formatVal}
      centerLabel="Total"
      emptyLabel="No assets tracked yet"
    />
  );
}

export function ExpensePieChart({ data }) {
  const formatVal = useCallback((v) => fmtAxisRs(v), []);
  return (
    <SplitDonutChart
      data={data}
      formatValue={formatVal}
      centerLabel="Total"
      emptyLabel="Log an expense to see the split"
    />
  );
}

/** Revamped Savings Rate Trend with 20% guideline reference line. */
export function SavingsRateTrendChart({ data }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";
  const formatTooltip = useCallback((v) => [`${(v * 100).toFixed(1)}%`, "Savings rate"], []);

  const hasAny = data && data.some((d) => d.rate !== null && d.rate !== undefined);
  if (!hasAny) return <Empty label="Add salary income in Tracker to chart savings rate" />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 18, right: 12, left: -10, bottom: 2 }}>
        <defs>
          <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity={0.32} />
            <stop offset="100%" stopColor={theme.primary} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          minTickGap={16}
        />
        <YAxis
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${Math.round(v * 100)}%`}
          width={42}
        />
        <ReferenceLine
          y={0.2}
          stroke="#fbbf24"
          strokeDasharray="4 4"
          strokeOpacity={0.7}
          label={{
            value: "20% target",
            position: "insideTopRight",
            fill: "#fbbf24",
            fontSize: 10,
          }}
        />
        <Tooltip content={<CustomTooltip formatter={formatTooltip} />} />
        <Area
          type="monotone"
          dataKey="rate"
          name="Savings rate"
          stroke={theme.primary}
          strokeWidth={2.5}
          fill="url(#savingsGrad)"
          connectNulls
          dot={{ r: 3.5, fill: theme.bg, stroke: theme.primary, strokeWidth: 2 }}
          activeDot={{ r: 5.5, fill: theme.primary, stroke: "#ffffff", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Revamped Expense Trend supporting stacked breakdown (Rent, EMI, Groceries, Amortised) + average line. */
export function ExpenseTrendChart({ data }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";
  const formatTooltip = useCallback((v, name) => [fmtRs(Math.round(v)), name], []);
  const tooltipFooter = useCallback((payload) => {
    const total = (payload || []).reduce((s, p) => s + (Number(p.value) || 0), 0);
    return { label: "Total spend", value: fmtRs(Math.round(total)), className: "text-accent" };
  }, []);

  const valid = useMemo(
    () => (data || []).filter((d) => (d.total || 0) > 0),
    [data]
  );

  if (!valid.length) return <Empty label="Log monthly expenses to see the spending trend" />;

  const avg = valid.reduce((s, d) => s + d.total, 0) / valid.length;
  const hasBreakdown = valid.some((d) => d.rent !== undefined);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={valid} margin={{ top: 18, right: 12, left: -4, bottom: 2 }}>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          minTickGap={14}
        />
        <YAxis
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={false}
          tickFormatter={fmtAxisRs}
          width={50}
        />
        {valid.length > 1 && (
          <ReferenceLine
            y={avg}
            stroke="#fbbf24"
            strokeDasharray="4 4"
            strokeOpacity={0.75}
            label={{
              value: `Avg ${fmtAxisRs(avg)}`,
              position: "insideTopRight",
              fill: "#fbbf24",
              fontSize: 10,
            }}
          />
        )}
        <Tooltip
          cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
          content={<CustomTooltip formatter={formatTooltip} footer={hasBreakdown ? tooltipFooter : undefined} />}
        />
        {hasBreakdown ? (
          <>
            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{ paddingBottom: 6, fontSize: 11 }}
              formatter={(value) => <span className="text-[11px] text-ink-secondary">{value}</span>}
            />
            <Bar dataKey="rent" name="Rent" stackId="e" fill="#f43f5e" maxBarSize={36} />
            <Bar dataKey="emi" name="EMI" stackId="e" fill="#fb923c" maxBarSize={36} />
            <Bar dataKey="groceries" name="Groceries" stackId="e" fill="#fbbf24" maxBarSize={36} />
            <Bar dataKey="amortized" name="Amortised" stackId="e" fill="#64748b" radius={[4, 4, 0, 0]} maxBarSize={36} />
          </>
        ) : (
          <Bar dataKey="total" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={36} />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AssetGrowthComparisonChart({ data }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";
  const formatTooltip = useCallback((v, name) => [fmtL(v), name], []);

  const hasAny = data && data.some((d) => d.invested > 0 || d.profit > 0);
  if (!hasAny) return <Empty label="Add Invested Amount to compare" />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 18, right: 12, left: -4, bottom: 2 }}>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={{ stroke: gridColor }} />
        <YAxis tick={{ fontSize: 11, fill: theme.textMuted }} tickLine={false} axisLine={false} tickFormatter={fmtAxisL} width={48} />
        <Tooltip cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} content={<CustomTooltip formatter={formatTooltip} />} />
        <Legend
          verticalAlign="top"
          align="right"
          wrapperStyle={{ paddingBottom: 8 }}
          formatter={(value) => <span className="text-xs text-ink-secondary">{value}</span>}
        />
        <Bar dataKey="invested" name="Invested" fill="#38bdf8" radius={[4, 4, 0, 0]} maxBarSize={36} />
        <Bar dataKey="profit" name="Profit" fill={theme.primary} radius={[4, 4, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Fixed Insurance Coverage bar chart with proper Indian Crore/Lakh labels. */
export function InsuranceCoverageChart({ data }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";
  const formatTooltip = useCallback((v) => [fmtRs(v), "Sum Assured"], []);

  const valid = (data || []).filter((d) => d.value > 0);
  if (!valid.length) return <Empty label="Add sum assured in Insurance to see coverage" />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={valid} layout="vertical" margin={{ top: 10, right: 56, left: 4, bottom: 4 }}>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fontSize: 10, fill: theme.textMuted }}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          tickFormatter={fmtAxisRs}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fontSize: 11, fill: theme.textSecondary }}
          tickLine={false}
          axisLine={false}
          width={106}
        />
        <Tooltip
          cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
          content={<CustomTooltip formatter={formatTooltip} />}
        />
        <Bar dataKey="value" name="Sum Assured" fill={theme.primary} radius={[0, 4, 4, 0]} maxBarSize={26}>
          <LabelList
            dataKey="value"
            position="right"
            formatter={fmtAxisRs}
            style={{ fontSize: 11, fill: theme.textPrimary, fontFamily: "JetBrains Mono", fontWeight: 600 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Revamped stacked projection chart with clean Crore/Lakh formatting. */
export function ProjectionsStackedChart({ data, series }) {
  const { theme } = useTheme();
  const colors = theme.chartColors || DEFAULT_PIE_COLORS;
  const gridColor = "rgba(148, 163, 184, 0.12)";

  const formatTooltip = useCallback((v, name) => [fmtCompactL(v), name], []);
  const formatLabel = useCallback((v) => `Year ${v}`, []);
  const tooltipFooter = useCallback((payload) => {
    const total = (payload || []).reduce((s, p) => s + (Number(p.value) || 0), 0);
    return { label: "Projected total", value: fmtCompactL(total), className: "text-accent" };
  }, []);

  const hasNonZeroValues = data && data.some((d) => series.some((s) => (d[s.key] || 0) > 0));
  if (!hasNonZeroValues) {
    return <Empty label="Add a starting value or monthly contribution below to project growth" />;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 2 }}>
        <defs>
          {series.map((s, i) => {
            const color = colors[i % colors.length];
            return (
              <linearGradient key={s.key} id={`projGrad-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.55} />
                <stop offset="100%" stopColor={color} stopOpacity={0.12} />
              </linearGradient>
            );
          })}
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="year"
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          tickFormatter={(v) => `Yr ${v}`}
        />
        <YAxis
          tick={{ fontSize: 11, fill: theme.textMuted }}
          tickLine={false}
          axisLine={false}
          tickFormatter={fmtAxisL}
          width={52}
        />
        <Tooltip
          content={
            <CustomTooltip
              formatter={formatTooltip}
              labelFormatter={formatLabel}
              footer={tooltipFooter}
            />
          }
        />
        <Legend
          verticalAlign="top"
          align="right"
          wrapperStyle={{ paddingBottom: 10 }}
          formatter={(value) => <span className="text-xs text-ink-secondary">{value}</span>}
        />
        {series.map((s, i) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stackId="1"
            stroke={colors[i % colors.length]}
            strokeWidth={2}
            fill={`url(#projGrad-${i})`}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Portfolio vs Invested area + line chart with live profit footer in tooltip. */
export function PortfolioVsInvestedChart({ data }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";
  const formatTooltip = useCallback((v, name) => [fmtL(v), name], []);
  const tooltipFooter = useCallback((payload) => {
    const row = payload?.[0]?.payload;
    if (!row || row.invested === null || row.invested === undefined || row.invested === "") return null;
    const profit = (Number(row.current) || 0) - Number(row.invested);
    return {
      label: "Unrealised P/L",
      value: `${profit >= 0 ? "+" : ""}${fmtL(profit)}`,
      className: profit >= 0 ? "text-positive" : "text-negative",
    };
  }, []);

  const hasAny = data && data.some((d) => d.current > 0 || (d.invested && d.invested > 0));
  if (!hasAny) return <Empty label="Log values in Tracker to see this chart" />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -8, bottom: 2 }}>
        <defs>
          <linearGradient id="currentValGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity={0.28} />
            <stop offset="100%" stopColor={theme.primary} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 10, fill: theme.textMuted }}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          minTickGap={18}
        />
        <YAxis
          tick={{ fontSize: 10, fill: theme.textMuted }}
          tickLine={false}
          axisLine={false}
          tickFormatter={fmtAxisL}
          width={44}
        />
        <Tooltip content={<CustomTooltip formatter={formatTooltip} footer={tooltipFooter} />} />
        <Legend
          verticalAlign="top"
          align="right"
          wrapperStyle={{ paddingBottom: 6 }}
          formatter={(value) => <span className="text-[11px] text-ink-secondary">{value}</span>}
        />
        <Area
          type="monotone"
          dataKey="current"
          name="Current Value"
          stroke={theme.primary}
          strokeWidth={2.25}
          fill="url(#currentValGrad)"
          connectNulls
          dot={{ r: 2.5, fill: theme.bg, stroke: theme.primary, strokeWidth: 1.75 }}
          activeDot={{ r: 5, fill: theme.primary, stroke: "#ffffff", strokeWidth: 2 }}
        />
        <Line
          type="monotone"
          dataKey="invested"
          name="Invested"
          stroke="#94a3b8"
          strokeWidth={1.75}
          strokeDasharray="4 4"
          dot={{ r: 2.5, fill: "#94a3b8" }}
          connectNulls
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** New: Ranked horizontal bar chart of asset movers over a selected timeframe. */
export function AssetMoversChart({ data }) {
  const { theme } = useTheme();
  const gridColor = "rgba(148, 163, 184, 0.12)";
  const formatTooltip = useCallback((v) => {
    const num = Number(v);
    return [`${num >= 0 ? "+" : ""}${fmtL(num)}`, "Change"];
  }, []);
  const tooltipFooter = useCallback((payload) => {
    const row = payload?.[0]?.payload;
    if (!row || row.pct === null || row.pct === undefined) return null;
    const sign = row.pct >= 0 ? "+" : "";
    return {
      label: "Period change",
      value: `${sign}${(row.pct * 100).toFixed(1)}%`,
      className: row.pct >= 0 ? "text-positive" : "text-negative",
    };
  }, []);

  if (!data || !data.length) return <Empty label="Add at least two months to compare asset movers" />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 56, left: 4, bottom: 4 }}>
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fontSize: 10, fill: theme.textMuted }}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          tickFormatter={fmtAxisL}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fontSize: 11, fill: theme.textSecondary }}
          tickLine={false}
          axisLine={false}
          width={118}
        />
        <ReferenceLine x={0} stroke="rgba(148, 163, 184, 0.35)" />
        <Tooltip
          cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
          content={<CustomTooltip formatter={formatTooltip} footer={tooltipFooter} />}
        />
        <Bar dataKey="delta" name="Change" radius={[0, 4, 4, 0]} maxBarSize={20}>
          {data.map((entry, idx) => (
            <Cell
              key={idx}
              fill={entry.delta >= 0 ? "#10b981" : "#f43f5e"}
              fillOpacity={0.85}
            />
          ))}
          <LabelList
            dataKey="delta"
            position="right"
            formatter={(v) => `${Number(v) >= 0 ? "+" : ""}${fmtAxisL(v)}`}
            style={{ fontSize: 10, fill: theme.textPrimary, fontFamily: "JetBrains Mono", fontWeight: 600 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// Convenient Export Aliases
export { InsuranceCoverageChart as InsuranceBarChart };
export { PortfolioVsInvestedChart as InvestedVsCurrentChart };
export { ProjectionsStackedChart as ProjectionAreaChart };
export { AssetGrowthComparisonChart as AssetBarChart };
