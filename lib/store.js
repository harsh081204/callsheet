
'use client';

import { useEffect, useState } from 'react';

const KEY = 'callsheet.films';
const CONTRIBUTOR_KEY = 'callsheet.contributor';

export const STAGES = [
  'Idea', 'Script', 'Crew', 'Shoot', 'Edit', 'Release',
];

export const PAY = ['Unpaid', 'Shared revenue', 'Paid'];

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
  id: '',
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

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getRoleName(film, roleId) {
  const role = (film?.roles || []).find((item) => item.id === roleId);
  return role?.name || 'Unknown role';
}

export function isMyApplication(applicant, contributor) {
  if (!applicant || !contributor) return false;
  if (applicant.contributorId && contributor.id) {
    return applicant.contributorId === contributor.id;
  }
  const contributorName = (contributor.name || '').trim().toLowerCase();
  if (!contributorName) return false;
  return (applicant.name || '').trim().toLowerCase() === contributorName;
}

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
      if (event.key === KEY || event.key === null) load();
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function commit(updater) {
    setFilms((current) => {
      const next = typeof updater === 'function'
        ? updater(current)
        : updater;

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
        current.map((film) =>
          film.id === id ? { ...film, ...patch } : film
        )
      ),
    deleteFilm: (id) =>
      commit((current) => current.filter((film) => film.id !== id)),
  };
}

