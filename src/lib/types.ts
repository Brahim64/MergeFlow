import type { FontName } from './fonts';

export type FieldPlacement = {
  column: string;
  x: number;
  y: number;
  size: number;
  width: number;
  height: number;
  font: FontName;
};

export type DataRow = Record<string, string>;
