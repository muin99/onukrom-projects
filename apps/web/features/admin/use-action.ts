'use client';

import { useState } from 'react';
import { errorMessage } from '../shared';

export function useAction() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return {
    message, error, busy,
    async run(operation: () => Promise<string>) {
      setMessage(''); setError(''); setBusy(true);
      try { setMessage(await operation()); }
      catch (error) { setError(errorMessage(error)); }
      finally { setBusy(false); }
    },
  };
}
