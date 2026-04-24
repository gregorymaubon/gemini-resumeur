# Changelog - Gemini Summarizer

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

