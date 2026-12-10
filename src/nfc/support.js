export const isNfcSupported = () => 'NDEFReader' in window;

// makeReadOnly() shipped after the original Web NFC launch (Chrome 100 on Android).
export const isMakeReadOnlySupported = () =>
  isNfcSupported() && 'makeReadOnly' in window.NDEFReader.prototype;

// Turns a Web NFC DOMException into a message a person can act on.
export const nfcErrorMessage = (error) => {
  switch (error?.name) {
    case 'NotAllowedError':
      return 'NFC permission was denied. Allow NFC for this site and try again.';
    case 'NotSupportedError':
      return 'NFC is not available on this device, or it is turned off.';
    case 'NotReadableError':
      return 'Could not use the NFC adapter. Make sure NFC is on.';
    case 'NetworkError':
      return 'The tag moved away too soon. Hold it still and try again.';
    case 'AbortError':
      return 'Cancelled.';
    default:
      return error?.message || String(error);
  }
};
