/*
 * popup.js (v1.4.3)
 * --------
 * Enriched interface logic:
 *  - Multilingual support (French & English prompt templates)
 *  - Gemini Streaming (real-time results)
 *  - Local History (last 10 summaries with language badge)
 *  - Token usage tracking (sent/received)
 *  - Local API Key settings storage (chrome.storage.local)
 */

const $ = (id) => document.getElementById(id);

// DOM Elements
const statusEl = $("status");
const outputEl = $("output");
const selectionRawEl = $("selectionRaw");
const historyBtn = $("toggleHistory");
const historyContainer = $("historyContainer");
const historyList = $("historyList");
const usageEl = $("usage");
const tokensSentEl = $("tokensSent");
const tokensReceivedEl = $("tokensReceived");
const langFrBtn = $("langFr");
const langEnBtn = $("langEn");

// Settings DOM Elements
const settingsBtn = $("toggleSettings");
const settingsContainer = $("settingsContainer");
const apiKeyInput = $("apiKeyInput");
const toggleApiKeyVisibilityBtn = $("toggleApiKeyVisibility");
const saveApiKeyBtn = $("saveApiKey");
const settingsStatusEl = $("settingsStatus");

// Config
const CFG = (window && window.GEMINI_CONFIG) || {};
const DEFAULT_MODEL = "gemini-2.5-flash";
const MODEL = CFG.MODEL || DEFAULT_MODEL;
const TEMPERATURE = typeof CFG.TEMPERATURE === "number" ? CFG.TEMPERATURE : 0.3;
const MAX_CHARS = Number(CFG.MAX_CHARS || 0);

let activeApiKey = "";
let currentSelection = "";
let currentLang = CFG.DEFAULT_LANGUAGE || "fr";
let abortController = null;

/**
 * Gets prompt template depending on chosen language.
 */
function getPromptTemplate(lang) {
  if (lang === "en") {
    return CFG.PROMPT_TEMPLATE_EN || CFG.PROMPT_TEMPLATE || "__TEXT__";
  }
  return CFG.PROMPT_TEMPLATE_FR || CFG.PROMPT_TEMPLATE || "__TEXT__";
}

/**
 * Updates UI active button state for language selector.
 */
function updateLangUI(lang) {
  currentLang = lang;
  if (langFrBtn) langFrBtn.classList.toggle("active", lang === "fr");
  if (langEnBtn) langEnBtn.classList.toggle("active", lang === "en");
}

/**
 * Toggles the settings panel visibility.
 */
function toggleSettingsPanel(forceShow) {
  if (typeof forceShow === "boolean") {
    settingsContainer.hidden = !forceShow;
  } else {
    settingsContainer.hidden = !settingsContainer.hidden;
  }
  settingsBtn.classList.toggle("active", !settingsContainer.hidden);
  if (!settingsContainer.hidden) {
    historyContainer.hidden = true;
    apiKeyInput.focus();
  }
}

// Initialization
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get({ selectedLang: currentLang, geminiApiKey: "" }, (data) => {
    updateLangUI(data.selectedLang || currentLang);
    loadHistory();

    const storedKey = (data.geminiApiKey || "").trim();
    const configKey = (CFG.API_KEY || "").trim();
    const isValidConfigKey = configKey && !configKey.includes("VOTRE_CLE_API_GEMINI_ICI");

    activeApiKey = storedKey || (isValidConfigKey ? configKey : "");

    if (activeApiKey) {
      apiKeyInput.value = activeApiKey;
    }

    if (!activeApiKey) {
      statusEl.textContent = "⚙️ Please enter your Gemini API key in Settings.";
      toggleSettingsPanel(true);
      return;
    }

    runSummarizeFlow(true);
  });
});

/**
 * Reads the text selection in the active tab.
 */