export function useContributor() {
  const [contributor, setContributor] = useState(EMPTY_CONTRIBUTOR);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function load() {
      try {
        const saved = JSON.parse(localStorage.getItem(CONTRIBUTOR_KEY));
        const merged = saved
          ? { ...EMPTY_CONTRIBUTOR, ...saved }
          : { ...EMPTY_CONTRIBUTOR };

        if (!merged.id) {
          merged.id = generateId();
          try {
            localStorage.setItem(CONTRIBUTOR_KEY, JSON.stringify(merged));
          } catch {
            // Ignore storage failure on initial ID assignment
          }
        }

        setContributor(merged);
      } catch {
        setContributor({ ...EMPTY_CONTRIBUTOR, id: generateId() });
      }
    }

    load();
    setReady(true);

    function handleStorage(event) {
      if (event.key === CONTRIBUTOR_KEY || event.key === null) load();
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function updateContributor(patch) {
    setContributor((current) => {
      const next = {
        ...current,
        ...patch,
        id: current.id || patch.id || generateId(),
      };

      try {
        localStorage.setItem(CONTRIBUTOR_KEY, JSON.stringify(next));
      } catch {
        notifyStorageError('Your browser could not save your profile.');
      }

      return next;
    });
  }

  return { contributor, ready, updateContributor };
}

export const filled = (film, role) =>
  (film.applicants || []).filter(
    (applicant) =>
      applicant.roleId === role.id && applicant.status === 'Accepted'
  ).length;

export const progress = (film) => ({
  have: (film.roles || []).reduce(
    (total, role) => total + filled(film, role),
    0
  ),
  need: (film.roles || []).reduce(
    (total, role) => total + Number(role.count || 0),
    0
  ),
});

export const sampleApplicants = (roles) =>
  roles.map((role, index) => ({
    id: crypto.randomUUID(),
    roleId: role.id,
    name: `Sample applicant ${index + 1}`,
    note: `I would like to join as ${role.name}.`,
    status: 'Waiting',
  }));

// Matching helpers

const EXPERIENCE_LEVELS = {
  Beginner: 1,
  'Some experience': 2,
  Intermediate: 3,
  Experienced: 4,
  Professional: 5,
};

const SKILL_GROUPS = [
  ['actor', 'acting', 'performer', 'performance'],
  ['editor', 'editing', 'video editing', 'film editing', 'post production'],
  ['camera', 'cinematography', 'cinematographer', 'camera operator', 'videography'],
  ['writer', 'writing', 'screenwriter', 'screenwriting', 'scriptwriting'],
  ['sound', 'audio', 'sound design', 'sound designer', 'boom operator'],
  ['music', 'composer', 'composition', 'music composition'],
  ['makeup', 'make up', 'makeup artist'],
  ['art', 'design', 'art direction', 'production design'],
  ['producer', 'producing', 'production'],
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(text, keyword) {
  const pattern = new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i');
  return pattern.test(text);
}

function canonicalSkill(value) {
  const term = value.toLowerCase().trim();

  for (const group of SKILL_GROUPS) {
    if (group.some((item) => matchesKeyword(term, item))) {
      return group[0];
    }
  }

  return term;
}

function extractKnownSkills(value) {
  const text = (value || '').toLowerCase();
  if (!text.trim()) return [];

  const matched = [];
  for (const group of SKILL_GROUPS) {
    if (group.some((item) => matchesKeyword(text, item))) {
      matched.push(group[0]);
    }
  }
  return matched;
}

function skillSet(value) {
  return (value || '')
    .toLowerCase()
    .split(/[,;\n]+/)
    .map((item) => canonicalSkill(item))
    .filter(Boolean);
}

function normalizeCity(value) {
  return (value || '')
    .split(/[,—–\-/]/)[0]
    .trim()
    .toLowerCase();
}

function addFactor(factors, name, weight, score, reason) {
  if (score === null || score === undefined) return;

  factors.push({ name, weight, score, reason });
}

export function getOpportunityMatch(contributor, film, role) {
  const profile = contributor || {};
  const project = film || {};
  const targetRole = role || {};
  const factors = [];

  const profileRoles = profile.roles || [];
  const roleName = (targetRole.name || '').trim().toLowerCase();
  let roleMatched = false;
  let skillMatched = false;

  // 1. Role compatibility
  if (profileRoles.length > 0 && roleName) {
    roleMatched = profileRoles.some(
      (item) => item.trim().toLowerCase() === roleName
    );

    addFactor(
      factors,
      'Role',
      35,
      roleMatched ? 100 : 0,
      roleMatched
        ? `Your profile includes ${targetRole.name}.`
        : `Your selected roles do not include ${targetRole.name}.`
    );
  }

  // 2. Skills compatibility (uses recognized skill groups so gear lists don't distort scores)
  const contributorSkills = [...new Set(skillSet(profile.skills))];
  const explicitRoleSkills = extractKnownSkills(
    [targetRole.description, project.camera].filter(Boolean).join(', ')
  );
  const projectSkills = explicitRoleSkills.length > 0
    ? explicitRoleSkills
    : extractKnownSkills(targetRole.name);

  if (contributorSkills.length > 0 && projectSkills.length > 0) {
    const matchedSkills = contributorSkills.filter((skill) =>
      projectSkills.includes(skill)
    );

    const uniqueMatches = [...new Set(matchedSkills)];
    skillMatched = uniqueMatches.length > 0;
    const skillScore = Math.min(
      100,
      (uniqueMatches.length / Math.max(1, projectSkills.length)) * 100
    );

    addFactor(
      factors,
      'Skills',
      25,
      skillScore,
      uniqueMatches.length
        ? `Relevant skill match: ${uniqueMatches.join(', ')}.`
        : 'No direct skill overlap was found.'
    );
  }

  // 3. Experience suitability
  const required = targetRole.experienceRequirement;

  if (required && required !== 'Any experience') {
    const contributorLevel = EXPERIENCE_LEVELS[profile.experience] || 1;
    const requiredLevel = EXPERIENCE_LEVELS[required] || 1;
    const suitable = contributorLevel >= requiredLevel;

    addFactor(
      factors,
      'Experience',
      15,
      suitable ? 100 : 0,
      suitable
        ? `Your ${profile.experience || 'current'} level meets the stated requirement.`
        : `This role asks for ${required} experience.`
    );
  }

  // 4. Location and work mode (per-role with film-level fallback)
  const city = normalizeCity(profile.location);
  const projectCity = normalizeCity(project.city);
  const workMode = targetRole.workMode || project.workMode || 'Not specified';

  if (profile.availability === 'Remote only') {
    if (workMode === 'Remote') {
      addFactor(
        factors, 'Location', 15, 100,
        'This role is marked as remote.'
      );
    } else if (workMode === 'Hybrid') {
      addFactor(
        factors, 'Location', 15, 50,
        'This role is hybrid, so some on-site attendance may be required.'
      );
    } else if (workMode === 'On-site') {
      addFactor(
        factors, 'Location', 15, 0,
        'This role is on-site, but your availability is remote only.'
      );
    }
  } else if (city && projectCity) {
    const sameCity = city === projectCity;

    addFactor(
      factors,
      'Location',
      15,
      sameCity ? 100 : 0,
      sameCity
        ? 'The project is in your city.'
        : `The project is listed in ${project.city}.`
    );
  }

  // 5. Payment compatibility
  const preference = profile.paymentPreference || 'Open to all';
  const payment = targetRole.pay;

  if (preference !== 'Open to all' && payment) {
    let paymentScore = 0;

    if (preference === 'Paid only') {
      paymentScore = payment === 'Paid' ? 100 : 0;
    } else if (preference === 'Shared revenue') {
      paymentScore = payment === 'Shared revenue' ? 100 : 0;
    } else if (preference === 'Volunteer projects') {
      paymentScore = payment === 'Unpaid' ? 100 : 0;
    }

    addFactor(
      factors,
      'Payment',
      10,
      paymentScore,
      paymentScore
        ? `The ${payment.toLowerCase()} arrangement matches your preference.`
        : `This role is ${payment.toLowerCase()}, which differs from your preference.`
    );
  }

  const availableWeight = factors.reduce(
    (total, factor) => total + factor.weight,
    0
  );

  const score = availableWeight
    ? Math.round(
        factors.reduce(
          (total, factor) => total + factor.score * factor.weight,
          0
        ) / availableWeight
      )
    : 0;

  const hasRoleOrSkillFactor = factors.some(
    (factor) => factor.name === 'Role' || factor.name === 'Skills'
  );
  const isRecommended =
    factors.length > 0 &&
    score >= 40 &&
    (hasRoleOrSkillFactor ? (roleMatched || skillMatched) : score >= 50);

  return {
    score,
    factors,
    hasData: factors.length > 0,
    isRecommended,
    matched: factors.filter((factor) => factor.score >= 70).length,
    checked: factors.length,
  };
}
