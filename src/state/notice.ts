export const NOTICE_KEY = "hourglass-notice";

// sessionStorage: a reload doesn't show the notice again, a new visit does

export function noticeSeen(): boolean {
  try {
    return sessionStorage.getItem(NOTICE_KEY) === "seen";
  } catch {
    return false;
  }
}

export function rememberNotice() {
  try {
    sessionStorage.setItem(NOTICE_KEY, "seen");
  } catch {
    // Storage blocked: the notice comes back after a reload
  }
}
