// config.js - settings shared by the whole API layer.
// Load this file FIRST on every page.

const API_CONFIG = {
  // false = call the real PHP backend
  USE_MOCK: false,

  // Resolve the backend relative to this file so the project can live in any htdocs subfolder.
  BASE_URL: new URL("../../../scfs-backend", document.currentScript.src).href.replace(/\/$/, "")
};

// The three feedback statuses (same as the progress bar in the design)
const STATUSES = ["Submitted", "In Progress", "Resolved"];

// Helper used ONLY when USE_MOCK is false.
// Sends a request to the backend and returns the JSON response.
async function apiRequest(method, path, body) {
  const options = { method: method, credentials: "include", headers: {} };

  if (body instanceof FormData) {
    options.body = body;                       // used for file upload
  } else if (body) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  const response = await fetch(API_CONFIG.BASE_URL + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}