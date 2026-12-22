// Type declarations for services/api.js — kept as plain JS at runtime
// (other .jsx files depend on its current shape). Response payloads
// come from a separate Node/FastAPI backend with no shared schema in
// this repo, so `Promise<any>` is an honest type, not a placeholder.

export function wakeBackend(): void
export function isNetworkError(err: unknown): boolean

export const authAPI: {
  register: (data: Record<string, any>) => Promise<any>
  login: (data: { email: string; password: string }) => Promise<any>
  logout: () => Promise<any>
  forgotPassword: (payload: Record<string, any>) => Promise<any>
  resetPasswordOtp: (data: Record<string, any>) => Promise<any>
  resetPasswordLink: (data: Record<string, any>) => Promise<any>
}

export const advisoryAPI: {
  predict: (payload: Record<string, any>) => Promise<any>
  history: (page?: number, limit?: number) => Promise<any>
  getSession: (id: string | number) => Promise<any>
  experienceSearch: (q?: string) => Promise<any>
}

export const insightsAPI: {
  submit: (payload: Record<string, any>) => Promise<any>
}

export const consultantAPI: {
  analyze: (payload: Record<string, any>) => Promise<any>
}

export const microfinanceAPI: {
  list: (riskTier: string, lang?: string) => Promise<any>
}

export const userAPI: {
  me: () => Promise<any>
  update: (data: Record<string, any>) => Promise<any>
  upgrade: (data: Record<string, any>) => Promise<any>
  stats: () => Promise<any>
}

export const modelAPI: {
  districts: () => Promise<any>
  sectors: (lang?: string) => Promise<any>
  skills: (lang?: string) => Promise<any>
  hobbies: (lang?: string) => Promise<any>
  activities: (sector?: string, lang?: string) => Promise<any>
}
