/**
 * FICHIER DE CONFIGURATION (client / optionnel)
 * ---------------------------------
 * Ce fichier définit les paramètres par défaut de l'extension.
 * La clé API est désormais saisie directement dans l'interface (icône ⚙️)
 * et stockée localement dans le navigateur (chrome.storage.local).
 */

window.GEMINI_CONFIG = {
  /**
   * Modèle Gemini utilisé.
   * `gemini-2.5-flash` est rapide et économique.
   */
  MODEL: "gemini-3.5-flash-lite",

  /**
   * Température de génération (0.0 à ~1.0).
   * 0.3 = plus concis/contrôlé, adapté au résumé.
   */
  TEMPERATURE: 0.3,

  /**
   * Langue par défaut ('fr' ou 'en').
   */
  DEFAULT_LANGUAGE: "fr",

  /**
   * Modèles de prompt par langue :
   * - Remplacer __TEXT__ par le texte sélectionné.
   */
  PROMPT_TEMPLATE_FR: [
    "<role>",
    "Tu es maintenant un journaliste avec plus de 20 ans d'expérience.",
    "Tu es particulièrement reconnu dans le monde de la technologie, de l'informatique et du numérique.",
    "Tu as un vrai souci de l'exactitude des faits et à la clarté de l'information.",
    "</role>",
    "<tache>",
    "Tu vas prendre le temps de lire le texte présent dans la partie [texte] et m'en faire un résumé.",
    "</tache>",
    "<instruction>",
    "Il est important que tu suives précisément la liste des instructions suivantes :",
    "1. Rédige un résumé simple en français, destiné à un lecteur non spécialiste.",
    "2. La longueur du résumé doit être de un paragraphe et d'un maximum de 150 mots.",
    "</instruction>",
    "<contrainte>",
    "Ne pas inventer d'informations ni extrapoler. Rester absolument fidèle aux informations présentes dans le [texte] initial.",
    "Ne pas utiliser de tirets cadratin ou demi-cadratin à l'intérieur du texte.",
    "Éviter les tournures marketing, les phrases d'accroche artificielles, et les adjectifs subjectifs ou non informatifs.",
    "Ne jamais poser de questions rhétoriques.",
    "Ne pas employer de mots ou expressions emphatiques tels que 'plonger dans', 'changer la donne', etc.",
    "Adopter un style sobre, précis, factuel.",
    "</contrainte>",
    "<texte>",
    "__TEXT__",
    "</texte>"
  ].join("\n"),

  PROMPT_TEMPLATE_EN: [
    "<role>",
    "You are now a journalist with over 20 years of experience.",
    "You are particularly recognized in the world of technology, IT, and digital tech.",
    "You pay careful attention to factual accuracy and clarity of information.",
    "</role>",
    "<task>",
    "Take the time to read the text in the [texte] section and provide a summary of it.",
    "</task>",
    "<instruction>",
    "It is important that you strictly follow the list of instructions below:",
    "1. Write a simple summary in English, intended for a non-specialist reader.",
    "2. The length of the summary must be one paragraph and a maximum of 150 words.",
    "</instruction>",
    "<constraint>",
    "Do not invent information or extrapolate. Remain strictly faithful to the information present in the initial [texte].",
    "Do not use em-dashes or en-dashes inside the text.",
    "Avoid marketing jargon, artificial hook sentences, and subjective or uninformative adjectives.",
    "Never ask rhetorical questions.",
    "Do not use emphatic words or expressions such as 'deep dive into', 'game changer', etc.",
    "Adopt a restrained, precise, and factual style.",
    "</constraint>",
    "<texte>",
    "__TEXT__",
    "</texte>"
  ].join("\n"),

  /**
   * Limitation volontaire des caractères envoyés (0 = pas de limite).
   * Laisse 0 si tu veux envoyer la sélection complète.
   */
  MAX_CHARS: 0
};