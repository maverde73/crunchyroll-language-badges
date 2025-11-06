# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome/Chromium browser extension (Manifest V3) that adds visual badges to anime series on Crunchyroll for multiple audio languages (configurable by user).

**Extension Name:** Crunchyroll Language Badges
**Version:** 2.0
**Description:** Aggiunge badge agli anime con doppiaggio nelle lingue configurate
**Target Website:** www.crunchyroll.com

**Key Features:**
- ✅ Configurable multi-language support (up to 3 languages)
- ✅ 9 supported languages: Italian, English, Spanish (ES/LATAM), German, French, Portuguese (BR), Japanese, Russian
- ✅ Color-coded badges per language
- ✅ Multiple badges displayed when series has multiple configured languages
- ✅ User-friendly options page for configuration

## Configuration

### User Settings
Users can configure which languages to track via the options page:
1. Right-click extension icon → Options (or go to `chrome://extensions/`)
2. Select up to 3 languages from 9 available
3. Click Save
4. Reload Crunchyroll pages to see changes

**Settings stored in:** `chrome.storage.sync` under key `'selectedLanguages'`
**Default:** `['it-IT']` (Italian only)

### Supported Languages
| Locale | Label | Flag | Color |
|--------|-------|------|-------|
| it-IT | ITA | 🇮🇹 | Green |
| en-US | ENG | 🇺🇸 | Blue |
| es-ES | ESP | 🇪🇸 | Red |
| es-419 | LAT | 🌎 | Orange |
| de-DE | DEU | 🇩🇪 | Black |
| fr-FR | FRA | 🇫🇷 | Blue |
| pt-BR | POR | 🇧🇷 | Green |
| ja-JP | JAP | 🇯🇵 | Red |
| ru-RU | RUS | 🇷🇺 | Blue |

## Architecture

The extension uses a five-layer architecture:

### 1. API Interceptor (Injected Script)
**Location:** `injected.js`

Uses an **injected script** that runs in the page context (not extension context) to intercept both `window.fetch` and `XMLHttpRequest` before Crunchyroll modifies them. Monitors multiple endpoints:

**Primary method (XHR):**
- `/content/v1/browse` - Browse page content (most common)
- `/content/v2/discover/browse` - Discover/browse pages
- `/content/v2/discover/search` - Search results
- `/content/v1/search` - Search functionality

**Secondary (rarely used):**
- `/content/v2/cms/series` - Series metadata
- `/content/v2/cms/seasons` - Season information

**Key implementation detail:** Crunchyroll primarily uses XMLHttpRequest (not fetch) for content API calls, so both methods must be intercepted. The interceptor sends data to the content script via `CustomEvent` named `'crunchyroll-api-response'`.

### 2. Data Processing Layer
**Location:** `content.js` lines 92-120

Processes API responses with the correct data structure:
```javascript
{
  "total": 436,
  "data": [
    {
      "id": "GP5HJ84P7",  // Series ID
      "series_metadata": {
        "audio_locales": ["es-419", "en-US", "it-IT", "ja-JP", ...],
        "is_dubbed": true,
        "episode_count": 17,
        ...
      },
      ...
    }
  ]
}
```

The processor:
- Iterates through `data[]` array (NOT `items[]`)
- Extracts `item.id` for each series
- Checks if `item.series_metadata.audio_locales` includes any configured language
- Collects matching IDs per language for storage

### 3. Storage Layer
**Location:** `content.js` lines 85-130

Uses Chrome's `chrome.storage.local` API to persist series IDs per language:
- **Storage keys:** `'dubbedIDs_it-IT'`, `'dubbedIDs_en-US'`, etc. (one per language)
- **Config key:** `'selectedLanguages'` in `chrome.storage.sync` (user preferences)
- **Data format:** Array of series ID strings per language
- **Deduplication:** Uses Set to merge new IDs with existing ones
- **Functions:**
  - `saveIDsToStorage(locale, newIDs)` - Adds new IDs for a specific language
  - `getAllStoredIDs()` - Retrieves IDs for all configured languages
  - `loadSelectedLanguages()` - Loads user's language preferences

