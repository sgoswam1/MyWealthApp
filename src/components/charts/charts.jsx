import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, Legend, LabelList, AreaChart, Area,
} from "recharts";

const INK_TEXT = "#ecedf1";
const BRASS = "#4c8df6";
const SAGE = "#34c47c";
const RUST = "#f0555f";
const GRID = "#2b2b32";

export const PIE_COLORS = ["#4c8df6", "#9b72cb", "#f2668f", "#34c47c", "#f0a955", "#5fc9d6", "#e07bf0", "#f0555f", "#8fa8f0"];

const tooltipStyle = {
  background: "#1a1a1f",
  border: `1px solid ${GRID}`,
  borderRadius: 2,
  fontFamily: "IBM Plex Mono, monospace",
  fontSize: 12,
  color: INK_TEXT,
};

const labelStyle = { fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono", fontWeight: 500 };

function Empty({ label }) {
  return (
    <div className="h-full flex items-center justify-center text-ink/40 text-sm font-body italic">
      {label}
    </div>
  );
}

// Compact pie label: "value (pct%)" placed just outside each slice
function pieLabel(formatValue) {
  return ({ name, value, percent }) =>
    percent > 0.02 ? `${formatValue(value)} (${Math.round(percent * 100)}%)` : "";
}

export function NetWorthTrendChart({ data }) {
  if (!data.length) return <Empty label="Add months to see the trend" />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 22, right: 16, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={GRID} strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} tickFormatter={(v) => `${v}L`} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`\u20b9${v.toFixed(2)}L`, "Net worth"]} />
        <Line type="monotone" dataKey="netWorth" stroke={BRASS} strokeWidth={2.5} dot={{ r: 3, fill: BRASS }} activeDot={{ r: 5 }}>
          <LabelList
            dataKey="netWorth"
            position="top"
            formatter={(v) => `\u20b9${Number(v).toFixed(1)}L`}
            style={labelStyle}
          />
        </Line>
      </LineChart>
    </ResponsiveContainer>
  );
}

