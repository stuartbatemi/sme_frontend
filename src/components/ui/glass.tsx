import React, { useRef } from "react";
import { useInView } from "framer-motion";
import type { LucideIcon } from "lucide-react";

type Tone = "default" | "warn" | "accent" | "success";

/** Frosted-glass card. Styling lives in globals.css (.fx-glass). */
export function GlassCard({
  children,
  className = "",
  style,
  tone,
  padded = true,
  interactive = false,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  tone?: "warn" | "accent";
  padded?: boolean;
  interactive?: boolean;
}) {
  return (
    <div
      className={`fx-glass ${padded ? "fx-pad" : ""} ${className}`}
      data-tone={tone}
      data-interactive={interactive ? "true" : undefined}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Fades + lifts its children in the first time they scroll into view.
 * - Respects "reduce motion" (handled in CSS).
 * - `remount` re-mounts the children at that moment, so chart libraries play
 *   their own draw-in animation exactly when the chart becomes visible.
 * - Report export adds .fx-exporting, which forces everything visible.
 */
export function Reveal({
  children,
  delay = 0,
  remount = false,
  className = "",
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  remount?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return (
    <div
      ref={ref}
      data-reveal={seen ? "shown" : "hidden"}
      className={className}
      style={{ ...style, transitionDelay: seen ? `${delay}s` : undefined }}
    >
      {remount ? (
        <React.Fragment key={seen ? "seen" : "unseen"}>{children}</React.Fragment>
      ) : (
        children
      )}
    </div>
  );
}

/** Icon + title (+ optional hint) row that opens a grouped section. */
export function GroupHeader({
  icon: Icon,
  title,
  hint,
  tone = "default",
  right,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  tone?: Tone;
  right?: React.ReactNode;
}) {
  return (
    <div className="fx-group-head">
      <span className="fx-ico" data-tone={tone === "default" ? undefined : tone} aria-hidden="true">
        <Icon size={19} strokeWidth={2} />
      </span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <h3 className="fx-group-title">{title}</h3>
        {hint && <p className="fx-group-hint">{hint}</p>}
      </div>
      {right}
    </div>
  );
}

/** A glass card that groups related content under one titled header. */
export function Group({
  icon,
  title,
  hint,
  tone,
  right,
  children,
  delay = 0,
  remount = false,
  className = "",
  style,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  tone?: Tone;
  right?: React.ReactNode;
  children: React.ReactNode;
  delay?: number;
  remount?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <Reveal delay={delay} remount={remount} className={className} style={{ minWidth: 0, ...style }}>
      <GlassCard style={{ height: "100%" }}>
        <GroupHeader icon={icon} title={title} hint={hint} tone={tone} right={right} />
        {children}
      </GlassCard>
    </Reveal>
  );
}

/** Small key number: icon, label, value, optional caption. */
export function StatTile({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon?: LucideIcon;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="fx-tile">
      <div className="fx-tile-label">
        {Icon && <Icon size={13} strokeWidth={2.2} aria-hidden="true" />}
        <span>{label}</span>
      </div>
      <div className="fx-tile-value">{value}</div>
      {sub && <div className="fx-tile-sub">{sub}</div>}
    </div>
  );
}
