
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
};

export function useFilms() {
  const [films, setFilms] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setFilms(JSON.parse(localStorage.getItem(KEY)) || []);
    } catch {
      setFilms([]);
    }
    setReady(true);
  }, []);

  function commit(next) {
    setFilms(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      alert('Your browser could not save this change.');
    }
  }

  return {
    films,
    ready,
    addFilm: (film) => commit([film, ...films]),
    updateFilm: (id, patch) =>
      commit(
        films.map((f) =>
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
    try {
      const saved = JSON.parse(
        localStorage.getItem(CONTRIBUTOR_KEY)
      );

      if (saved) {
        setContributor({
          ...EMPTY_CONTRIBUTOR,
          ...saved,
        });
      }
    } catch {
      setContributor(EMPTY_CONTRIBUTOR);
    }

    setReady(true);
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
        alert('Your browser could not save your profile.');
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
