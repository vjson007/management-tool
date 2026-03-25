const AUTH_KEY = "chitfund_auth";
const SESSION_KEY = "chitfund_session";

interface AuthStore {
  username: string;
  passwordHash: string;
  createdAt: string;
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "chitfund_salt");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

export function isSetupComplete(): boolean {
  return !!localStorage.getItem(AUTH_KEY);
}

export async function setupAuth(username: string, password: string): Promise<void> {
  const passwordHash = await hashPassword(password);
  const auth: AuthStore = { username, passwordHash, createdAt: new Date().toISOString() };
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}

export async function login(username: string, password: string): Promise<boolean> {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return false;
  const auth: AuthStore = JSON.parse(raw);
  if (auth.username.toLowerCase() !== username.toLowerCase()) return false;
  const hash = await hashPassword(password);
  if (hash !== auth.passwordHash) return false;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: auth.username, loginAt: new Date().toISOString() }));
  return true;
}

export function logout(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function isLoggedIn(): boolean {
  return !!sessionStorage.getItem(SESSION_KEY);
}

export function getCurrentUser(): string | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw).username;
  } catch {
    return null;
  }
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<boolean> {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return false;
  const auth: AuthStore = JSON.parse(raw);
  const currentHash = await hashPassword(currentPassword);
  if (currentHash !== auth.passwordHash) return false;
  auth.passwordHash = await hashPassword(newPassword);
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  return true;
}
