// =============================================================================
// OPTIONS PAGE LOGIC - WITH I18N SUPPORT
// =============================================================================

const STORAGE_KEY = 'selectedLanguages';
const DEFAULT_LANGUAGES = ['it-IT'];
const MAX_LANGUAGES = 3;

// Mapping from badge locale to _locales directory name
const LOCALE_MAP = {
  'it-IT': 'it',
  'en-US': 'en',
  'es-ES': 'es',
  'es-419': 'es_419',
  'de-DE': 'de',
  'fr-FR': 'fr',
  'pt-BR': 'pt_BR',
  'ja-JP': 'ja',
  'ru-RU': 'ru'
};

// Current UI language (will be set dynamically)
let currentUILocale = 'en';

// Mapping locale → badge info
const LANGUAGE_CONFIG = {
  'it-IT': { label: 'ITA', flag: '🇮🇹', color: 'rgba(0, 128, 0, 0.9)', name: 'Italiano' },
  'en-US': { label: 'ENG', flag: '🇺🇸', color: 'rgba(0, 84, 166, 0.9)', name: 'English' },
  'es-ES': { label: 'ESP', flag: '🇪🇸', color: 'rgba(198, 0, 0, 0.9)', name: 'Español (ES)' },
  'es-419': { label: 'LAT', flag: '🌎', color: 'rgba(255, 136, 0, 0.9)', name: 'Español (LATAM)' },
  'de-DE': { label: 'DEU', flag: '🇩🇪', color: 'rgba(0, 0, 0, 0.85)', name: 'Deutsch' },
  'fr-FR': { label: 'FRA', flag: '🇫🇷', color: 'rgba(0, 85, 164, 0.9)', name: 'Français' },
  'pt-BR': { label: 'POR', flag: '🇧🇷', color: 'rgba(0, 155, 58, 0.9)', name: 'Português (BR)' },
  'ja-JP': { label: 'JAP', flag: '🇯🇵', color: 'rgba(188, 0, 45, 0.9)', name: '日本語' },
  'ru-RU': { label: 'RUS', flag: '🇷🇺', color: 'rgba(0, 57, 166, 0.9)', name: 'Русский' }
};

// DOM Elements
const checkboxes = document.querySelectorAll('input[name="language"]');
const saveButton = document.getElementById('saveButton');
const resetButton = document.getElementById('resetButton');
const statusMessage = document.getElementById('statusMessage');
const validationMessage = document.getElementById('validationMessage');
const badgePreview = document.getElementById('badgePreview');

// =============================================================================
// I18N FUNCTIONS
// =============================================================================

/**
 * Load translations for a specific locale from _locales directory
 */
