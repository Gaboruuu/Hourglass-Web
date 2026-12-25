/** localStorage can be blocked. Then nothing is remembered, but the page keeps working. */
export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Blocked or full: the choice still works until the page is closed
  }
}