**Storage structure example:**
```javascript
chrome.storage.local = {
  'dubbedIDs_it-IT': ['GP5HJ84P7', 'G63K98PZ6', ...],
  'dubbedIDs_en-US': ['GRMG8ZQZR', 'GY8VM8MWY', ...],
  'dubbedIDs_es-ES': ['G4PH0WXVJ', ...]
}
chrome.storage.sync = {
  'selectedLanguages': ['it-IT', 'en-US']
}

### 4. DOM Manipulation Layer
**Location:** `content.js` lines 142-208

Uses `MutationObserver` to detect dynamically loaded content (lines 219-226).

**Badge Injection Process:**
1. Scans for `<a>` elements with `href*="/series/"` pattern
2. Extracts series ID from URL using regex: `/series/([A-Z0-9]+)/`
   - Example: `/it/series/GP5HJ84P7/gachiakuta` → `GP5HJ84P7`
3. Matches extracted ID against stored IDs for all configured languages
4. Creates badge elements (multiple if series has multiple configured languages):
   ```html
   <div class="lang-badges-container">
     <div class="lang-badge" data-locale="it-IT" style="background: rgba(0, 128, 0, 0.9); top: 8px;">
       <span class="lang-badge__flag">🇮🇹</span>
       <span class="lang-badge__text">ITA</span>
     </div>
     <div class="lang-badge" data-locale="en-US" style="background: rgba(0, 84, 166, 0.9); top: 36px;">
       <span class="lang-badge__flag">🇺🇸</span>
       <span class="lang-badge__text">ENG</span>
     </div>
   </div>
   ```
5. Intelligently finds appropriate container (figure, image div, or link itself)
6. Ensures container has `position: relative` for absolute positioning
7. Appends badges container with all applicable language badges
8. **Duplicate Prevention:** Only targets poster wrapper links and checks parent container

### 5. Styling System
**Location:** `style.css`

Modern glassmorphism design with:
- Semi-transparent background with backdrop blur (color varies by language)
- White border and subtle shadows for depth
- Language flag emoji + label text (e.g., 🇮🇹 ITA, 🇺🇸 ENG)
- Vertical stacking when multiple badges present (28px spacing)
- Smooth animations (fade-in on load, scale on hover)
- Responsive adjustments for mobile devices
- Accessibility support (respects `prefers-reduced-motion`)

## File Structure

- **manifest.json**: Extension configuration (v2.0)
  - Manifest V3
  - Permissions: `storage`, `tabs`, host permissions for `*://*.crunchyroll.com/*`
  - Content scripts injected on all Crunchyroll pages
  - Options page configured

- **content.js**: Main extension logic (~310 lines)
  - Multi-language support with configurable preferences
  - Well-structured with clear section separators
  - Comprehensive error handling
  - Console logging for debugging with `[Badge]` prefix

- **injected.js**: Page-context script (~112 lines)
  - Intercepts both fetch and XMLHttpRequest
  - Sends data to content script via CustomEvent
  - Must be in page context to intercept before Crunchyroll modifies APIs

- **options.html**: Configuration UI
  - Modern, user-friendly interface
  - Language selection with visual previews
  - Maximum 3 languages selectable

- **options.js**: Options page logic
  - Loads/saves preferences to chrome.storage.sync
  - Validates user selections (max 3 languages)
  - Sends messages to active tabs on preference update

- **options.css**: Options page styling
  - Responsive design
  - Gradient background
  - Color-coded badge previews

- **style.css**: Badge visual styling
  - Multi-language badge support with distinct colors
  - Modern glassmorphism design
  - Mobile-responsive
  - Accessibility support (respects `prefers-reduced-motion`)

## Development Workflow

### Loading the Extension
1. Open Chrome/Chromium browser
2. Navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select this directory: `/home/mverde/src/crunchyroll-ita-badge`

### Testing Changes
After modifying any file:
1. Go to `chrome://extensions/`
2. Find "Crunchyroll Language Badges" extension
3. Click the refresh icon (circular arrow)
4. Reload any open Crunchyroll tabs to apply changes

**Automated Testing:**
Run Playwright test script:
```bash
node test-extension.js
```
This will:
- Launch browser with extension loaded
- Navigate to Crunchyroll
- Scroll to load content
- Count badges in DOM
- Take screenshot
- Report results

### Configuring Languages
1. Right-click extension icon → "Options"
2. Or go to `chrome://extensions/` → Find extension → "Details" → "Extension options"
3. Select languages (max 3)
4. Click "Save"
5. Reload Crunchyroll tabs

### Debugging

**Console Logs:**
- `[Badge] Content script caricato` - Extension loaded
- `[Badge] Lingue configurate: [...]` - Languages loaded from config
- `[Badge] Salvati N ID per [locale]. Totale: M` - IDs saved to storage
- Check for errors with `[Badge]` prefix

**Inspecting Storage:**
1. Open DevTools on a Crunchyroll page (F12)
2. Go to Application tab → Storage → Local Storage → chrome-extension://...
3. Or run in console:
   ```javascript
   // Check configured languages
   chrome.storage.sync.get('selectedLanguages', console.log)

   // Check IDs for a specific language
   chrome.storage.local.get('dubbedIDs_it-IT', console.log)

   // Check all stored data
   chrome.storage.local.get(null, console.log)
   ```

**Verifying Badge Injection:**
1. Inspect a card element with DevTools
2. Look for `<div class="lang-badges-container">` with `<div class="lang-badge" data-locale="...">` children
3. Check computed styles for positioning and colors
4. Verify `data-locale` attribute matches configured language
5. Check multiple badges if series has multiple configured languages

## Key Technical Details

### API Response Structure
The actual Crunchyroll API returns:
```json
{
  "total": 436,
  "data": [
    {
      "id": "GP5HJ84P7",
      "external_id": "SRZ.283991",
      "series_metadata": {
        "audio_locales": ["es-419", "es-ES", "en-US", "de-DE", "it-IT", "pt-BR", "ja-JP"],
        "subtitle_locales": [...],
        "episode_count": 17,
        "season_count": 1,
        "is_dubbed": true,
        "is_subbed": true
      },
      "images": {...},
      "rating": {...}
    }
  ]
}
```

