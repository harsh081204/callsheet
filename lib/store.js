
'use client';

import { useEffect, useState } from 'react';

const KEY = 'callsheet.films';
const CONTRIBUTOR_KEY = 'callsheet.contributor';

export const STAGES = [
  'Idea',
  'Script',
  'Crew',
  'Shoot',
  'Edit',
  'Release',
];

export const PAY = [
  'Unpaid',
  'Shared revenue',
  'Paid',
];

export const CONTRIBUTOR_ROLES = [
  'Actor',
  'Director',
  'Writer',
  'Cinematographer',
  'Camera Operator',
  'Editor',
  'Sound Designer',
  'Music Composer',
  'Production Assistant',
  'Producer',
  'Art Director',
  'Makeup Artist',
  'Screenwriter',
  'Film Critic',
  'Other',
];

const EMPTY_CONTRIBUTOR = {
  name: '',
  location: '',
  bio: '',
  roles: [],
  skills: '',
  experience: 'Beginner',
  availability: 'Flexible',
  portfolio: '',
  paymentPreference: 'Open to all',
  savedFilmIds: [],
};

function notifyStorageError(message) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('callsheet:storage-error', { detail: message })
    );
  }
}

export function useFilms() {
  const [films, setFilms] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function load() {
      try {
        setFilms(JSON.parse(localStorage.getItem(KEY)) || []);
      } catch {
        setFilms([]);
      }
    }

    load();
    setReady(true);

    function handleStorage(event) {
      if (event.key === KEY || event.key === null) {
        load();
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function commit(updater) {
    setFilms((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        notifyStorageError('Your browser could not save this change.');
      }
      return next;
    });
  }

  return {
    films,
    ready,
    addFilm: (film) => commit((current) => [film, ...current]),
    updateFilm: (id, patch) =>
      commit((current) =>
        current.map((f) =>
          f.id === id ? { ...f, ...patch } : f
        )
      ),
  };
}

export function useContributor() {
  const [contributor, setContributor] = useState(
    EMPTY_CONTRIBUTOR
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function load() {
      try {
        const saved = JSON.parse(
          localStorage.getItem(CONTRIBUTOR_KEY)
        );

        setContributor(
          saved
            ? { ...EMPTY_CONTRIBUTOR, ...saved }
            : EMPTY_CONTRIBUTOR
        );
      } catch {
        setContributor(EMPTY_CONTRIBUTOR);
      }
    }

    load();
    setReady(true);

    function handleStorage(event) {
      if (event.key === CONTRIBUTOR_KEY || event.key === null) {
        load();
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function updateContributor(patch) {
    setContributor((current) => {
      const next = { ...current, ...patch };

      try {
        localStorage.setItem(
          CONTRIBUTOR_KEY,
          JSON.stringify(next)
        );
      } catch {
        notifyStorageError('Your browser could not save your profile.');
      }

      return next;
    });
  }

  return {
    contributor,
    ready,
    updateContributor,
  };
}

export const filled = (film, role) =>
  (film.applicants || []).filter(
    (a) =>
      a.roleId === role.id &&
      a.status === 'Accepted'
  ).length;

export const progress = (film) => ({
  have: (film.roles || []).reduce(
    (n, r) => n + filled(film, r),
    0
  ),
  need: (film.roles || []).reduce(
    (n, r) => n + r.count,
    0
  ),
});

export const sampleApplicants = (roles) =>
  roles.map((r, i) => ({
    id: crypto.randomUUID(),
    roleId: r.id,
    name: `Sample applicant ${i + 1}`,
    note: `I would like to join as ${r.name}.`,
    status: 'Waiting',
  }));
