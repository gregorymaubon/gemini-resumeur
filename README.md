# gemini-resumeur
Résumé avec Gemini – Extension Chrome - utilisation personnelle uniquement

Une mini-extension **personnelle** qui :
- lit le **texte sélectionné** dans l’onglet actif,
- demande à **Gemini** (Google AI) un **résumé en un seul paragraphe en français** (base), prompt personnalisable.
- l’affiche dans le **popup**, avec un bouton **Copier**. 

> ⚠️ Cette version met la **clé API en clair côté client** (usage perso uniquement).
> Pour une utilisation publique, utilise un **proxy serveur** et ne stocke pas la clé dans l’extension.

---

## Fonctionnement

- **Manifest V3**, aucun background ni content script permanents.
- Le popup appelle `chrome.scripting.executeScript` pour récupérer la sélection.
- L’appel réseau se fait en REST vers `.../models/<MODEL>:generateContent` avec l’en-tête `x-goog-api-key`.

---

## Arborescence

gemini-resumeur/  
├─ manifest.json  
├─ popup.html  
├─ popup.js  
├─ config.sample.js ← copie/renomme en config.js et remplis ta clé  
└─ README.md  

---

## Installation

1. Télécharge/clone ce dossier.
2. **Copie** `config.sample.js` en `config.js` et **édite** la clé API et, si souhaité, le modèle / prompt.
3. Ouvre Chrome → `chrome://extensions/` → active **Mode développeur**.
4. Clique **Charger l’extension non empaquetée** → choisis le dossier.
5. Sur une page web, **sélectionne** du texte → ouvre le **popup** de l’extension :
   - *Relire la sélection* : recharge la sélection courante.
   - *Résumer* : envoie à Gemini et affiche le paragraphe.
   - *Copier* : copie le résumé.

> Remarque : sur certaines pages (ex. `chrome://`, Web Store, quelques PDFs internes), la sélection ne peut pas être lue.

---

## Configuration

Tout est centralisé dans `config.js` (chargé avant `popup.js`) :

- `API_KEY` : ta clé Gemini **(obligatoire)**.
- `MODEL` : ex. `gemini-2.5-flash`.
- `TEMPERATURE` : 0.3 par défaut (résumés plus contrôlés).
- `PROMPT_TEMPLATE` : le texte du prompt où `__TEXT__` sera remplacé par ta sélection. **=> penser à modifier le prompt pour un résumé adapté**.
- `MAX_CHARS` : 0 (= pas de limite) ou un entier pour tronquer la sélection.

---

## Obtenir une clé API Gemini

1. Va sur **Google AI Studio** (ai.google.dev) et connecte-toi avec un compte Google.
2. Dans la section **API Keys** (ou **Get API Key**), **crée une clé**.
3. Copie la clé et colle-la dans `config.js` → `API_KEY: "..."`.
4. (Optionnel) Vérifie les quotas/limites de ton compte et choisis un **modèle** adapté (ex. `gemini-2.5-flash`).

> Astuce : si tu clones le repo, garde `config.sample.js` sous git et **n’ajoute pas** `config.js`.

---

## Sécurité & confidentialité (usage perso)

- La **clé API** est incluse dans l’extension (donc lisible). Évite toute diffusion.
- Le texte sélectionné est envoyé aux serveurs Google pour génération du résumé.
- Pour une extension **publique** : passe par un **proxy** (Cloudflare Worker, etc.) pour protéger la clé et gérer les CORS.

---

## Dépannage

- **Aucune sélection détectée** : vérifie que tu n’es pas sur une page restreinte ; réessaie sur un site web classique.
- **Erreur Gemini** : clé manquante/incorrecte, quota dépassé, ou modèle indisponible.
- **Rien ne s’affiche** : ouvre la console DevTools du popup (clic droit sur le popup → Inspecter) pour voir les erreurs.

---

## Licence

Usage personnel. Adapte/redistribue à tes risques et périls si tu assumes la clé côté client.
