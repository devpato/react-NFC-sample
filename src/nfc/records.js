// Turns an NDEF record into something a person can read.
// Covers every record type the Web NFC API can hand back.
export const describeRecord = (record) => {
  const decode = (encoding = 'utf-8') =>
    record.data ? new TextDecoder(encoding).decode(record.data) : '';

  switch (record.recordType) {
    case 'text':
      return { type: 'Text', value: decode(record.encoding), lang: record.lang };
    case 'url':
    case 'absolute-url':
      return { type: 'URL', value: decode(), isLink: true };
    case 'mime':
      if (record.mediaType === 'application/json') {
        try {
          return { type: 'JSON', value: JSON.stringify(JSON.parse(decode()), null, 2) };
        } catch {
          return { type: 'JSON (invalid)', value: decode() };
        }
      }
      if (record.mediaType?.startsWith('text/')) {
        return { type: record.mediaType, value: decode() };
      }
      return { type: record.mediaType, value: `${record.data?.byteLength ?? 0} bytes` };
    case 'smart-poster': {
      // A smart poster holds its own records (a URL, a title, an action...).
      const inner = (record.toRecords?.() ?? []).map(describeRecord);
      return { type: 'Smart poster', value: inner.map((r) => r.value).join(' · ') };
    }
    case 'empty':
      return { type: 'Empty', value: '' };
    default:
      // External types ("example.com:thing") and "unknown".
      return { type: record.recordType, value: `${record.data?.byteLength ?? 0} bytes` };
  }
};
