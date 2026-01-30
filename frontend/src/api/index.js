const BASE_URL = "http://127.0.0.1:8000";


// -------- PROFILE --------
export async function saveProfile(data) {
  return fetch(`${BASE_URL}/profile/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function getProfile(userId) {
  return fetch(`${BASE_URL}/profile/${userId}`);
}

// -------- DIET --------
export async function getDietRecommendation(profile) {
  return fetch(`${BASE_URL}/diet/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
}

// -------- NUTRITION LOG --------
export async function saveNutritionLog(data) {
  return fetch(`${BASE_URL}/nutrition/log`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function getNutritionLogs(userId) {
  return fetch(`${BASE_URL}/nutrition/log/${userId}`);
}

// -------- ASK AI --------
// -------- ASK AI --------
export async function askAI(data) {
  return fetch(`${BASE_URL}/ask-ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

