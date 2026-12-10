import React, { useState } from 'react';
import './Writer.css';
import Save from '../SVGs/save';

const Writer = ({ writeFn, canLock = false }) => {
  const [message, setMessage] = useState('');
  const [lock, setLock] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState(null);

  const onSave = async (e) => {
    e.preventDefault();
    if (!message.trim() || pending) return;

    setPending(true);
    setStatus({ ok: true, text: 'Tap a tag to write...' });
    const result = await writeFn(message, { lock });
    setPending(false);
    setStatus(result);
    // Keep the text if it failed so the user can retry.
    if (result.ok) {
      setMessage('');
      setLock(false);
    }
  };

  return (
    <form onSubmit={onSave}>
      <div className="writer-container">
        <input
          type="text"
          placeholder="Enter Message..."
          aria-label="Message to write"
          value={message}
          required
          disabled={pending}
          onChange={(e) => setMessage(e.target.value)}
        />
        {canLock && (
          <label className="writer-lock">
            <input
              type="checkbox"
              checked={lock}
              disabled={pending}
              onChange={(e) => setLock(e.target.checked)}
            />
            Make the tag read-only after writing (permanent)
          </label>
        )}
        <button className="btn" type="submit" disabled={pending || !message.trim()}>
          <Save />
          {pending ? 'Waiting...' : 'Save'}
        </button>
        {status && (
          <p className={status.ok ? 'writer-status' : 'writer-status writer-error'} role="status">
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
};

export default Writer;
