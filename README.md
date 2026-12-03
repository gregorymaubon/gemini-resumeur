# Gemini Resumeur (Chrome Extension)

A modern, intuitive Chrome extension ready for the **Chrome Web Store** that:
- reads the **selected text** in the active tab,
- lets you enter and store your **Gemini API key directly in the extension** (saved locally in your browser),
- lets you choose the **summary language** (🇫🇷 **French** or 🇬🇧 **English**) via toggle buttons in the header,
- requests a single-paragraph summary from **Gemini** (Google AI) written in the style of an experienced journalist, with real-time streaming,
- displays the result in the **popup**, along with a **Copy** button, token usage tracking, and a history of the last 10 summaries.

---

## ✨ Key Features

- ⚙️ **Self-Contained API Key Management**: Configure your Google Gemini API key directly from the interface via the settings icon. The key is stored locally on your machine using `chrome.storage.local`.
- ⚡ **Real-Time Streaming**: Progressive display of the summary powered by the Gemini `streamGenerateContent` API.
- 🌐 **Bilingual Support (FR / EN)**: Switch the prompt and summary language in one click.
- 📜 **Local History**: Quick access to the last 10 summaries with timestamps and language badges.
- 📊 **Token Tracking**: Displays the number of tokens sent and received.
- 🔒 **Privacy-First**: Your requests and API key never pass through any third-party intermediary server; they are sent directly to Google's official APIs.

---

## 🛠️ Installation & Getting Started

### Installing from Source (Developer Mode)
1. Download or clone this folder.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `gemini-resumeur` folder.

### Configuring the API Key
1. Click the extension icon in your browser toolbar.
2. Click the **⚙️ (Settings)** icon in the top-right corner of the popup (the panel opens automatically on first launch if no key is configured).
3. Enter your Google Gemini API key obtained from [Google AI Studio](https://aistudio.google.com/).
4. Click **Save**. Your key is saved locally in your browser's storage and reused for every request.

---

## 🚀 Usage

1. On any web page, **select** the text you want to summarize.
2. Click the extension icon to open the popup:
   - **Language toggle**: Choose 🇫🇷 FR or 🇬🇧 EN.
   - **🔄 (Refresh)**: Reloads the currently selected text if you changed your selection.
   - **Summarize**: Starts generating the summary in streaming mode.
   - **Copy**: Copies the generated summary to your clipboard.
   - **⌛ (History)**: Shows or hides the list of the last 10 saved summaries.
   - **⚙️ (Settings)**: Edit or update your API key at any time.

> **Note:** On certain restricted browser pages (e.g., `chrome://`, Chrome Web Store), Chrome blocks access to text selections for security reasons.

---

## 🔑 Getting a Gemini API Key

1. Go to **Google AI Studio**: [aistudio.google.com](https://aistudio.google.com/).
2. Sign in with your Google account.
3. Click **Get API key**, then **Create API key**.
4. Copy the generated key and paste it into the **Settings (⚙️)** panel of the extension popup.

---

## 📁 Project Structure

```text
gemini-resumeur/
├── manifest.json        # Chrome Extension Manifest V3
├── popup.html           # Popup user interface (with ⚙️ settings panel)
├── popup.js             # Application logic, Gemini streaming & local storage management
├── config.sample.js     # Default configuration template (model, prompts, temperature)
├── CHANGELOG.md         # Version changelog
├── README.md            # Complete documentation
└── resumeur*.png        # Extension icons
```

---

## 📄 License & Credits

- Developed by **Grégory Maubon**.
