import React, { useContext, useEffect, useState } from 'react';
import Scanner from '../components/Scanner/Scanner';
import { ActionsContext } from '../contexts/context';
import { describeRecord } from '../nfc/records';
import { isNfcSupported, nfcErrorMessage } from '../nfc/support';

const Scan = () => {
  const [records, setRecords] = useState([]);
  const [serialNumber, setSerialNumber] = useState('');
  const [error, setError] = useState('');
  const { actions, setActions } = useContext(ActionsContext);

  useEffect(() => {
    if (!isNfcSupported()) {
      setError('Web NFC is not supported here. Use Chrome on Android over HTTPS.');
      return undefined;
    }

    // Stops the scan when the user closes the scanner or switches to Write.
    // Without this the NFC reader keeps running in the background.
    const controller = new AbortController();
    const ndef = new window.NDEFReader();

    ndef.onreadingerror = () => {
      setError('Cannot read data from the NFC tag. Try another one?');
    };

    ndef.onreading = ({ message, serialNumber }) => {
      setError('');
      setSerialNumber(serialNumber);
      setRecords(message.records.map(describeRecord));
      setActions({ scan: 'scanned', write: null });
    };

    ndef.scan({ signal: controller.signal }).catch((err) => {
      if (err.name !== 'AbortError') setError(nfcErrorMessage(err));
    });

    return () => controller.abort();
  }, [setActions]);

  if (actions.scan !== 'scanned') {
    return <Scanner error={error} />;
  }

  return (
    <div className="scan-result">
      <p>Serial Number: {serialNumber || 'n/a'}</p>
      {records.length === 0 && <p>The tag is empty.</p>}
      {records.map((record, i) => (
        <div key={i}>
          <p>
            <strong>{record.type}</strong>
            {record.lang ? ` (${record.lang})` : ''}:
          </p>
          {record.isLink ? (
            <a href={record.value} target="_blank" rel="noopener noreferrer">
              {record.value}
            </a>
          ) : (
            <pre>{record.value}</pre>
          )}
        </div>
      ))}
    </div>
  );
};

export default Scan;
