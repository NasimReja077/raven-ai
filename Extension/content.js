// extension/content.js
const ALLOWED_APP_ORIGINS = new Set([
  "http://localhost:5173",
  "https://raven-ai-frontend-3d0d.onrender.com",
]);

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (!ALLOWED_APP_ORIGINS.has(event.origin)) return;
  if (event.data?.type !== "RAVEN_TOKEN") return;
  if (typeof event.data.token !== "string" || !event.data.token) return;

  chrome.runtime.sendMessage({
    type: "RAVEN_SET_TOKEN",
    token: event.data.token,
    apiUrl: event.data.apiUrl,
    appUrl: event.data.appUrl,
  }, () => {
    void chrome.runtime.lastError;
  });
});
