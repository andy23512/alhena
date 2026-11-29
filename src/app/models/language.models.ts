export enum UiLanguage {
  EN = 'en',
  ZH_TW = 'zh-TW',
  JA = 'ja',
}

/** `name` is shown in the language's own script, so it can be found from any language. */
export const SUPPORTED_LANGUAGES: { id: UiLanguage; name: string }[] = [
  { id: UiLanguage.EN, name: 'English' },
  { id: UiLanguage.ZH_TW, name: '繁體中文' },
  { id: UiLanguage.JA, name: '日本語' },
];
