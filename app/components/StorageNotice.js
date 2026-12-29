'use client';

import { useEffect, useState } from 'react';

export default function StorageNotice() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    function handleError(event) {
      setMessage(
        event?.detail || 'Your browser could not save this change.'
      );
    }

    window.addEventListener('callsheet:storage-error', handleError);
    return () =>
      window.removeEventListener('callsheet:storage-error', handleError);
  }, []);

  if (!message) return null;

  return (
    <div className="storage-notice" role="alert">
      <span>{message}</span>
      <button
        type="button"
        className="btn btn-small btn-ghost"
        onClick={() => setMessage('')}
        aria-label="Dismiss notice"
      >
        Dismiss
      </button>
    </div>
  );
}
