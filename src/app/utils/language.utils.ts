import { SUPPORTED_LANGUAGES, UiLanguage } from '../models/language.models';

// localStorage is shared by every project on andy23512.github.io, so the key is prefixed.
export const LANGUAGE_KEY = 'alhena-languageSetting';

function isUiLanguage(value: unknown): value is UiLanguage {
  return SUPPORTED_LANGUAGES.some(({ id }) => id === value);
}

/** Maps browser languages such as "ja-JP" or "zh-Hant-TW" to a supported language. */
export function detectUiLanguage(browserLang: string | undefined): UiLanguage {
  if (isUiLanguage(browserLang)) {
    return browserLang;
  }
  const lower = browserLang?.toLowerCase() ?? '';
  const primary = lower.split(/[-_]/)[0];
  if (primary === 'ja') {
    // Browsers also report Japanese as "ja-JP".
    return UiLanguage.JA;
  }
  if (primary === 'zh') {
    // Simplified Chinese is not offered, so it falls back to English.
    return /^zh[-_](cn|sg|hans)/.test(lower) ? UiLanguage.EN : UiLanguage.ZH_TW;
  }
  return UiLanguage.EN;
}

/** The saved language, or `null` when nothing valid is saved. */
export function loadLanguage(): UiLanguage | null {
  try {
    const raw = localStorage.getItem(LANGUAGE_KEY);
    const saved = raw ? (JSON.parse(raw) as { uiLanguage?: unknown }) : null;
    // Japanese used to be saved as "jp".
    const language = saved?.uiLanguage === 'jp' ? 'ja' : saved?.uiLanguage;
    return isUiLanguage(language) ? language : null;
  } catch {
    return null;
  }
}

export function saveLanguage(language: UiLanguage) {
  try {
    localStorage.setItem(
      LANGUAGE_KEY,
      JSON.stringify({ uiLanguage: language }),
    );
  } catch {
    // Storage can be unavailable; the language still applies to this tab.
  }
}
