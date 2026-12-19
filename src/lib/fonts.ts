export const fontOptions = [
  { value: 'NotoSansArabic', label: 'Noto Sans Arabic', family: '"Noto Sans Arabic", sans-serif', weight: 400, style: 'normal' },
  { value: 'Helvetica', label: 'Helvetica', family: 'Arial, sans-serif', weight: 400, style: 'normal' },
  { value: 'HelveticaBold', label: 'Helvetica Bold', family: 'Arial, sans-serif', weight: 700, style: 'normal' },
  { value: 'HelveticaOblique', label: 'Helvetica Italic', family: 'Arial, sans-serif', weight: 400, style: 'italic' },
  { value: 'HelveticaBoldOblique', label: 'Helvetica Bold Italic', family: 'Arial, sans-serif', weight: 700, style: 'italic' },
  { value: 'TimesRoman', label: 'Times Roman', family: '"Times New Roman", serif', weight: 400, style: 'normal' },
  { value: 'TimesRomanBold', label: 'Times Roman Bold', family: '"Times New Roman", serif', weight: 700, style: 'normal' },
  { value: 'TimesRomanItalic', label: 'Times Roman Italic', family: '"Times New Roman", serif', weight: 400, style: 'italic' },
  { value: 'TimesRomanBoldItalic', label: 'Times Roman Bold Italic', family: '"Times New Roman", serif', weight: 700, style: 'italic' },
  { value: 'Courier', label: 'Courier', family: '"Courier New", monospace', weight: 400, style: 'normal' },
  { value: 'CourierBold', label: 'Courier Bold', family: '"Courier New", monospace', weight: 700, style: 'normal' },
  { value: 'CourierOblique', label: 'Courier Italic', family: '"Courier New", monospace', weight: 400, style: 'italic' },
  { value: 'CourierBoldOblique', label: 'Courier Bold Italic', family: '"Courier New", monospace', weight: 700, style: 'italic' },
] as const;

export type FontName = (typeof fontOptions)[number]['value'];
export const fontNames = fontOptions.map(font => font.value) as [FontName, ...FontName[]];
