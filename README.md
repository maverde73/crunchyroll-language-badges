# Crunchyroll Language Badges

<div align="center">

![Version](https://img.shields.io/badge/version-2.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Manifest](https://img.shields.io/badge/manifest-v3-orange.svg)

**Estensione browser per visualizzare badge multilingua sugli anime di Crunchyroll**
*Browser extension to display multilingual badges on Crunchyroll anime*

[Italiano](#-italiano) | [English](#-english)

</div>

---

## 🇮🇹 Italiano

### 📖 Descrizione

**Crunchyroll Language Badges** è un'estensione per browser Chromium (Chrome, Edge, Brave, ecc.) che aggiunge badge visivi alle card degli anime su Crunchyroll, mostrando immediatamente la disponibilità del doppiaggio nelle lingue che hai configurato.

### ✨ Caratteristiche

- 🎯 **Configurazione Multilingua**: Seleziona fino a 3 lingue tra 9 disponibili
- 🌐 **Interfaccia Internazionalizzata**: L'interfaccia si adatta automaticamente alla prima lingua selezionata
- 🎨 **Design Moderno**: Badge con effetto glassmorphism e animazioni fluide
- ⚡ **Prestazioni Ottimizzate**: Intercettazione API efficiente e rendering veloce
- 🔄 **Aggiornamento Dinamico**: I badge appaiono automaticamente durante la navigazione
- 📱 **Responsive**: Adattamento automatico per dispositivi mobili e desktop

### 🌍 Lingue Supportate

L'estensione supporta badge per queste lingue audio:

| Lingua | Codice | Badge |
|--------|--------|-------|
| Italiano | it-IT | 🇮🇹 ITA |
| Inglese | en-US | 🇺🇸 ENG |
| Spagnolo (Spagna) | es-ES | 🇪🇸 ESP |
| Spagnolo (LATAM) | es-419 | 🌎 LAT |
| Tedesco | de-DE | 🇩🇪 DEU |
| Francese | fr-FR | 🇫🇷 FRA |
| Portoghese (BR) | pt-BR | 🇧🇷 POR |
| Giapponese | ja-JP | 🇯🇵 JAP |
| Russo | ru-RU | 🇷🇺 RUS |

### 📥 Installazione

#### Da Sorgente (Modalità Sviluppatore)

1. **Scarica o clona questa repository:**
   ```bash
   git clone https://github.com/maverde73/crunchyroll-language-badges.git
   ```

2. **Apri il browser Chromium** (Chrome, Edge, Brave, ecc.)

3. **Vai alla pagina delle estensioni:**
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
   - Brave: `brave://extensions/`

4. **Abilita la "Modalità sviluppatore"** (toggle in alto a destra)

5. **Clicca su "Carica estensione non pacchettizzata"**

6. **Seleziona la cartella** dove hai scaricato l'estensione

7. **L'estensione è ora installata!** 🎉

### 🚀 Utilizzo

1. **Apri le Impostazioni:**
   - Clicca con il tasto destro sull'icona dell'estensione → **Opzioni**
   - Oppure vai su `chrome://extensions/` → Trova l'estensione → **Dettagli** → **Opzioni estensione**

2. **Seleziona le Lingue:**
   - Scegli fino a **3 lingue** tra le 9 disponibili
   - L'interfaccia cambierà automaticamente nella lingua della prima selezione
   - Visualizza l'anteprima dei badge selezionati

3. **Salva le Impostazioni:**
   - Clicca su **"Salva Impostazioni"**
   - Ricarica le pagine di Crunchyroll aperte

4. **Naviga su Crunchyroll:**
   - I badge appariranno automaticamente sulle card degli anime
   - Più badge si sovrappongono verticalmente se un anime ha più doppiaggi configurati

### 🛠️ Sviluppo

#### Struttura del Progetto

```
crunchyroll-ita-badge/
├── _locales/              # Traduzioni i18n (9 lingue)
│   ├── en/messages.json
│   ├── it/messages.json
│   └── ...
├── icons/                 # Icone estensione
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── manifest.json          # Configurazione estensione
├── content.js             # Script principale
├── injected.js            # Interceptor API (page context)
├── options.html           # Pagina opzioni
├── options.js             # Logica opzioni
├── options.css            # Stili opzioni
├── style.css              # Stili badge
└── README.md              # Questo file
```

#### Tecnologie Utilizzate

- **Manifest V3**: Ultima versione delle estensioni Chrome
- **Chrome Storage API**: Persistenza configurazione
- **Chrome i18n API**: Internazionalizzazione
- **MutationObserver**: Rilevamento contenuti dinamici
- **Custom Events**: Comunicazione tra script contexts

#### Testing

Per testare modifiche all'estensione:

1. Apri `chrome://extensions/`
2. Trova **Crunchyroll Language Badges**
3. Clicca sul pulsante **Ricarica** (icona circolare)
4. Ricarica le pagine Crunchyroll aperte (F5)

### 📝 Licenza

MIT License - Vedi file [LICENSE](LICENSE) per dettagli.

### 🤝 Contributi

I contributi sono benvenuti! Sentiti libero di aprire issue o pull request.

### 📧 Contatti

Per domande, bug o suggerimenti, apri una [Issue](https://github.com/maverde73/crunchyroll-language-badges/issues).

---

## 🇬🇧 English

### 📖 Description

**Crunchyroll Language Badges** is a Chromium browser extension (Chrome, Edge, Brave, etc.) that adds visual badges to anime cards on Crunchyroll, instantly showing the availability of dubbing in your configured languages.

### ✨ Features

- 🎯 **Multilingual Configuration**: Select up to 3 languages from 9 available options
- 🌐 **Internationalized Interface**: The UI automatically adapts to your first selected language
- 🎨 **Modern Design**: Badges with glassmorphism effect and smooth animations
- ⚡ **Optimized Performance**: Efficient API interception and fast rendering
- 🔄 **Dynamic Updates**: Badges appear automatically while browsing
- 📱 **Responsive**: Automatic adaptation for mobile and desktop devices

### 🌍 Supported Languages

The extension supports badges for these audio languages:

| Language | Code | Badge |
|----------|------|-------|
| Italian | it-IT | 🇮🇹 ITA |
| English | en-US | 🇺🇸 ENG |
| Spanish (Spain) | es-ES | 🇪🇸 ESP |
| Spanish (LATAM) | es-419 | 🌎 LAT |
| German | de-DE | 🇩🇪 DEU |
| French | fr-FR | 🇫🇷 FRA |
| Portuguese (BR) | pt-BR | 🇧🇷 POR |
| Japanese | ja-JP | 🇯🇵 JAP |
| Russian | ru-RU | 🇷🇺 RUS |

### 📥 Installation

#### From Source (Developer Mode)

1. **Download or clone this repository:**
   ```bash
   git clone https://github.com/maverde73/crunchyroll-language-badges.git
   ```

2. **Open your Chromium browser** (Chrome, Edge, Brave, etc.)

3. **Navigate to the extensions page:**
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
   - Brave: `brave://extensions/`

4. **Enable "Developer mode"** (toggle in the top-right corner)

5. **Click "Load unpacked"**

6. **Select the folder** where you downloaded the extension

7. **The extension is now installed!** 🎉

### 🚀 Usage

1. **Open Settings:**
   - Right-click the extension icon → **Options**
   - Or go to `chrome://extensions/` → Find the extension → **Details** → **Extension options**

2. **Select Languages:**
   - Choose up to **3 languages** from the 9 available
   - The interface will automatically switch to the language of your first selection
   - Preview the selected badges

3. **Save Settings:**
   - Click **"Save Settings"**
   - Reload any open Crunchyroll pages

4. **Browse Crunchyroll:**
   - Badges will automatically appear on anime cards
   - Multiple badges stack vertically if an anime has multiple configured dubs

### 🛠️ Development

#### Project Structure

```
crunchyroll-ita-badge/
├── _locales/              # i18n translations (9 languages)
│   ├── en/messages.json
│   ├── it/messages.json
│   └── ...
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── manifest.json          # Extension configuration
├── content.js             # Main script
├── injected.js            # API interceptor (page context)
├── options.html           # Options page
├── options.js             # Options logic
├── options.css            # Options styles
├── style.css              # Badge styles
└── README.md              # This file
```

#### Technologies Used

- **Manifest V3**: Latest version of Chrome extensions
- **Chrome Storage API**: Configuration persistence
- **Chrome i18n API**: Internationalization
- **MutationObserver**: Dynamic content detection
- **Custom Events**: Communication between script contexts

#### Testing

To test changes to the extension:

1. Open `chrome://extensions/`
2. Find **Crunchyroll Language Badges**
3. Click the **Reload** button (circular icon)
4. Reload open Crunchyroll pages (F5)

### 📝 License

MIT License - See [LICENSE](LICENSE) file for details.

### 🤝 Contributing

Contributions are welcome! Feel free to open issues or pull requests.

### 📧 Contact

For questions, bugs, or suggestions, open an [Issue](https://github.com/maverde73/crunchyroll-language-badges/issues).

---

<div align="center">

**Made with ❤️ for anime fans worldwide**

</div>
