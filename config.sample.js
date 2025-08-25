/**
 * FICHIER DE CONFIGURATION (client)
 * ---------------------------------
 * ⚠️ Usage perso uniquement : la clé API est lisible côté client.
 * Place ce fichier à la racine du dossier de l’extension.
 * Dans popup.html, ce fichier est chargé AVANT popup.js.
 *
 * Astuce : garde "config.sample.js" sous contrôle de version et
 *          n’ajoute "config.js" que en local (gitignore).
 */

window.GEMINI_CONFIG = {
  /**
   * Clé API Gemini (Google AI Studio).
   * ➜ README.md > "Obtenir une clé API Gemini"
   */
  API_KEY: "VOTRE_CLE_API_GEMINI_ICI",

  /**
   * Modèle Gemini utilisé.
   * `gemini-2.5-flash` est rapide et économique.
   * Tu peux figer une révision si besoin (ex. "gemini-2.5-flash-001").
   */
  MODEL: "gemini-2.5-flash",

  /**
   * Température de génération (0.0 à ~1.0).
   * 0.3 = plus concis/contrôlé, adapté au résumé.
   */
  TEMPERATURE: 0.3,

  /**
   * Modèle de prompt :
   * - Remplacer __TEXT__ par le texte sélectionné.
   * - Garder consignes : 1 seul paragraphe en FR, 3–5 phrases, pas de puces/titres.
   */
  PROMPT_TEMPLATE: [
    "Tu es un assistant concis.",
    "Consigne : Résume le texte ci-dessous en UN SEUL paragraphe en français (3 à 5 phrases),",
    "clair, fidèle et synthétique, sans puces, sans titres, sans ajout d’informations externes.",
    "",
    "Texte :",
    "__TEXT__"
  ].join("\n"),

  /**
   * Limitation volontaire des caractères envoyés (0 = pas de limite).
   * Laisse 0 si tu veux envoyer la sélection complète.
   */
  MAX_CHARS: 0
};