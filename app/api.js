export const API = "http://127.0.0.1:8000";

export function salvaToken(token) {
  localStorage.setItem("token", token);
}

export function leggiToken() {
  return localStorage.getItem("token");
}

export function togliToken() {
  localStorage.removeItem("token");
}

// per le rotte protette: manda il token, e con un 401 si torna al login
export async function chiama(percorso, opzioni = {}) {
  const risposta = await fetch(`${API}${percorso}`, {
    ...opzioni,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${leggiToken()}`,
    },
  });
  if (risposta.status === 401) {
    togliToken();
    window.location.href = "/login";
  }
  return risposta;
}

export async function accedi(username, password) {
  const risposta = await fetch(`${API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (risposta.ok) {
    const dati = await risposta.json();
    salvaToken(dati.access_token);
  }
  return risposta;
}