async function getPageSelection() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return "";

  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const s = window.getSelection()?.toString() || "";
        if (s) return s;
        const el = document.activeElement;
        if (el && (el.tagName === "TEXTAREA" || el.tagName === "INPUT")) {
          const { selectionStart, selectionEnd, value } = el;
          if (selectionStart != null && selectionEnd != null && selectionStart !== selectionEnd) {
            return value.slice(selectionStart, selectionEnd);
          }
        }
        return "";
      }
    });
    return (result || "").toString();
  } catch {
    return "";
  }
}

/**
 * Streaming Gemini API call.
 */
async function* streamGemini(prompt) {
  if (!activeApiKey) {
    throw new Error("API key missing. Click ⚙️ to configure it.");
  }

  if (abortController) abortController.abort();
  abortController = new AbortController();

  const url = `https://generativelanguage.googleapis.com/v1/models/${MODEL}:streamGenerateContent?alt=sse`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": activeApiKey
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: TEMPERATURE }
    }),
    signal: abortController.signal
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errMsg = errorData?.error?.message || response.statusText;
    throw new Error(`Gemini: ${errMsg}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();

    if (value) {
      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      let lines = buffer.split(/\n+/);
      buffer = lines.pop() || "";

      for (let line of lines) {
        line = line.trim();
        if (!line || !line.startsWith("data: ")) continue;

        try {
          const rawJson = line.replace("data: ", "").trim();
          const json = JSON.parse(rawJson);

          if (json?.candidates?.[0]?.finishReason === "SAFETY") {
            yield "⚠️ [Content blocked by safety filters]";
            return;
          }

          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          const usage = json?.usageMetadata;
          if (text || usage) yield { text, usage };
        } catch (e) {
          console.warn("Parse error:", e);
        }
      }
    }

    if (done) {
      if (buffer.trim().startsWith("data: ")) {
        try {
          const json = JSON.parse(buffer.trim().replace("data: ", ""));
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          const usage = json?.usageMetadata;
          if (text || usage) yield { text, usage };
        } catch (e) { }
      }
      break;
    }
  }
}

/**
 * Main summary flow.
 */
async function runSummarizeFlow(auto = false) {
  try {
    if (!activeApiKey) {
      statusEl.textContent = "⚙️ Please enter your API key in Settings.";
      toggleSettingsPanel(true);
      return;
    }

    statusEl.textContent = auto ? "Reading selection..." : "Processing...";
    outputEl.hidden = false;
    outputEl.textContent = "";

    const sel = await getPageSelection();
    currentSelection = sel.trim();
    selectionRawEl.value = currentSelection;

    if (!currentSelection) {
      statusEl.textContent = "No selection detected.";
      return;
    }

    statusEl.textContent = "Writing...";
    const template = getPromptTemplate(currentLang);
    const prompt = template.replace("__TEXT__", MAX_CHARS > 0 ? currentSelection.slice(0, MAX_CHARS) : currentSelection);

    let fullSummary = "";
    usageEl.hidden = true;

    for await (const { text, usage } of streamGemini(prompt)) {
      if (text) {
        fullSummary += text;
        outputEl.textContent = fullSummary;
      }
      if (usage) {
        usageEl.hidden = false;
        tokensSentEl.textContent = usage.promptTokenCount || 0;
        tokensReceivedEl.textContent = usage.candidatesTokenCount || 0;
      }
    }

    statusEl.textContent = "";
    saveToHistory(fullSummary, currentLang);
  } catch (e) {
    if (e.name === "AbortError") return;
    statusEl.textContent = e?.message || String(e);
  }
}

/**
 * History: Save summary with language metadata.
 */
async function saveToHistory(summary, lang = "fr") {
  if (!summary) return;
  chrome.storage.local.get({ history: [] }, (data) => {
    let history = data.history;
    const newItem = {
      date: new Date().toLocaleString(),
      summary: summary,
      lang: lang.toUpperCase(),
      timestamp: Date.now()
    };
    history.unshift(newItem);
    if (history.length > 10) history = history.slice(0, 10);
    chrome.storage.local.set({ history }, () => {
      displayHistory(history);
    });
  });
}

/**
 * History: Load and display.
 */
function loadHistory() {
  chrome.storage.local.get({ history: [] }, (data) => {
    displayHistory(data.history);
  });
}

function displayHistory(history) {
  historyList.replaceChildren();
  if (!Array.isArray(history) || history.length === 0) {
    const emptyEl = document.createElement("div");
    emptyEl.className = "muted";
    emptyEl.textContent = "No history.";
    historyList.appendChild(emptyEl);
    return;
  }

  history.forEach((item) => {
    const div = document.createElement("div");
    div.className = "history-item";

    const dateRow = document.createElement("div");
    dateRow.className = "history-date-row";

    const dateSpan = document.createElement("span");
    dateSpan.className = "history-date";
    dateSpan.textContent = String(item?.date ?? "");
    dateRow.appendChild(dateSpan);

    if (item?.lang) {
      const langSpan = document.createElement("span");
      langSpan.className = "history-lang";
      langSpan.textContent = String(item.lang);
      dateRow.appendChild(langSpan);
    }

    const previewDiv = document.createElement("div");
    previewDiv.className = "history-preview";
    previewDiv.textContent = String(item?.summary ?? "");

    div.appendChild(dateRow);
    div.appendChild(previewDiv);

    div.onclick = () => {
      outputEl.textContent = String(item?.summary ?? "");
      outputEl.hidden = false;
      historyContainer.hidden = true;
      statusEl.textContent = "Summary loaded from history.";
    };
    historyList.appendChild(div);
  });
}

// Event Listeners for Language Selection
function setLanguage(lang) {
  if (currentLang === lang) return;
  updateLangUI(lang);
  chrome.storage.local.set({ selectedLang: lang }, () => {
    if (currentSelection) {
      runSummarizeFlow(false);
    }
  });
}

if (langFrBtn) langFrBtn.onclick = () => setLanguage("fr");
if (langEnBtn) langEnBtn.onclick = () => setLanguage("en");

// Event Listeners for Settings
settingsBtn.onclick = () => toggleSettingsPanel();

toggleApiKeyVisibilityBtn.onclick = () => {
  if (apiKeyInput.type === "password") {
    apiKeyInput.type = "text";
    toggleApiKeyVisibilityBtn.textContent = "🔒";
  } else {
    apiKeyInput.type = "password";
    toggleApiKeyVisibilityBtn.textContent = "👁️";
  }
};

saveApiKeyBtn.onclick = () => {
  const enteredKey = apiKeyInput.value.trim();
  if (!enteredKey) {
    settingsStatusEl.className = "settings-status error";
    settingsStatusEl.textContent = "Please enter a valid API key.";
    return;
  }

  chrome.storage.local.set({ geminiApiKey: enteredKey }, () => {
    activeApiKey = enteredKey;
    settingsStatusEl.className = "settings-status success";
    settingsStatusEl.textContent = "API key saved successfully!";
    setTimeout(() => {
      settingsStatusEl.textContent = "";
      toggleSettingsPanel(false);
      if (!outputEl.textContent) {
        runSummarizeFlow(true);
      }
    }, 1200);
  });
};

apiKeyInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    saveApiKeyBtn.click();
  }
});

// Event Listeners
$("refreshSel").onclick = () => runSummarizeFlow(true);
$("summarize").onclick = () => runSummarizeFlow(false);
$("copy").onclick = async () => {
  const text = outputEl.textContent;
  if (!text) return;
  await navigator.clipboard.writeText(text);
  const oldText = statusEl.textContent;
  statusEl.textContent = "Copied!";
  setTimeout(() => statusEl.textContent = oldText, 1500);
};

historyBtn.onclick = () => {
  historyContainer.hidden = !historyContainer.hidden;
  if (!historyContainer.hidden) {
    settingsContainer.hidden = true;
    settingsBtn.classList.remove("active");
  }
};