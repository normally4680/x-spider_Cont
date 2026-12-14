import { REPLACER_MAP } from '../constants/file-name-template';
import { FileNameTemplateData } from '../interfaces/FileNameTemplateData';
import * as R from 'ramda';
import { unicodeFilenamify } from './unicode';

export const MAX_FILE_NAME_LENGTH = 150;
// Windows MAX_PATH 为 260，去掉结尾 NUL 与目录分隔符后可用 259 个 UTF-16 单元
export const MAX_FULL_PATH_LENGTH = 259;

export function truncateFileName(fileName: string, maxLength: number) {
  if (fileName.length <= maxLength) return fileName;
  const dotIndex = fileName.lastIndexOf('.');
  const hasExt = dotIndex > 0 && fileName.length - dotIndex <= 10;
  const ext = hasExt ? fileName.slice(dotIndex) : '';
  const budget = Math.max(maxLength - ext.length - 1, 1);

  let head = fileName.slice(0, hasExt ? dotIndex : fileName.length);
  head = head.slice(0, budget);
  const lastCode = head.charCodeAt(head.length - 1);
  if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
    head = head.slice(0, -1);
  }
  head = head.replace(/[. ]+$/, '');
  return `${head}…${ext}`;
}

export function resolveVariables(
  templateText: string,
  data: FileNameTemplateData,
): string {
  return R.pipe(
    R.toPairs,
    R.reduce((acc, elem: any) => {
      return acc.replace(
        new RegExp(`%${elem[0]}((?:,[a-z]=.+?)+)?%`, 'gi'),
        (_str, paramsString: string) => {
          const params = R.ifElse(
            R.isNotNil,
            R.pipe(
              // @ts-ignore
              R.slice(1, Infinity),
              R.split(','),
              R.map(R.split('=')),
              R.fromPairs,
            ),
            R.always({}),
            // @ts-ignore
          )(paramsString);
          const s = unicodeFilenamify(String(elem[1].replacer(data, params)));
          return s;
        },
      );
    }, templateText),
  )(REPLACER_MAP);
}
