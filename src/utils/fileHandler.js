export const defaultDocument = {
  meta: {
    version: 1,
    format: 'manjaword'
  },
  content: '',
  theme: 'light',
  lineSpacing: '1.5',
  margins: 'normal'
};

export const parseOpenedFile = (raw, filePath) => {
  if (filePath.endsWith('.txt')) {
    return { ...defaultDocument, content: raw };
  }

  const parsed = JSON.parse(raw);
  if (!parsed?.meta?.format || parsed.meta.format !== 'manjaword') {
    throw new Error('Invalid ManjaWord document format');
  }

  return {
    ...defaultDocument,
    ...parsed
  };
};

export const serializeDocument = (doc) =>
  JSON.stringify({
    meta: { version: 1, format: 'manjaword' },
    content: doc.content,
    theme: doc.theme,
    lineSpacing: doc.lineSpacing,
    margins: doc.margins,
    updatedAt: new Date().toISOString()
  }, null, 2);
