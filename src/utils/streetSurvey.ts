// Small helpers for the optional street questions.
//  - visitor id: a random id kept in this browser (not personal data) so a person who
//    answers twice updates their answers instead of being counted twice.
//  - "done" flag: once someone has answered or skipped, we don't ask again on this device.

const VISITOR_KEY = "fursa_visitor";
const DONE_KEY = "fursa_street_v1";
const ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

let memoryId: string | null = null; // used only if browser storage is unavailable

function randomId(): string {
  const bytes = new Uint8Array(18);
  try {
    crypto.getRandomValues(bytes);
  } catch {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 32);
}

export function getVisitorId(): string {
  try {
    let v = localStorage.getItem(VISITOR_KEY);
    if (!v || !ID_PATTERN.test(v)) {
      v = randomId();
      localStorage.setItem(VISITOR_KEY, v);
    }
    return v;
  } catch {
    if (!memoryId) memoryId = randomId();
    return memoryId;
  }
}

export function streetAlreadyDone(): boolean {
  try {
    return localStorage.getItem(DONE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markStreetDone(): void {
  try {
    localStorage.setItem(DONE_KEY, "1");
  } catch {
    /* storage unavailable: we may ask again next time, which is harmless */
  }
}
