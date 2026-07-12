"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CHART_HEIGHT = 260;

const brandColors = ["#0B3B72", "#1560B3", "#0FBFA9", "#3AD3BE", "#F59E0B", "#DC2626", "#0F9D58", "#8B5CF6"];

const axisProps = {
  stroke: "hsl(var(--muted-foreground))",
  tick: { fontSize: 11 },
  tickLine: false,
  axisLine: false,
};

function TooltipStyled(props: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; dataKey?: string; color?: string }>;
  label?: string | number;
}) {
  if (!props.active || !props.payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-raise">
      {props.label != null && (
        <div className="mb-1 font-medium">{props.label}</div>
      )}
      {props.payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: p.color ?? brandColors[i % brandColors.length] }}
          />
          <span className="text-muted-foreground">{p.name ?? p.dataKey}</span>
          <span className="ml-2 font-semibold tabular-nums">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export function TrendLineChart({
  data,
  dataKey,
  label,
}: {
  data: Array<Record<string, number | string>>;
  dataKey: string;
  label: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0FBFA9" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#0FBFA9" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="2 4" stroke="hsl(var(--border))" vertical={false} />
        <XAxis dataKey="label" {...axisProps} />
        <YAxis {...axisProps} />
        <Tooltip content={<TooltipStyled />} />
        <Area
          type="monotone"
          dataKey={dataKey}
          name={label}
          stroke="#0FBFA9"
          strokeWidth={2}
          fill="url(#areaGrad)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BarComparison({
  data,
  keyName,
  valueKey,
}: {
  data: Array<Record<string, number | string>>;
  keyName: string;
  valueKey: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="2 4" stroke="hsl(var(--border))" vertical={false} />
        <XAxis dataKey={keyName} {...axisProps} />
        <YAxis {...axisProps} />
        <Tooltip content={<TooltipStyled />} />
        <Bar dataKey={valueKey} radius={[6, 6, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={brandColors[i % brandColors.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data,
}: {
  data: Array<{ name: string; value: number }>;
}) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
          stroke="hsl(var(--card))"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={brandColors[i % brandColors.length]} />
          ))}
        </Pie>
        <Tooltip content={<TooltipStyled />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