async function loadTranslations(locale) {
  try {
    const url = chrome.runtime.getURL(`_locales/${locale}/messages.json`);
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Failed to load translations for ${locale}:`, error);
    // Fallback to English
    if (locale !== 'en') {
      return loadTranslations('en');
    }
    return {};
  }
}

/**
 * Apply translations to all elements with data-i18n attribute
 */
function applyTranslations(messages) {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    if (messages[key] && messages[key].message) {
      element.textContent = messages[key].message;
    }
  });

  // Update document title
  const titleElement = document.querySelector('title[data-i18n]');
  if (titleElement && messages.optionsTitle) {
    document.title = messages.optionsTitle.message;
  }
}

/**
 * Change UI language based on the first selected badge language
 */
async function changeUILanguage(badgeLocale) {
  const uiLocale = LOCALE_MAP[badgeLocale] || 'en';

  if (uiLocale === currentUILocale) {
    return; // Already in this language
  }

  currentUILocale = uiLocale;

  // Load and apply translations
  const messages = await loadTranslations(uiLocale);
  applyTranslations(messages);

  // Update HTML lang attribute
  document.documentElement.lang = uiLocale.replace('_', '-');

  console.log(`UI language changed to: ${uiLocale}`);
}

/**
 * Get message text with placeholder support
 */
function getMessage(key, substitutions = []) {
  // Try to get from loaded messages (for dynamic language)
  // Fallback to English default text for now
  const defaultMessages = {
    errorSelectAtLeastOne: 'Select at least one language',
    errorMaxLanguages: `You can select up to ${substitutions[0] || MAX_LANGUAGES} languages`,
    successSaved: '✅ Settings saved! Reload Crunchyroll pages to see the changes.',
    errorLoadingPreferences: 'Error loading preferences',
    errorSavingPreferences: 'Error saving preferences',
    successReset: 'Settings reset. Click "Save" to apply.',
    previewNoSelection: 'Select at least one language to see the preview'
  };

  return defaultMessages[key] || key;
}

// =============================================================================
// INIT
// =============================================================================

document.addEventListener('DOMContentLoaded', async () => {
  // Load initial translations (English by default, will change based on selection)
  const initialMessages = await loadTranslations('en');
  applyTranslations(initialMessages);

  loadSavedPreferences();
  attachEventListeners();
});

// =============================================================================
// LOAD & SAVE
// =============================================================================

async function loadSavedPreferences() {
  try {
    const result = await chrome.storage.sync.get(STORAGE_KEY);
    const selectedLanguages = result[STORAGE_KEY] || DEFAULT_LANGUAGES;

    // Check the appropriate checkboxes
    checkboxes.forEach(checkbox => {
      checkbox.checked = selectedLanguages.includes(checkbox.value);
    });

    // Change UI language to match first selected language
    if (selectedLanguages.length > 0) {
      await changeUILanguage(selectedLanguages[0]);
    }

    updatePreview();
  } catch (error) {
    console.error('Error loading preferences:', error);
    const messages = await loadTranslations(currentUILocale);
    showStatus(messages.errorLoadingPreferences?.message || 'Error loading preferences', 'error');
  }
}

async function savePreferences() {
  const selected = getSelectedLanguages();
  const messages = await loadTranslations(currentUILocale);

  if (selected.length === 0) {
    showStatus(messages.errorSelectAtLeastOne?.message || 'Select at least one language', 'error');
    return;
  }

  if (selected.length > MAX_LANGUAGES) {
    const msg = messages.errorMaxLanguages?.message || `You can select up to ${MAX_LANGUAGES} languages`;
    showStatus(msg.replace('$MAX$', MAX_LANGUAGES), 'error');
    return;
  }

  try {
    await chrome.storage.sync.set({ [STORAGE_KEY]: selected });
    showStatus(messages.successSaved?.message || '✅ Settings saved!', 'success');

    // Send message to all tabs to reload language config
    chrome.tabs.query({url: '*://*.crunchyroll.com/*'}, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, { type: 'LANGUAGES_UPDATED', languages: selected })
          .catch(() => {
            // Ignore errors for tabs where content script isn't loaded
          });
      });
    });
  } catch (error) {
    console.error('Error saving preferences:', error);
    showStatus(messages.errorSavingPreferences?.message || 'Error saving preferences', 'error');
  }
}

async function resetToDefault() {
  // Uncheck all
  checkboxes.forEach(checkbox => {
    checkbox.checked = DEFAULT_LANGUAGES.includes(checkbox.value);
  });

  // Change UI language back to default (first default language)
  if (DEFAULT_LANGUAGES.length > 0) {
    await changeUILanguage(DEFAULT_LANGUAGES[0]);
  }

  updatePreview();

  const messages = await loadTranslations(currentUILocale);
  showStatus(messages.successReset?.message || 'Settings reset. Click "Save" to apply.', 'success');
}

// =============================================================================
// VALIDATION & UI
// =============================================================================

function getSelectedLanguages() {
  const selected = [];
  checkboxes.forEach(checkbox => {
    if (checkbox.checked) {
      selected.push(checkbox.value);
    }
  });
  return selected;
}

function validateSelection() {
  const selected = getSelectedLanguages();

  if (selected.length > MAX_LANGUAGES) {
    validationMessage.style.display = 'block';
    saveButton.disabled = true;
    return false;
  } else {
    validationMessage.style.display = 'none';
    saveButton.disabled = false;
    return true;
  }
}

async function updatePreview() {
  const selected = getSelectedLanguages();

  if (selected.length === 0) {
    const messages = await loadTranslations(currentUILocale);
    badgePreview.innerHTML = `<p class="no-selection" data-i18n="previewNoSelection">${messages.previewNoSelection?.message || 'Select at least one language'}</p>`;
    return;
  }

  badgePreview.innerHTML = '';

  selected.forEach(locale => {
    const config = LANGUAGE_CONFIG[locale];
    if (config) {
      const badge = document.createElement('div');
      badge.className = 'preview-badge';
      badge.style.background = config.color;
      badge.innerHTML = `
        <span style="font-size: 16px;">${config.flag}</span>
        <span>${config.label}</span>
      `;
      badgePreview.appendChild(badge);
    }
  });
}

function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
  statusMessage.style.display = 'flex';

  setTimeout(() => {
    statusMessage.style.display = 'none';
  }, 5000);
}

// =============================================================================
// EVENT LISTENERS
// =============================================================================

function attachEventListeners() {
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', async () => {
      validateSelection();
      updatePreview();

      // Change UI language to match first selected language
      const selected = getSelectedLanguages();
      if (selected.length > 0) {
        await changeUILanguage(selected[0]);
      }
    });
  });

  saveButton.addEventListener('click', savePreferences);
  resetButton.addEventListener('click', resetToDefault);
}

// =============================================================================
// EXPORT CONFIG FOR USE IN CONTENT SCRIPT
// =============================================================================

window.LANGUAGE_CONFIG = LANGUAGE_CONFIG;
