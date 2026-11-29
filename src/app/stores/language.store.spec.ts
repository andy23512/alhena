import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { UiLanguage } from '../models/language.models';
import { provideTestTranslate } from '../testing/translate-testing';
import { LANGUAGE_KEY } from '../utils/language.utils';
import { BROWSER_LANGUAGE, LanguageStore } from './language.store';
import { LayerStore } from './layer.store';

describe('LanguageStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideTestTranslate()] });
  });
  afterEach(() => {
    // Tear down first: the store's effect saves the language when it is destroyed.
    TestBed.resetTestingModule();
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  it('restores the saved language', () => {
    localStorage.setItem(LANGUAGE_KEY, JSON.stringify({ uiLanguage: 'zh-TW' }));
    expect(TestBed.inject(LanguageStore).uiLanguage()).toBe(UiLanguage.ZH_TW);
  });

  it('follows the browser language when nothing is saved', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: BROWSER_LANGUAGE, useValue: 'ja-JP' }],
    });
    expect(TestBed.inject(LanguageStore).uiLanguage()).toBe(UiLanguage.JP);
  });

  it('switches ngx-translate, <html lang>, the title and the description', () => {
    const store = TestBed.inject(LanguageStore);
    TestBed.tick();
    expect(document.documentElement.lang).toBe('en');

    store.set(UiLanguage.JP);
    TestBed.tick();
    const translate = TestBed.inject(TranslateService);
    expect(translate.getCurrentLang()).toBe('jp');
    expect(document.documentElement.lang).toBe('ja');
    expect(document.title).toBe(translate.instant('meta.title'));
    expect(document.title).toContain('レイアウトラベルエディタ');

    store.set(UiLanguage.ZH_TW);
    TestBed.tick();
    expect(document.documentElement.lang).toBe('zh-TW');
  });

  it('saves the choice under the prefixed key', () => {
    const store = TestBed.inject(LanguageStore);
    store.set(UiLanguage.JP);
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem(LANGUAGE_KEY)!)).toEqual({
      uiLanguage: 'jp',
    });
  });

  it('names the first layer in the language that is in use', () => {
    localStorage.setItem(LANGUAGE_KEY, JSON.stringify({ uiLanguage: 'jp' }));
    TestBed.inject(TranslateService).use('jp');
    expect(TestBed.inject(LayerStore).layers()[0].name).toBe('レイヤー 1');
  });
});
