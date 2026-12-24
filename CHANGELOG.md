# Changelog - Gemini Resumeur

## [1.4.3] - 2026-12-24

### Fixed
- **Manifest V3 Compliance (Chrome Web Store "Blue Argon" fix)**: Removed all `innerHTML` usage in `popup.js` (`displayHistory`) and replaced it with safe DOM node creation (`document.createElement`, `replaceChildren`, and `textContent`) so remote API responses stored in history are strictly rendered as plain text without HTML injection risk.

### Changed
- **Version Update**: Incremented extension version to `1.4.3` across `manifest.json`, `popup.html`, and `popup.js`.

## [1.4.1] - 2026-12-03

### Changed
- **Full English UI**: Translated all remaining French UI labels, tooltips, status messages, settings panel text, and footer attribution into English (`popup.html`, `popup.js`, `manifest.json`).
- **Official Naming Consistency**: Standardized the official application name as **Gemini Resumeur** across `manifest.json`, `popup.html`, `CHANGELOG.md`, `README.md`, and promotional assets.
- **Version Update**: Incremented extension version to `1.4.1`.

## [1.4] - 2026-11-27

### Added
- **Settings Panel (API Key Management)**: Added a settings icon button (`⚙️`) in the header allowing users to easily configure their Google Gemini API key directly from the popup UI.
- **Local Browser Storage for API Key**: The API key is now securely saved locally in the browser using `chrome.storage.local` and automatically used for all subsequent requests.
- **Show/Hide API Key Toggle**: An eye icon button (`👁️` / `🔒`) to toggle visibility when typing or verifying the API key.
- **Onboarding Flow**: The settings panel automatically opens with an informative message if no API key is detected upon extension launch.

### Changed
- **Chrome Web Store Readiness**: Users no longer need to manually edit code files or copy `config.sample.js` to enter their credentials, making the extension ready for distribution on the Google Chrome Web Store.
- **UI Update**: Version incremented to 1.4 in header, manifest, and documentation.

## [1.3] - 2026-09-18

### Added
- **Multilingual Support (FR / EN)**: Added language selection toggle buttons (`🇫🇷 FR` / `🇬🇧 EN`) directly in the header.
- **Language Prompts**: Integrated dedicated French (`PROMPT_TEMPLATE_FR`) and English (`PROMPT_TEMPLATE_EN`) prompts based on an expert journalist persona.
- **Language Persistence**: Automatic saving and retrieval of user language preference via `chrome.storage.local`.
- **History Metadata**: Added language badge indicators (`FR` / `EN`) to history entries.

### Changed
- **UI Update**: Displayed version 1.3 in the header with a modern segmented pill control.
- **Config**: Added `DEFAULT_LANGUAGE`, `PROMPT_TEMPLATE_FR`, and `PROMPT_TEMPLATE_EN` to `config.js` and `config.sample.js`.

## [1.2] - 2026-04-24

### Added
- **Token Tracking**: Added a display for tokens sent and received in the summary view.
- **UI Update**: Displayed version 1.2 in the header.

## [1.1] - 2026-04-23

### Added
- **Result Streaming**: Summary display now happens in real-time (word by word) thanks to the `streamGenerateContent` API.
- **Local History**: Storage of the last 10 summaries via `chrome.storage.local`.
- **New UI Interface**: Modernized design with a premium aesthetic, better typography, and icons for actions.

### Changed
- **Permissions**: Added `storage` permission in `manifest.json`.
- **popup.js Refactor**: Switched to an architecture based on asynchronous generators for streaming.
- **CSS Optimization**: Use of CSS variables for a more consistent and modern theme.

## [1.0] - Previous
- Initial version with simple summarization via Gemini (non-streaming REST method).