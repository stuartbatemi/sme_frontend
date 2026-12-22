import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ArrowRight,
  SkipForward,
  TrendingDown,
  Hourglass,
  Wallet,
  Gauge,
  LifeBuoy,
  MessageSquareText,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { GlassCard } from "../ui/glass";
import { insightsAPI } from "../../services/api";
import { STREET_QUESTIONS, OTHER_TEXT_MAX } from "../../data/streetQuestions";
import { getVisitorId, markStreetDone } from "../../utils/streetSurvey";

const ICONS: Record<string, LucideIcon> = {
  fail: TrendingDown,
  wait: Hourglass,
  money: Wallet,
  daily: Gauge,
  help: LifeBuoy,
  voice: MessageSquareText,
};

type Answer = { choices: string[]; text: string };

/**
 * A short, fully skippable set of cards shown right after someone picks a path.
 * One question per card. Nothing is required: "Skip" moves on, "Skip all" leaves.
 * Answers are sent once at the end (or on "Skip all") and never block the person.
 */
export default function StreetQuestions({
  pathType,
  onDone,
}: {
  pathType: "A" | "B";
  onDone: () => void;
}) {
  const { t, lang } = useLanguage();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const cardTop = useRef<HTMLDivElement>(null);

  const total = STREET_QUESTIONS.length;
  const q = STREET_QUESTIONS[index];
  const current: Answer = answers[q.key] || { choices: [], text: "" };
  const answered =
    q.type === "text" ? current.text.trim().length > 0 : current.choices.length > 0;
  const isLast = index === total - 1;
  const Icon = ICONS[q.icon] || MessageSquareText;

  useEffect(() => {
    // Keep the new card in view on small screens after pressing Next/Skip.
    if (index > 0 && window.scrollY > 120) {
      cardTop.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    }
  }, [index, reduce]);

  function update(key: string, patch: Partial<Answer>) {
    setAnswers((a) => {
      const base: Answer = a[key] || { choices: [], text: "" };
      return { ...a, [key]: { ...base, ...patch } };
    });
  }

  function toggle(option: string) {
    const max = q.max || 1;
    let next = current.choices.includes(option)
      ? current.choices.filter((c) => c !== option)
      : [...current.choices, option];
    if (next.length > max) next = next.slice(next.length - max); // newest picks win
    update(q.key, { choices: next });
  }

  function finish(finalAnswers: Record<string, Answer>) {
    const payload = STREET_QUESTIONS.map((sq) => {
      const a = finalAnswers[sq.key];
      if (!a) return null;
      if (sq.type === "text") {
        const text = a.text.trim();
        return text ? { question_key: sq.key, text } : null;
      }
      if (!a.choices.length) return null;
      return {
        question_key: sq.key,
        choices: a.choices,
        ...(a.choices.includes("other") && a.text.trim() ? { text: a.text.trim() } : {}),
      };
    }).filter(Boolean);

    markStreetDone();
    if (payload.length) {
      // Fire and forget: this data is optional and must never slow down or break the session.
      insightsAPI
        .submit({ visitor_id: getVisitorId(), path_type: pathType, language: lang, answers: payload })
        .catch(() => {});
    }
    onDone();
  }

  function next(skip: boolean) {
    const updated = skip ? { ...answers, [q.key]: { choices: [], text: "" } } : answers;
    if (skip) setAnswers(updated);
    if (isLast) finish(updated);
    else setIndex((i) => i + 1);
  }

  const slide = reduce ? 0 : 28;

  return (
    <div className="fx-stack" style={{ maxWidth: 560, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span className="fx-chip">{t("street.optional")}</span>
        <button type="button" className="fx-btn" data-variant="ghost" onClick={() => finish(answers)}>
          <SkipForward size={16} aria-hidden="true" />
          {t("street.skip_all")}
        </button>
      </div>

      <div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.5rem, 5vw, 2rem)",
            lineHeight: 1.15,
            margin: 0,
          }}
        >
          {t("street.title")}
        </h2>
        <p className="fx-note" style={{ marginTop: 8, fontSize: 14 }}>
          {t("street.subtitle")}
        </p>
      </div>

      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        aria-label={t("street.title")}
        style={{ display: "flex", gap: 6 }}
      >
        {STREET_QUESTIONS.map((sq, i) => (
          <span
            key={sq.key}
            className="fx-seg"
            data-state={i < index ? "done" : i === index ? "now" : "todo"}
          />
        ))}
      </div>

      <div ref={cardTop} style={{ scrollMarginTop: 90 }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={q.key}
            initial={{ opacity: 0, x: slide }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -slide }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <GlassCard className="fx-street-card" tone="accent" style={{ borderRadius: 30 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <span className="fx-ico" data-tone="accent" style={{ width: 46, height: 46, flexBasis: 46, borderRadius: 15 }}>
                  <Icon size={23} aria-hidden="true" />
                </span>
                <span className="fx-note" style={{ fontWeight: 700 }}>
                  {index + 1} / {total}
                </span>
              </div>

              <h3
                id={`sq-${q.key}`}
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.25rem, 4.4vw, 1.6rem)",
                  lineHeight: 1.2,
                  margin: 0,
                }}
              >
                {t(`street.q.${q.key}.title`)}
              </h3>
              {q.type === "choice" && (q.max || 1) > 1 && (
                <p className="fx-note" style={{ marginTop: 6 }}>
                  {t("street.pick_up_to_2")}
                </p>
              )}

              {q.type === "choice" ? (
                <div
                  role="group"
                  aria-labelledby={`sq-${q.key}`}
                  style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}
                >
                  {q.options!.map((opt) => {
                    const on = current.choices.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        className="fx-opt"
                        onClick={() => toggle(opt)}
                      >
                        <span style={{ flex: 1, minWidth: 0 }}>{t(`street.q.${q.key}.opt.${opt}`)}</span>
                        <span className="fx-opt-dot" aria-hidden="true">
                          {on && <Check size={14} strokeWidth={3.2} />}
                        </span>
                      </button>
                    );
                  })}
                  {current.choices.includes("other") && (
                    <input
                      className="fx-input"
                      type="text"
                      maxLength={OTHER_TEXT_MAX}
                      value={current.text}
                      onChange={(e) => update(q.key, { text: e.target.value })}
                      placeholder={t("street.other_placeholder")}
                      aria-label={t("street.other_placeholder")}
                    />
                  )}
                </div>
              ) : (
                <div style={{ marginTop: 18 }}>
                  <textarea
                    className="fx-input"
                    rows={5}
                    maxLength={q.maxLen}
                    value={current.text}
                    onChange={(e) => update(q.key, { text: e.target.value })}
                    placeholder={t("street.text_placeholder")}
                    aria-labelledby={`sq-${q.key}`}
                    style={{ resize: "vertical", minHeight: 120 }}
                  />
                  <p className="fx-note" style={{ textAlign: "right", marginTop: 4 }}>
                    {current.text.length} / {q.maxLen}
                  </p>
                </div>
              )}

              <div style={{ display: "flex", gap: 10, marginTop: 22, justifyContent: "space-between", flexWrap: "wrap" }}>
                <button type="button" className="fx-btn" data-variant="ghost" onClick={() => next(true)}>
                  {t("street.skip")}
                </button>
                <button
                  type="button"
                  className="fx-btn"
                  data-variant="primary"
                  disabled={!answered}
                  onClick={() => next(false)}
                >
                  {isLast ? t("street.done") : t("street.next")}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </GlassCard>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="fx-note" style={{ textAlign: "center" }}>
        {t("street.privacy")}
      </p>
    </div>
  );
}
