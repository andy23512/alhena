import { makeEnvironmentProviders } from '@angular/core';
import { TranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import en from '../../../public/i18n/en.json';
import ja from '../../../public/i18n/ja.json';
import zhTW from '../../../public/i18n/zh-TW.json';
import { BROWSER_LANGUAGE } from '../stores/language.store';

export const TRANSLATIONS = { en, 'zh-TW': zhTW, ja } as const;

/**
 * The real texts of `public/i18n`, available at once (no HTTP), English first.
 * The browser language is fixed to English; provide `BROWSER_LANGUAGE` after
 * this to test another one.
 */
export function provideTestTranslate() {
  return makeEnvironmentProviders([
    { provide: BROWSER_LANGUAGE, useValue: 'en-US' },
    provideTranslateService({
      lang: 'en',
      fallbackLang: 'en',
      loader: {
        provide: TranslateLoader,
        useValue: {
          getTranslation: (language: keyof typeof TRANSLATIONS) =>
            of(TRANSLATIONS[language]),
        },
      },
    }),
  ]);
}
