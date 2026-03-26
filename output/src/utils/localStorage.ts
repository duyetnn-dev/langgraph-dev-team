/* eslint-disable @typescript-eslint/no-explicit-any */
export function getObjectStringName(value: any) {
  return Object.prototype.toString.call(value);
}

export function setLocalStorage(key: string, value: any) {
  const name = getObjectStringName(value);

  if (name === "[object String]") localStorage.setItem(key, value);
  else localStorage.setItem(key, JSON.stringify(value));
}

export function setSessionStorage(key: string, value: any) {
  const name = getObjectStringName(value);

  if (name === "[object String]") sessionStorage.setItem(key, value);
  else sessionStorage.setItem(key, JSON.stringify(value));
}

export function getStringLocalStorage(key: string) {
  return localStorage.getItem(key);
}

export function getJsonLocalStorage(key: string) {
  return JSON.parse(localStorage.getItem(key) ?? "{}");
}

export function getArrJsonLocalStorage(key: string) {
  return JSON.parse(localStorage.getItem(key) ?? "[]");
}

// ===== ACCESS_TOKEN =====
const ACCESS_TOKEN_KEY = "accessToken";
export function saveAccessToken(accessToken: string) {
  setLocalStorage(ACCESS_TOKEN_KEY, accessToken);
}
export function readAccessToken() {
  return getStringLocalStorage(ACCESS_TOKEN_KEY);
}

// ===== REFRESH_TOKEN =====
const REFRESH_TOKEN_KEY = "refreshToken";
export function saveRefreshToken(refreshToken: string) {
  setLocalStorage(REFRESH_TOKEN_KEY, refreshToken);
}
export function readRefreshToken() {
  return getStringLocalStorage(REFRESH_TOKEN_KEY);
}

export function clearItem() {
  localStorage.clear();
}

// ===== BUILDER STATE =====
const BUILDER_JSON_KEY = "pageBuilderJson";
export function saveBuilderJson(json: string) {
  setLocalStorage(BUILDER_JSON_KEY, json);
}
export function readBuilderJson(): string | null {
  return getStringLocalStorage(BUILDER_JSON_KEY);
}

// ===== SIDEBAR STATE =====
const SIDEBAR_STATE_KEY = "sidebarOpen";
export function saveSidebarState(isOpen: boolean) {
  setLocalStorage(SIDEBAR_STATE_KEY, JSON.stringify(isOpen));
}
export function readSidebarState(): boolean {
  const val = getStringLocalStorage(SIDEBAR_STATE_KEY);
  if (val === null) return false;
  return JSON.parse(val) as boolean;
}
