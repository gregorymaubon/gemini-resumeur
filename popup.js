/**
 * popup.js
 * --------
 * Logique d'interface :
 *  - lit la sélection de l’onglet actif via chrome.scripting.executeScript
 *  - construit un prompt à partir du template (config.js)
 *  - appelle l’API REST Gemini :generateContent avec la clé en clair (usage perso)
 *  - affiche le résumé en 1 paragraphe
 *  - bouton "Copier" -> presse-papiers
 *
 * ⚠️ Pages spéciales (chrome://, Web Store, PDF interne, etc.) n’autorisent
 *    pas toujours l’injection de script ; un message l’indiquera.
 */

// Raccourcis DOM
const $ = (id) => document.getElementById(id);
const statusEl = $("status");
const outputEl = $("output");
const selectionRawEl = $("selectionRaw");

// Lecture de la config globale injectée par config.js
const CFG = (window && window.GEMINI_CONFIG) || {};
const API_KEY = CFG.API_KEY;
const MODEL = CFG.MODEL || "gemini-2.5-flash";
const TEMPERATURE = typeof CFG.TEMPERATURE === "number" ? CFG.TEMPERATURE : 0.3;
const PROMPT_TEMPLATE = CFG.PROMPT_TEMPLATE || "__TEXT__";
const MAX_CHARS = Number(CFG.MAX_CHARS || 0);

// Sanity check minimal : clé présente
if (!API_KEY || API_KEY.includes("VOTRE_CLE_API_GEMINI_ICI")) {
  // Message visible si la clé n’a pas été renseignée
  document.addEventListener("DOMContentLoaded", () => {
    statusEl.textContent = "⛔ Ajoute ta clé API dans config.js puis recharge l’extension.";
  });
}

/**
 * Récupère la sélection texte dans l’onglet actif.
 * - Utilise window.getSelection() côté page.
 * - Fallback : sélection d’un <textarea>/<input>.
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
    // Ex. pages restreintes
    return "";
  }
}

/**
 * Construit le prompt final en remplaçant __TEXT__ dans le template.
 * Si MAX_CHARS > 0, tronque la sélection avant insertion.
 */
function buildPromptFromTemplate(rawText) {
  const text = (rawText || "").toString();
  const sliced = MAX_CHARS > 0 ? text.slice(0, MAX_CHARS) : text;
  return PROMPT_TEMPLATE.replace("__TEXT__", sliced);
}

/**
 * Appelle l’API Gemini en REST (v1beta) pour obtenir le résumé.
 * - Envoie 1 message "text" (prompt) avec temperature faible.
 * - Récupère le premier candidat et renvoie son contenu texte.
 */
async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: TEMPERATURE }
  };

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": API_KEY
    },
    body: JSON.stringify(body)
  });

  // Tentative de parsing JSON quelle que soit la réponse
  const data = await resp.json().catch(() => ({}));

  if (!resp.ok) {
    // Erreur typée (quota, clé invalide, etc.)
    const msg = data?.error?.message || JSON.stringify(data) || `HTTP ${resp.status}`;
    throw new Error(`Gemini: ${msg}`);
  }

  // Récupération du texte du premier candidat
  const summary = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return summary.trim();
}

/**
 * Chaîne complète : lit la sélection, construit le prompt, appelle Gemini,
 * affiche le résumé dans le popup.
 */
async function runSummarizeFlow(auto = false) {
  try {
    statusEl.textContent = auto ? "Lecture de la sélection…" : "Traitement…";
    outputEl.hidden = true;
    outputEl.textContent = "";

    const sel = await getPageSelection();
    selectionRawEl.value = sel; // debug caché
    if (!sel || sel.trim().length === 0) {
      statusEl.textContent = "Aucune sélection détectée. Sélectionne du texte dans la page, puis clique « Résumer ».";
      return;
    }

    statusEl.textContent = "Appel à Gemini…";
    const prompt = buildPromptFromTemplate(sel.trim());
    const summary = await callGemini(prompt);

    outputEl.textContent = summary || "(Résumé vide)";
    outputEl.hidden = false;
    statusEl.textContent = "";
  } catch (e) {
    statusEl.textContent = e?.message || String(e);
  }
}

/** Bouton : relire la sélection courante sans appeler l’API */
$("refreshSel").addEventListener("click", () => runSummarizeFlow(true));

/** Bouton : exécuter un résumé immédiatement */
$("summarize").addEventListener("click", () => runSummarizeFlow(false));

/** Bouton : copie du résultat vers le presse-papiers */
$("copy").addEventListener("click", async () => {
  try {
    const txt = outputEl.hidden ? "" : outputEl.textContent;
    if (!txt) {
      statusEl.textContent = "Rien à copier.";
      return;
    }
    await navigator.clipboard.writeText(txt);
    statusEl.textContent = "Résumé copié ✅";
    setTimeout(() => (statusEl.textContent = ""), 1500);
  } catch {
    statusEl.textContent = "Impossible de copier.";
  }
});

/** Au chargement du popup : tentative automatique avec la sélection active */
document.addEventListener("DOMContentLoaded", () => runSummarizeFlow(true));