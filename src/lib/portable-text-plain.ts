import type { PostBodyBlock } from '../content/schema';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export const portableTextToPlainText = (blocks: PostBodyBlock[]): string =>
  blocks
    .map(block => {
      if (!isRecord(block)) return '';
      if (block._type === 'image') return '';
      if (block._type === 'codeBlock') {
        return typeof block.code === 'string' ? block.code : '';
      }
      if (block._type === 'block' && Array.isArray(block.children)) {
        return block.children
          .map(child =>
            isRecord(child) && typeof child.text === 'string' ? child.text : ''
          )
          .join('');
      }
      return '';
    })
    .filter(text => text.length > 0)
    .join('\n');
