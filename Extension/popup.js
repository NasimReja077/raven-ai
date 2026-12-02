// ─── Extension popup.js (complete rewrite) ───────────────────────────────────

const DEFAULT_API = "https://raven-ai-backend-3d0d.onrender.com/api";
const DEFAULT_APP = "https://raven-ai-frontend-3d0d.onrender.com";

const $ = (id) => document.getElementById(id);
const show = (el) => { if (el) el.style.display = "block"; };
const hide = (el) => { if (el) el.style.display = "none"; };

async function storedToken() {
  const { accessToken, apiUrl, appUrl } = await chrome.storage.local.get([
    "accessToken",
    "apiUrl",
    "appUrl",
  ]);
  window.__ravenApiUrl = apiUrl || DEFAULT_API;
  window.__ravenAppUrl = appUrl || DEFAULT_APP;
  return accessToken || null;
}

async function doRefresh() {
  try {
    const r = await fetch(`${window.__ravenApiUrl}/auth/refresh-token`, {
      method: "POST", credentials: "include",
    });
    if (!r.ok) return null;
    const d = await r.json();
    const token = d.data?.accessToken || d.accessToken;
    if (token) {
      await chrome.storage.local.set({ accessToken: token });
      return token;
    }
  } catch {}
  return null;
}

async function getUser(token) {
  try {
    const r = await fetch(`${window.__ravenApiUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    });
    if (!r.ok) return null;
    const d = await r.json();
    return d.data?.user ?? null;
  } catch { return null; }
}

async function savePage(url, note, token) {
  const request = (accessToken) => fetch(`${window.__ravenApiUrl}/saves`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    credentials: "include",
    body: JSON.stringify({ url, userNote: note }),
  });

  let response = await request(token);
  if (response.status === 401) {
    const refreshedToken = await doRefresh();
    if (refreshedToken) response = await request(refreshedToken);
  }
  if (!response.ok) {
    let message = `Could not save this page (HTTP ${response.status}).`;
    try {
      const error = await response.json();
      message = error.message || error.data?.message || message;
    } catch {}
    throw new Error(message);
  }
  return response.json();
}

(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const appUrl = () => window.__ravenAppUrl || DEFAULT_APP;
  const openApp = (path = "/") => chrome.tabs.create({ url: `${appUrl()}${path}` });
  const titleEl = $("page-title");
  const urlEl   = $("page-url");
  if (titleEl) titleEl.textContent = tab?.title || tab?.url || "Current page";
  if (urlEl) urlEl.textContent = tab?.url || "";
  $("open-app-btn")?.addEventListener("click", () => openApp());
  $("success-open-btn")?.addEventListener("click", () => openApp());
  $("login-btn")?.addEventListener("click", () => openApp("/login"));

  let token = await storedToken();
  if (!token) token = await doRefresh();
  if (!token) {
    show($("login-state"));
    const badge = $("user-badge");
    if (badge) badge.textContent = "Not logged in";
    $("login-detail").textContent =
      "Open Raven AI and sign in. The extension will connect automatically.";
    return;
  }

  let user = await getUser(token);
  if (!user) {
    token = await doRefresh();
    if (token) user = await getUser(token);
  }
  if (!user) {
    show($("login-state"));
    $("login-detail").textContent =
      "Your session needs refreshing. Open Raven AI and sign in again.";
    return;
  }

  const badge = $("user-badge");
  if (badge) badge.textContent = user.username ?? "Logged in";
  show($("save-state"));

  const btn    = $("save-btn");
  const errEl  = $("error-msg");
  const noteEl = $("note");

  if (btn) btn.addEventListener("click", async () => {
    if (!tab?.url || !/^https?:\/\//i.test(tab.url)) {
      if (errEl) {
        errEl.textContent = "Chrome does not allow extensions to save this page.";
        errEl.style.display = "block";
      }
      return;
    }
    const note = noteEl?.value?.trim() ?? "";
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span><span>Saving…</span>';
    if (errEl) errEl.style.display = "none";
    try {
      await savePage(tab.url, note, token);
      hide($("save-state"));
      show($("success-state"));
    } catch (err) {
      if (errEl) { errEl.textContent = err.message; errEl.style.display = "block"; }
      btn.disabled = false;
      btn.innerHTML = '<span>Save to Raven</span>';
    }
  });
})();
