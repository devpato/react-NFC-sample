import React, { useEffect, useRef } from 'react';
import Writer from '../components/Writer/Writer';
import { isMakeReadOnlySupported, isNfcSupported, nfcErrorMessage } from '../nfc/support';

const Write = () => {
  const controllerRef = useRef(null);

  // Cancel a pending write if the user leaves the Write screen.
  useEffect(() => () => controllerRef.current?.abort(), []);

  // Returns { ok, text } so the form can show the outcome.
  const onWrite = async (message, { lock = false } = {}) => {
    if (!isNfcSupported()) {
      return { ok: false, text: 'Web NFC is not supported here. Use Chrome on Android over HTTPS.' };
    }

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;

    try {
      const ndef = new window.NDEFReader();
      // An active scan keeps Android from handling the tag itself while we write.
      // It shares the signal, so it stops as soon as we are done below.
      await ndef.scan({ signal });
      await ndef.write({ records: [{ recordType: 'text', data: message }] }, { signal });

      if (lock) {
        // New since the original launch: permanently locks the tag. Cannot be undone.
        await ndef.makeReadOnly({ signal });
        return { ok: true, text: 'Saved and locked. This tag is now read-only.' };
      }
      return { ok: true, text: 'Value saved!' };
    } catch (error) {
      return { ok: false, text: nfcErrorMessage(error) };
    } finally {
      controller.abort();
    }
  };

  return <Writer writeFn={onWrite} canLock={isMakeReadOnlySupported()} />;
};

export default Write;
