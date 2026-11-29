import { UiLanguage } from '../models/language.models';
import {
  LANGUAGE_KEY,
  detectUiLanguage,
  loadLanguage,
  saveLanguage,
} from './language.utils';

describe('language utils', () => {
  beforeEach(() => localStorage.clear());
  afterAll(() => localStorage.clear());

  describe('detectUiLanguage', () => {
    it('maps browser languages to the UI languages', () => {
      expect(detectUiLanguage('ja')).toBe(UiLanguage.JA);
      expect(detectUiLanguage('ja-JP')).toBe(UiLanguage.JA);
      expect(detectUiLanguage('zh-TW')).toBe(UiLanguage.ZH_TW);
      expect(detectUiLanguage('zh-Hant-HK')).toBe(UiLanguage.ZH_TW);
      expect(detectUiLanguage('en-US')).toBe(UiLanguage.EN);
      expect(detectUiLanguage('fr')).toBe(UiLanguage.EN);
      expect(detectUiLanguage(undefined)).toBe(UiLanguage.EN);
    });

    it('does not offer Simplified Chinese, so it falls back to English', () => {
      expect(detectUiLanguage('zh-CN')).toBe(UiLanguage.EN);
      expect(detectUiLanguage('zh-Hans')).toBe(UiLanguage.EN);
    });
  });

  describe('saved language', () => {
    it('is stored under a key prefixed for this project', () => {
      expect(LANGUAGE_KEY).toBe('alhena-languageSetting');
      saveLanguage(UiLanguage.JA);
      expect(JSON.parse(localStorage.getItem(LANGUAGE_KEY)!)).toEqual({
        uiLanguage: 'ja',
      });
      expect(loadLanguage()).toBe(UiLanguage.JA);
    });

    it('reads Japanese saved as "jp" (the old code) as "ja"', () => {
      localStorage.setItem(LANGUAGE_KEY, JSON.stringify({ uiLanguage: 'jp' }));

      expect(loadLanguage()).toBe(UiLanguage.JA);
    });

    it('is null when nothing, or something unusable, is saved', () => {
      expect(loadLanguage()).toBeNull();
      localStorage.setItem(LANGUAGE_KEY, 'not json');
      expect(loadLanguage()).toBeNull();
      localStorage.setItem(LANGUAGE_KEY, JSON.stringify({ uiLanguage: 'fr' }));
      expect(loadLanguage()).toBeNull();
      localStorage.setItem(LANGUAGE_KEY, 'null');
      expect(loadLanguage()).toBeNull();
    });
  });
});
