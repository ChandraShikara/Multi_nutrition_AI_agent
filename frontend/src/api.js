const BASE_URL = "http://127.0.0.1:8000";

// ─── token helpers ────────────────────────────
export const getToken    = () => localStorage.getItem("token");
export const getUserId   = () => localStorage.getItem("user_id");
export const getUsername = () => localStorage.getItem("username");

export const saveSession = ({ token, user_id, username }) => {
  localStorage.setItem("token",    token);
  localStorage.setItem("user_id",  user_id);
  localStorage.setItem("username", username);
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user_id");
  localStorage.removeItem("username");
};

export const isLoggedIn = () => !!getToken();

// ─── base fetch with auth header ─────────────
const authFetch = (path, options = {}) => {
  const token = getToken();
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
};

// ─── AUTH ─────────────────────────────────────
export const register = (data) =>
  fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const login = (data) =>
  fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

// ─── PROFILE ──────────────────────────────────
export const saveProfile = (data) =>
  authFetch("/profile/save", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getProfile = (userId) =>
  authFetch(`/profile/${userId}`);

// ─── DIET ─────────────────────────────────────
export const getDietRecommendation = (profile) =>
  authFetch("/diet/recommend", {
    method: "POST",
    body: JSON.stringify(profile),
  });

// ─── NUTRITION LOG ────────────────────────────
export const logFood = (data) =>
  authFetch("/nutrition/log", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getNutritionLogs = (userId) =>
  authFetch(`/nutrition/log/${userId}`);

// DELETE a single log entry by its log_id
export const deleteNutritionLog = (logId) =>
  authFetch(`/nutrition/log/delete/${logId}`, {
    method: "DELETE",
  });

// ─── ASK AI ───────────────────────────────────
export const askAI = (data) =>
  authFetch("/ask-ai", {
    method: "POST",
    body: JSON.stringify(data),
  });