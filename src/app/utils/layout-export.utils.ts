import { KeyLabel, KeyLabelType, isKeyColor } from '../models/key-label.models';
import { TranslatableError } from './translatable-error';
import {
  LAYOUT_EXPORT_VERSION,
  LayoutExportFile,
} from '../models/layout-export.models';

export function serializeLayout(
  labels: Record<number, KeyLabel>,
): LayoutExportFile {
  return { version: LAYOUT_EXPORT_VERSION, labels };
}

/**
 * Validates and converts an arbitrary parsed JSON value into a position
 * code -> KeyLabel map. Throws a descriptive `Error` if the data doesn't
 * match the expected shape, so callers can show the message to the user.
 */
export function parseLayoutExportFile(data: unknown): Record<number, KeyLabel> {
  if (!data || typeof data !== 'object') {
    throw new TranslatableError(
      'File is not a valid Alhena layout JSON object.',
      'errors.invalidFile',
    );
  }
  const { version, labels } = data as Record<string, unknown>;
  if (version !== LAYOUT_EXPORT_VERSION) {
    throw new TranslatableError(
      `Unsupported layout file version: ${JSON.stringify(version)}.`,
      'errors.unsupportedVersion',
      { version: JSON.stringify(version) },
    );
  }
  if (!labels || typeof labels !== 'object') {
    throw new TranslatableError(
      'File is missing a "labels" object.',
      'errors.missingLabels',
    );
  }
  return parseLabels(labels);
}

/**
 * Validates and converts an arbitrary parsed JSON value (just the
 * position-code-keyed map, no `{version, labels}` envelope) into a
 * `KeyLabel` map. Shared by the JSON import above and by layer storage
 * (`layer-storage.utils.ts`), which persists labels the same way.
 */
export function parseLabels(data: unknown): Record<number, KeyLabel> {
  if (!data || typeof data !== 'object') {
    throw new TranslatableError(
      'Expected a "labels" object.',
      'errors.expectedLabels',
    );
  }
  const result: Record<number, KeyLabel> = {};
  for (const [key, value] of Object.entries(data)) {
    const positionCode = Number(key);
    if (
      !/^\d+$/.test(key) ||
      !Number.isInteger(positionCode) ||
      positionCode < 0 ||
      positionCode > 89
    ) {
      throw new TranslatableError(
        `Invalid position code: "${key}".`,
        'errors.invalidPositionCode',
        { key },
      );
    }
    if (!isKeyLabel(value)) {
      throw new TranslatableError(
        `Invalid label for position code ${key}.`,
        'errors.invalidLabel',
        { key },
      );
    }
    result[positionCode] = value;
  }
  return result;
}

export function isKeyLabel(value: unknown): value is KeyLabel {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const {
    type,
    value: labelValue,
    color,
    dimmed,
  } = value as Record<string, unknown>;
  return (
    (type === KeyLabelType.Text || type === KeyLabelType.Icon) &&
    typeof labelValue === 'string' &&
    (color === undefined || isKeyColor(color)) &&
    (dimmed === undefined || typeof dimmed === 'boolean')
  );
}
