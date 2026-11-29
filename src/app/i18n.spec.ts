import { KEY_COLOR_NAMES } from './models/key-label.models';
import { TRANSLATIONS } from './testing/translate-testing';
import { TranslatableError } from './utils/translatable-error';
import {
  parseLabels,
  parseLayoutExportFile,
} from './utils/layout-export.utils';

const LANGUAGES = Object.keys(TRANSLATIONS) as (keyof typeof TRANSLATIONS)[];

/** Dotted path -> text of every leaf. */
function leaves(object: object, prefix = ''): Record<string, string> {
  return Object.entries(object).reduce<Record<string, string>>(
    (all, [key, value]) =>
      typeof value === 'object'
        ? { ...all, ...leaves(value, `${prefix}${key}.`) }
        : { ...all, [`${prefix}${key}`]: value as string },
    {},
  );
}

const placeholders = (text: string) =>
  (text.match(/\{\{\w+\}\}/g) ?? []).sort();

describe('translation files', () => {
  const texts = Object.fromEntries(
    LANGUAGES.map((language) => [language, leaves(TRANSLATIONS[language])]),
  );

  it('have the same keys in every language', () => {
    const english = Object.keys(texts['en']).sort();
    for (const language of LANGUAGES) {
      expect(Object.keys(texts[language]).sort()).toEqual(english);
    }
  });

  it('use the same placeholders as English in every text', () => {
    for (const language of LANGUAGES) {
      for (const [key, text] of Object.entries(texts[language])) {
        expect(placeholders(text))
          .withContext(`${language}: ${key}`)
          .toEqual(placeholders(texts['en'][key]));
      }
    }
  });

  it('have no empty text', () => {
    for (const language of LANGUAGES) {
      for (const [key, text] of Object.entries(texts[language])) {
        expect(text.trim()).withContext(`${language}: ${key}`).not.toBe('');
      }
    }
  });

  it('name every key color', () => {
    for (const language of LANGUAGES) {
      for (const name of KEY_COLOR_NAMES) {
        expect(texts[language][`colors.${name}`]).toBeTruthy();
      }
    }
  });

  it('keep Simplified Chinese out of zh-TW', () => {
    expect(JSON.stringify(TRANSLATIONS['zh-TW'])).not.toMatch(
      /[这个们为说让还从与关变数据录选击删]/,
    );
  });
});

describe('errors that reach the user', () => {
  const failure = (run: () => unknown) => {
    try {
      run();
    } catch (error) {
      return error as TranslatableError;
    }
    throw new Error('did not throw');
  };

  it('carry a translation key and the values to put into it', () => {
    const error = failure(() =>
      parseLayoutExportFile({ version: 2, labels: {} }),
    );
    expect(error).toBeInstanceOf(TranslatableError);
    expect(error.key).toBe('errors.unsupportedVersion');
    expect(error.params).toEqual({ version: '2' });
    expect(failure(() => parseLabels({ '90': {} })).params).toEqual({
      key: '90',
    });
  });

  it('only use keys that every language has', () => {
    const errors = [
      failure(() => parseLayoutExportFile(null)),
      failure(() => parseLayoutExportFile({ version: 1 })),
      failure(() => parseLabels(null)),
      failure(() => parseLabels({ '90': {} })),
      failure(() => parseLabels({ '1': 'x' })),
    ];
    for (const language of LANGUAGES) {
      for (const error of errors) {
        const text = leaves(TRANSLATIONS[language])[error.key];
        expect(text).withContext(`${language}: ${error.key}`).toBeTruthy();
      }
    }
  });
});
