'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { VISITOR_ID_KEY } from '@/lib/constants';

export function useVisitorId(): string | null {
  const [visitorId, setVisitorId] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(VISITOR_ID_KEY);
    if (stored) {
      setVisitorId(stored);
    } else {
      const newId = uuidv4();
      localStorage.setItem(VISITOR_ID_KEY, newId);
      setVisitorId(newId);
    }
  }, []);

  return visitorId;
}
