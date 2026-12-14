/**
 * From: https://github.com/lautis/unicode-substring/blob/master/index.js
 */

// eslint-disable-next-line no-control-regex
const filenameReservedRegex = () => /[<>:"/\\|?*\u0000-\u001F]/;
const windowsReservedNameRegex = () => /^(con|prn|aux|nul|com\d|lpt\d)$/i;

// 零宽/变体选择符等不可见字符，保留 U+200D（避免拆散 emoji 组合）
const invisibleCharRegex =
  // 变体选择符本身就是组合字符，这里就是要命中它们，故豁免该规则
  // eslint-disable-next-line no-misleading-character-class
  /[\u00AD\u180E\u200B\u200C\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFE00-\uFE0F\uFEFF\u{E0100}-\u{E01EF}]/gu;

export const stripInvisible = (s: string) => s.replace(invisibleCharRegex, '');

export function unicodeCharAt(string: string, index: number) {
  const first = string.charCodeAt(index);
  let second: number;
  if (first >= 0xd800 && first <= 0xdbff && string.length > index + 1) {
    second = string.charCodeAt(index + 1);
    if (second >= 0xdc00 && second <= 0xdfff) {
      return string.substring(index, index + 2);
    }
  }
  return string[index];
}

function slice(string: string, start: number, end: number) {
  let accumulator = '';
  let character;
  let stringIndex = 0;
  let unicodeIndex = 0;
  const length = string.length;

  while (stringIndex < length) {
    character = unicodeCharAt(string, stringIndex);
    if (unicodeIndex >= start && unicodeIndex < end) {
      accumulator += character;
    }
    stringIndex += character.length;
    unicodeIndex += 1;
  }
  return accumulator;
}

export function unicodeSubstring(string: string, start: number, end: number) {
  if (end === start) {
    return '';
  } else if (end > start) {
    return slice(string, start, end);
  } else {
    return slice(string, end, start);
  }
}

export function unicodeSplit(str: string) {
  const arr: string[] = [];
  let index = 0;

  while (index < str.length) {
    const char = unicodeCharAt(str, index);
    arr.push(char);
    index += char.length;
  }
  return arr;
}

export function unicodeFilenamify(str: string) {
  const cleaned = stripInvisible(str)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '');
  if (windowsReservedNameRegex().test(cleaned)) {
    return cleaned + '!';
  }
  return unicodeSplit(cleaned)
    .map((char) => {
      if (filenameReservedRegex().test(char)) {
        return '!';
      }
      return char;
    })
    .join('');
}
