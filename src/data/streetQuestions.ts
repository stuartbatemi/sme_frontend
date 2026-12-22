// The "street reality" questions asked (optionally) right after a person picks a path.
// KEEP IN SYNC with the allow-list in sme_backend/routes/insights.js — the server rejects
// any question key or option that is not listed there.
// Text shown to people lives in i18n/translations.js as:
//   street.q.<key>.title   and   street.q.<key>.opt.<option>

export interface StreetQuestion {
  key: string;
  type: "choice" | "text";
  /** choice questions: how many options may be picked */
  max?: number;
  options?: string[];
  icon: "fail" | "wait" | "money" | "daily" | "help" | "voice";
  maxLen?: number;
}

export const STREET_QUESTIONS: StreetQuestion[] = [
  {
    key: "why_fail",
    type: "choice",
    max: 2,
    icon: "fail",
    options: ["no_capital", "competition", "bad_location", "no_skills", "no_records", "credit_unpaid", "high_costs", "other"],
  },
  {
    key: "why_not_start",
    type: "choice",
    max: 2,
    icon: "wait",
    options: ["no_money", "fear_loss", "dont_know_how", "no_place", "family_pressure", "licences", "no_idea", "other"],
  },
  {
    key: "startup_money",
    type: "choice",
    max: 2,
    icon: "money",
    options: ["savings", "family_friends", "group", "loan", "mobile_loan", "other"],
  },
  {
    key: "daily_challenge",
    type: "choice",
    max: 2,
    icon: "daily",
    options: ["customers", "stock_prices", "cashflow", "staff", "utilities", "fees", "other"],
  },
  {
    key: "what_would_help",
    type: "choice",
    max: 2,
    icon: "help",
    options: ["capital", "training", "market_info", "mentor", "suppliers", "safe_place", "other"],
  },
  { key: "street_truth", type: "text", icon: "voice", maxLen: 300 },
];

export const OTHER_TEXT_MAX = 200;
