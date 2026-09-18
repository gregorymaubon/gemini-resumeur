# Changelog - Gemini Summarizer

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

