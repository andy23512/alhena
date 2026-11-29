export enum UiLanguage {
  EN = 'en',
  ZH_TW = 'zh-TW',
  JP = 'jp',
}

/** `name` is shown in the language's own script, so it can be found from any language. */
export const SUPPORTED_LANGUAGES: { id: UiLanguage; name: string }[] = [
  { id: UiLanguage.EN, name: 'English' },
  { id: UiLanguage.ZH_TW, name: '繁體中文' },
  { id: UiLanguage.JP, name: '日本語' },
];

/** The `<html lang>` value for each UI language (the UI code `jp` is not a BCP 47 tag). */
export const HTML_LANG: Record<UiLanguage, string> = {
  [UiLanguage.EN]: 'en',
  [UiLanguage.ZH_TW]: 'zh-TW',
  [UiLanguage.JP]: 'ja',
};