**Critical:** Use `data[]` array, NOT `items[]`. Access `series_metadata.audio_locales`, not `audio_locales` directly.

### URL Pattern Matching
Series IDs are extracted using regex pattern:
```regex
/\/series\/([A-Z0-9]+)/i
```

Examples:
- `/it/series/GP5HJ84P7/gachiakuta` → `GP5HJ84P7`
- `/en/series/GY243NN0R/one-piece` → `GY243NN0R`
- `/series/ABCD1234E/test` → `ABCD1234E`

### MutationObserver Configuration
The observer monitors `document.body` with:
```javascript
{
  childList: true,  // Detects added/removed nodes
  subtree: true     // Monitors all descendants
}
```

Only processes `mutation.addedNodes` to avoid redundant scans when nodes are removed.

### Duplicate Prevention
- **Storage:** `Set` used to deduplicate IDs before saving (per language)
- **Badge Injection:** Multiple strategies:
  - Tracks processed series IDs during each scan (`processedSeriesInThisScan` Set)
  - Only targets specific poster wrapper classes
  - Checks parent container for existing `.lang-badge` before adding
- **Attribute Markers:** `data-locale` attribute identifies language of each badge

## Common Modifications

### Adding/Removing Monitored Endpoints
Edit `targetEndpoints` arrays in `injected.js` (appears twice - once for fetch, once for XHR):
```javascript
const targetEndpoints = [
  '/content/v1/browse',
  '/content/v2/discover/browse',
  '/content/v2/discover/search',
  '/content/v2/cms/series',
  '/content/v2/cms/seasons',
  '/content/v1/search',
  '/your/new/endpoint'  // Add here
];
```

### Changing Configured Languages
Users configure languages via the options page (no code changes needed):
1. Open extension options
2. Select/deselect languages (max 3)
3. Click Save
4. Extension automatically tracks selected languages

**For developers:** Language selection is stored in `chrome.storage.sync` under `'selectedLanguages'` key as an array.

### Changing Badge Appearance
Edit `.lang-badge` class in `style.css`:
- **Position:** Base position (top: 8px, left: 8px) - individual badges positioned dynamically
- **Colors:** Set per-language in `LANGUAGE_CONFIG` in `content.js`
- **Size:** padding (5px 8px), font-size (11px), gap (4px)
- **Icons:** Set per-language in `LANGUAGE_CONFIG.flag` property
- **Spacing:** Multiple badges stacked with 28px vertical spacing

### Adjusting Badge Container Selection
Modify container selection logic in `content.js` lines 193-196:
```javascript
const container = element.querySelector('figure') ||
                 element.querySelector('div[class*="image"]') ||
                 element.querySelector('.your-custom-selector') ||
                 element;
```

### Adding New Languages
To add a new language to the extension:

1. **Update `LANGUAGE_CONFIG`** in both `content.js` and `options.js`:
   ```javascript
   'pt-PT': { label: 'POR', flag: '🇵🇹', color: 'rgba(0, 155, 58, 0.9)', name: 'Português (PT)' }
   ```

2. **Add to `options.html`**:
   ```html
   <label class="language-option">
     <input type="checkbox" name="language" value="pt-PT" data-label="POR" data-flag="🇵🇹">
     <span class="language-label">
       <span class="flag">🇵🇹</span>
       <span class="language-name">Português (PT)</span>
       <span class="badge-preview badge-preview--ptpt">POR</span>
     </span>
   </label>
   ```

3. **Add badge preview style** in `options.css`:
   ```css
   .badge-preview--ptpt { background: rgba(0, 155, 58, 0.9); }
   ```

4. No changes needed to `injected.js` - it automatically processes all configured languages

### Clearing Stored Data
Run in DevTools console on Crunchyroll:
```javascript
// Clear all language data
chrome.storage.local.clear()

// Or clear specific language
chrome.storage.local.remove('dubbedIDs_it-IT')

// Reset language preferences
chrome.storage.sync.remove('selectedLanguages')
```

## Troubleshooting

**Badges not appearing:**
1. Check if extension is loaded and active
2. Check configured languages: `chrome.storage.sync.get('selectedLanguages', console.log)`
3. Verify storage contains IDs for configured languages:
   ```javascript
   chrome.storage.local.get(['dubbedIDs_it-IT', 'dubbedIDs_en-US'], console.log)
   ```
4. Check console for `[Badge]` logs
5. Ensure you've browsed/searched content on Crunchyroll (to populate storage)
6. Verify at least one language is selected in options

**Wrong badges appearing:**
1. Clear storage and reload
2. Check if URL regex is extracting correct IDs
3. Verify API response structure hasn't changed

**Performance issues:**
1. The MutationObserver is efficient but monitors entire `<body>`
2. Consider throttling badge injection if needed
3. Check for excessive API calls in Network tab