export function AllocationPieChart({ data }) {
  if (!data.length) return <Empty label="No assets yet" />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius="62%"
          paddingAngle={1}
          label={pieLabel((v) => `\u20b9${v.toFixed(1)}L`)}
          labelLine={{ stroke: GRID, strokeWidth: 1 }}
        >
          {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => `\u20b9${v.toFixed(2)}L`} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: "Inter" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ExpensePieChart({ data }) {
  if (!data.length) return <Empty label="Log an expense to see the split" />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius="62%"
          paddingAngle={1}
          label={pieLabel((v) => `\u20b9${Math.round(v).toLocaleString("en-IN")}`)}
          labelLine={{ stroke: GRID, strokeWidth: 1 }}
        >
          {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => `\u20b9${Math.round(v).toLocaleString("en-IN")}`} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: "Inter" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SavingsRateTrendChart({ data }) {
  const hasAny = data.some((d) => d.rate !== null);
  if (!hasAny) return <Empty label="Add salary income to see savings rate" />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 22, right: 16, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={GRID} strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${(v * 100).toFixed(1)}%`, "Savings rate"]} />
        <Line type="monotone" dataKey="rate" stroke={SAGE} strokeWidth={2.5} dot={{ r: 3, fill: SAGE }} connectNulls>
          <LabelList
            dataKey="rate"
            position="top"
            formatter={(v) => (v === null || v === undefined ? "" : `${Math.round(v * 100)}%`)}
            style={{ ...labelStyle, fill: SAGE }}
          />
        </Line>
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ExpenseTrendChart({ data }) {
  const hasAny = data.some((d) => d.total > 0);
  if (!hasAny) return <Empty label="Log an expense to see the trend" />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 22, right: 16, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={GRID} strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => `\u20b9${Math.round(v).toLocaleString("en-IN")}`} />
        <Bar dataKey="total" fill={RUST} radius={[2, 2, 0, 0]}>
          <LabelList
            dataKey="total"
            position="top"
            formatter={(v) => (v > 0 ? `\u20b9${Math.round(v / 1000)}k` : "")}
            style={labelStyle}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function InvestedProfitBarChart({ data }) {
  const hasAny = data.some((d) => d.invested);
  if (!hasAny) return <Empty label="Add Invested Amount to compare" />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 22, right: 16, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={GRID} strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: INK_TEXT, fontFamily: "Inter" }} />
        <YAxis tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} tickFormatter={(v) => `${v}L`} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => `\u20b9${Number(v).toFixed(2)}L`} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: "Inter" }} />
        <Bar dataKey="invested" name="Invested" fill={BRASS} radius={[2, 2, 0, 0]}>
          <LabelList dataKey="invested" position="top" formatter={(v) => (v ? `\u20b9${Number(v).toFixed(1)}L` : "")} style={labelStyle} />
        </Bar>
        <Bar dataKey="profit" name="Profit" fill={SAGE} radius={[2, 2, 0, 0]}>
          <LabelList dataKey="profit" position="top" formatter={(v) => (v ? `\u20b9${Number(v).toFixed(1)}L` : "")} style={{ ...labelStyle, fill: SAGE }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function InsuranceBarChart({ data }) {
  const hasAny = data.some((d) => d.value > 0);
  if (!hasAny) return <Empty label="Add sum assured to see coverage" />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 56, left: 8, bottom: 0 }}>
        <CartesianGrid stroke={GRID} strokeDasharray="2 4" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`} />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: INK_TEXT, fontFamily: "Inter" }} width={110} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => `\u20b9${Number(v).toLocaleString("en-IN")}`} />
        <Bar dataKey="value" fill={BRASS} radius={[0, 2, 2, 0]}>
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v) => (v > 0 ? `\u20b9${(v / 100000).toFixed(1)}L` : "")}
            style={labelStyle}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ProjectionAreaChart({ data, series }) {
  const hasEnoughYears = data.length > 1;
  const hasNonZeroValues = data.some((row) => series.some((s) => Number(row[s.key]) > 0));
  if (!hasEnoughYears) return <Empty label="Set a horizon above to see the projection" />;
  if (!hasNonZeroValues) {
    return <Empty label={"All starting values and contributions are 0 \u2014 add a starting value or a monthly contribution below"} />;
  }
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 16, left: -4, bottom: 0 }}>
        <CartesianGrid stroke={GRID} strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="year" tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} tickFormatter={(v) => `Yr ${v}`} />
        <YAxis tick={{ fontSize: 10, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} tickFormatter={(v) => `${v}L`} />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, name) => [`\u20b9${Number(v).toFixed(1)}L`, name]}
          labelFormatter={(v) => `Year ${v}`}
        />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: "Inter" }} />
        {series.map((s, i) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stackId="1"
            isAnimationActive={false}
            stroke={PIE_COLORS[i % PIE_COLORS.length]}
            fill={PIE_COLORS[i % PIE_COLORS.length]}
            fillOpacity={0.55}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function InvestedVsCurrentChart({ data }) {
  const hasAny = data.some((d) => d.current > 0 || d.invested);
  if (!hasAny) return <Empty label="Log values in Monthly Tracker to see this" />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
        <CartesianGrid stroke={GRID} strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 9, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 9, fill: INK_TEXT, fontFamily: "IBM Plex Mono" }} tickFormatter={(v) => `${v}L`} width={34} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [`\u20b9${Number(v).toFixed(2)}L`, name]} />
        <Legend wrapperStyle={{ fontSize: 10, fontFamily: "Inter" }} />
        <Line type="monotone" dataKey="current" name="Current Value" stroke={BRASS} strokeWidth={2.5} dot={{ r: 2.5, fill: BRASS }} connectNulls />
        <Line type="monotone" dataKey="invested" name="Invested" stroke={INK_TEXT} strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="4 3" dot={{ r: 2, fill: INK_TEXT, fillOpacity: 0.45 }} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  );
}
