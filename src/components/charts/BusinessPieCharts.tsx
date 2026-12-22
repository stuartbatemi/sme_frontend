import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Users, Timer } from "lucide-react";
import { Group } from "../ui/glass";

// Static brand hex values (matching legacy.css) rather than
// var(--clr-...) — Recharts' <Cell fill=...> renders as a raw SVG
// presentation attribute, and CSS custom properties don't resolve
// inside plain attribute strings, only inside style/CSS values. Using
// var() here silently produced invisible/black slices.
const POSITION_COLORS = ["#0D6E6E", "#94A3B8"];
const TIMELINE_COLORS = ["#E8A838", "#16A34A"];

interface BusinessPieChartsProps {
  activity: string;
  startupCapitalTzs: number;
  monthlyProfitTzs: number;
  breakevenMonths: number;
  existingSimilarBusinesses: number;
  t: (key: string) => string;
}

/** Legend with readable (theme-coloured) text — the default Recharts legend
 *  paints the label in the slice colour, which made pale slices unreadable. */
function LegendRow({ items }: { items: { name: string; color: string }[] }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "8px 18px",
        marginTop: 6,
      }}
    >
      {items.map((it) => (
        <span
          key={it.name}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            fontSize: 12.5,
            fontWeight: 600,
            color: "var(--clr-text-2)",
          }}
        >
          <span
            aria-hidden="true"
            style={{ width: 10, height: 10, borderRadius: 4, background: it.color }}
          />
          {it.name}
        </span>
      ))}
    </div>
  );
}

function Donut({
  data,
  colors,
  centerValue,
  centerLabel,
  formatter,
}: {
  data: { name: string; value: number }[];
  colors: string[];
  centerValue: string;
  centerLabel: string;
  formatter: (value: any, name: any) => [string, string];
}) {
  return (
    <div style={{ position: "relative" }}>
      <ResponsiveContainer width="100%" height={230}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius="62%"
            outerRadius="90%"
            paddingAngle={3}
            stroke="none"
            startAngle={90}
            endAngle={-270}
            isAnimationActive
            animationDuration={900}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={formatter}
            contentStyle={{
              background: "var(--clr-card)",
              border: "1px solid var(--clr-border)",
              borderRadius: 10,
              fontSize: 12.5,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.6rem, 5vw, 2.1rem)",
            lineHeight: 1,
            color: "var(--clr-text)",
          }}
        >
          {centerValue}
        </div>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--clr-text-3)", marginTop: 4 }}>
          {centerLabel}
        </div>
      </div>
    </div>
  );
}

/**
 * Deeper, per-business analysis in donut form — shown once a business is
 * selected from the recommendation list rather than crowding every card
 * in the grid. Two charts:
 *  - Market position: this business vs. how many similar businesses
 *    already exist nearby (a quick read on saturation for this one idea).
 *  - Capital recovery timeline: how a first year splits between
 *    "still recovering capital" and "generating net profit", based on
 *    the modelled break-even month.
 * Each chart draws in when it scrolls into view (Group remounts it then).
 */
export function BusinessPieCharts({
  startupCapitalTzs,
  monthlyProfitTzs,
  breakevenMonths,
  existingSimilarBusinesses,
  t,
}: BusinessPieChartsProps) {
  void startupCapitalTzs;
  void monthlyProfitTzs;

  const similar = Math.max(0, Number(existingSimilarBusinesses) || 0);
  const positionData = [
    { name: t("chart.this_business"), value: 1 },
    { name: t("chart.similar_nearby_slice"), value: similar },
  ];

  const breakeven = Math.max(0, Number(breakevenMonths) || 0);
  const recoveringMonths = Math.min(breakeven, 12);
  const profitingMonths = Math.max(0, 12 - recoveringMonths);
  const timelineData = [
    { name: t("chart.recovering_capital"), value: recoveringMonths || 0.0001 },
    { name: t("chart.generating_profit"), value: profitingMonths },
  ];
  const beyondYearOne = breakeven > 12 ? Math.round(breakeven - 12) : 0;

  return (
    <div className="fx-grid-2">
      <Group icon={Users} title={t("chart.market_position_title")} remount>
        <Donut
          data={positionData}
          colors={POSITION_COLORS}
          centerValue={String(similar)}
          centerLabel={t("chart.businesses_label")}
          formatter={(value: any, name: any) => [`${value}`, name]}
        />
        <LegendRow
          items={positionData.map((d, i) => ({ name: d.name, color: POSITION_COLORS[i] }))}
        />
        <p className="fx-note" style={{ textAlign: "center", marginTop: 10 }}>
          {similar} {t("chart.similar_nearby_caption")}
        </p>
      </Group>

      <Group icon={Timer} title={t("chart.capital_timeline_title")} remount delay={0.08}>
        <Donut
          data={timelineData}
          colors={TIMELINE_COLORS}
          centerValue={String(Math.round(breakeven))}
          centerLabel={t("advisor.months_unit")}
          formatter={(value: any, name: any) => [
            `${Math.round(Number(value))} ${t("advisor.months_unit")}`,
            name,
          ]}
        />
        <LegendRow
          items={timelineData.map((d, i) => ({ name: d.name, color: TIMELINE_COLORS[i] }))}
        />
        <p className="fx-note" style={{ textAlign: "center", marginTop: 10 }}>
          {beyondYearOne > 0
            ? `${t("chart.breakeven_beyond_year_prefix")} ${beyondYearOne} ${t(
                "chart.breakeven_beyond_year_suffix",
              )}`
            : `${t("chart.breakeven_marker")}: ${Math.round(breakeven)} ${t("advisor.months_unit")}`}
        </p>
      </Group>
    </div>
  );
}
