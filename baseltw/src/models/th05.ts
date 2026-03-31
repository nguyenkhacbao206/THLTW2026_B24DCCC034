import { useState, useCallback } from 'react';

export namespace TH05 {
  export interface Club {
    id: string;
    avatar: string;
    name: string;
    foundedDate: string;
    description: string;
    director: string;
    active: boolean;
  }

  export interface Registration {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    gender: 'male' | 'female' | 'other';
    address: string;
    skills: string;
    clubId: string;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    note: string;
    createdAt: string;
  }

  export interface ActionHistory {
    id: string;
    registrationId: string;
    action: 'approved' | 'rejected';
    actor: string;
    timestamp: string;
    reason: string;
  }
}

export default () => {
  const [clubs, setClubs] = useState<TH05.Club[]>([]);
  const [registrations, setRegistrations] = useState<TH05.Registration[]>([]);
  const [history, setHistory] = useState<TH05.ActionHistory[]>([]);

  const getData = useCallback(() => {
    const c = JSON.parse(localStorage.getItem('th05_clubs') || '[]');
    const r = JSON.parse(localStorage.getItem('th05_registrations') || '[]');
    const h = JSON.parse(localStorage.getItem('th05_history') || '[]');
    setClubs(c);
    setRegistrations(r);
    setHistory(h);
  }, []);

  const saveClubs = useCallback((data: TH05.Club[]) => {
    localStorage.setItem('th05_clubs', JSON.stringify(data));
    setClubs(data);
  }, []);

  const saveRegistrations = useCallback((data: TH05.Registration[]) => {
    localStorage.setItem('th05_registrations', JSON.stringify(data));
    setRegistrations(data);
  }, []);

  const saveHistory = useCallback((data: TH05.ActionHistory[]) => {
    localStorage.setItem('th05_history', JSON.stringify(data));
    setHistory(data);
  }, []);

  const addHistory = useCallback(
    (entry: Omit<TH05.ActionHistory, 'id'>) => {
      const h = JSON.parse(localStorage.getItem('th05_history') || '[]');
      const newH = [...h, { ...entry, id: Date.now().toString() }];
      localStorage.setItem('th05_history', JSON.stringify(newH));
      setHistory(newH);
    },
    [],
  );

  return {
    clubs,
    registrations,
    history,
    getData,
    saveClubs,
    saveRegistrations,
    saveHistory,
    addHistory,
  };
};
