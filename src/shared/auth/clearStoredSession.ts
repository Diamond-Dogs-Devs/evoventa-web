export function clearStoredSession() {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch {
    // Storage can be disabled by the browser.
  }

  try {
    sessionStorage.clear();
  } catch {
    // A blocked store must not prevent returning to the login.
  }
}
