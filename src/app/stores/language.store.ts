import { DOCUMENT } from '@angular/common';
import {
  Injectable,
  InjectionToken,
  effect,
  inject,
  signal,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { HTML_LANG, UiLanguage } from '../models/language.models';
import {
  detectUiLanguage,
  loadLanguage,
  saveLanguage,
} from '../utils/language.utils';

/** The browser's preferred language; a token so tests do not depend on the machine's. */
export const BROWSER_LANGUAGE = new InjectionToken<string | undefined>(
  'BROWSER_LANGUAGE',
  { factory: () => navigator.language },
);

/**
 * The UI language: the saved choice, or else the browser's language. Keeps
 * ngx-translate, `<html lang>`, the page title and the meta description in
 * step with it.
 */
@Injectable({ providedIn: 'root' })
export class LanguageStore {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);
  private readonly browserLanguage = inject(BROWSER_LANGUAGE);

  readonly uiLanguage = signal<UiLanguage>(
    loadLanguage() ?? detectUiLanguage(this.browserLanguage),
  );

  constructor() {
    effect(() => {
      const language = this.uiLanguage();
      saveLanguage(language);
      this.translate.use(language).subscribe(() => {
        this.document.documentElement.lang = HTML_LANG[language];
        this.document.title = this.translate.instant('meta.title');
        this.document
          .querySelector('meta[name="description"]')
          ?.setAttribute('content', this.translate.instant('meta.description'));
      });
    });
  }

  set(language: UiLanguage) {
    this.uiLanguage.set(language);
  }
}
