'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFilms, PAY, CONTRIBUTOR_ROLES } from '@/lib/store';

const DRAFT_KEY = 'callsheet.filmDraft';
const STEPS = ['The idea', 'How you’ll film it', 'Crew and terms'];
const EMPTY_FILM = {
  title: '', format: 'Short', genre: '', logline: '',
  city: '', camera: '', schedule: '', budget: '', ownership: '', noFees: false,
};
const EMPTY_ROLES = [
  {
    id: 'first',
    name: '',
    description: '',
    count: 1,
    pay: 'Unpaid',
    workMode: 'Not specified',
    experienceRequirement: 'Any experience',
  },
];

const newRole = () => ({
  id: crypto.randomUUID(),
  name: '',
  description: '',
  count: 1,
  pay: 'Unpaid',
  workMode: 'Not specified',
  experienceRequirement: 'Any experience',
});


const PLACEHOLDERS = {
  title: 'e.g. The Last Train Home',
  genre: 'e.g. Drama, Thriller, Sci-Fi',
  logline: 'Briefly describe the story, tone, and why it matters to you...',
  city: 'e.g. Mumbai — Bandra & local train stations',
  camera: 'e.g. Sony FX3 available; looking for lighting kit and boom mic',
  schedule: 'e.g. 4 weekends in January',
  budget: 'e.g. ₹0 (self-funded) or ₹25,000',
  ownership: 'e.g. Writer/director owns rights; full IMDB and festival credit for all crew',
};

export default function NewFilm() {
  const router = useRouter();
  const { addFilm, ready } = useFilms();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [film, setFilm] = useState(EMPTY_FILM);
  const [roles, setRoles] = useState(EMPTY_ROLES);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY));
      if (saved && saved.film) {
        setFilm({ ...EMPTY_FILM, ...saved.film });
        if (Array.isArray(saved.roles) && saved.roles.length > 0) {
          const fallbackWorkMode = saved.film.workMode || 'Not specified';
          setRoles(
            saved.roles.map((r) => ({
              description: '',
              workMode: fallbackWorkMode,
              experienceRequirement: 'Any experience',
              ...r,
            }))
          );
        }
        if (typeof saved.step === 'number' && saved.step >= 0 && saved.step < STEPS.length) {
          setStep(saved.step);
        }
      }
    } catch {
      // Ignore malformed draft data
    }
    setDraftLoaded(true);
  }, []);

  useEffect(() => {
    if (!draftLoaded) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, film, roles }));
    } catch {
      // Ignore draft storage failures
    }
  }, [draftLoaded, step, film, roles]);

  const field = (key, label, Tag = 'input') => (
    <label>{label}
      <Tag
        value={film[key]}
        placeholder={PLACEHOLDERS[key]}
        onChange={(e) => setFilm({ ...film, [key]: e.target.value })}
      />
    </label>
  );
  const setRole = (id, patch) => setRoles(roles.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  function handleCountChange(id, rawValue) {
    if (rawValue === '') {
      setRole(id, { count: '' });
      return;
    }
    const parsed = parseInt(rawValue, 10);
    setRole(id, { count: Number.isNaN(parsed) ? '' : Math.max(1, parsed) });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const missing =
      (step === 0 && (!film.title.trim() || !film.logline.trim()) && 'Add a title and the idea.') ||
      (step === 1 && (!film.city.trim() || !film.schedule.trim()) && 'Add a location and schedule.') ||
      (step === 2 && roles.some((r) => !r.name.trim() || Number(r.count) < 1) && 'Give every role a name and at least 1 place.') ||
      (step === 2 && !film.ownership.trim() && 'Say who owns the film and how people are credited.') ||
      (step === 2 && !film.noFees && 'Confirm that you will not charge anyone to apply or join.');
    setError(missing || '');
    if (missing) return;
    if (step < 2) return setStep(step + 1);
    const id = crypto.randomUUID();
    const normalizedRoles = roles.map((r) => ({ ...r, count: Math.max(1, Number(r.count) || 1) }));
    addFilm({ ...film, id, roles: normalizedRoles, applicants: [], stage: 'Idea' });
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore cleanup failure
    }
    router.push(`/films/${id}`);
  }

  return (
    <div className="new-film-page">
      <Link href="/" className="back-link">← Back to workspace</Link>

      <ol className="step-indicator" aria-label="Creation steps">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={`step-item${index === step ? ' active' : ''}${index < step ? ' done' : ''}`}
            aria-current={index === step ? 'step' : undefined}
          >
            <span className="step-number">{index + 1}</span>
            <span>{label}</span>
          </li>
        ))}
      </ol>

      <h1>{STEPS[step]}</h1>
      <p className="muted">Step {step + 1} of 3</p>

      <form onSubmit={handleSubmit} noValidate>
        {step === 0 && <div className="form-stack">
          {field('title', 'Title')}
          <label>Format
            <select value={film.format} onChange={(e) => setFilm({ ...film, format: e.target.value })}>
              <option>Short</option><option>Feature</option>
            </select>
          </label>
          {field('genre', 'Genre')}
          {field('logline', 'What is the story?', 'textarea')}
        </div>}
        {step === 1 && <div className="form-stack">
          {field('city', 'City and main locations')}
          {field('camera', 'Camera and equipment you have or need', 'textarea')}
          {field('schedule', 'Shooting schedule', 'textarea')}
          {field('budget', 'Budget, even if it is zero')}
        </div>}
        {step === 2 && <div className="form-stack">
          <datalist id="contributor-roles">
            {CONTRIBUTOR_ROLES.map((roleName) => (
              <option key={roleName} value={roleName} />
            ))}
          </datalist>
          {roles.map((r) => (
            <div key={r.id} className="card">
              <label>Role
                <input
                  list="contributor-roles"
                  value={r.name}
                  placeholder="e.g. Cinematographer, Actor, Editor"
                  onChange={(e) => setRole(r.id, { name: e.target.value })}
                />
                <span className="field-hint">Pick a suggested role for better Discover matching, or type your own.</span>
              </label>
              <label>Role description (optional)
                <textarea
                  value={r.description || ''}
                  placeholder="Describe responsibilities, scenes, or specific skills (e.g. editing, color grading, acting)..."
                  rows={3}
                  onChange={(e) => setRole(r.id, { description: e.target.value })}
                />
              </label>
              <label>Places<input type="number" min="1" value={r.count} onChange={(e) => handleCountChange(r.id, e.target.value)} /></label>
              <label>
                Work mode
                <select
                  value={r.workMode || 'Not specified'}
                  onChange={(e) =>
                    setRole(r.id, { workMode: e.target.value })
                  }
                >
                  <option>Not specified</option>
                  <option>On-site</option>
                  <option>Hybrid</option>
                  <option>Remote</option>
                </select>
              </label>
              <label>Pay
                <select value={r.pay} onChange={(e) => setRole(r.id, { pay: e.target.value })}>
                  {PAY.map((p) => <option key={p}>{p}</option>)}
                </select>
              </label>
              <label>
                Experience required
                <select
                  value={r.experienceRequirement || 'Any experience'}
                  onChange={(e) =>
                    setRole(r.id, { experienceRequirement: e.target.value })
                  }
                >
                  <option>Any experience</option>
                  <option>Beginner</option>
                  <option>Some experience</option>
                  <option>Intermediate</option>
                  <option>Experienced</option>
                  <option>Professional</option>
                </select>
              </label>
              {roles.length > 1 && <button type="button" className="btn btn-small" onClick={() => setRoles(roles.filter((x) => x.id !== r.id))}>Remove role</button>}
            </div>
          ))}
          <p><button type="button" className="btn" onClick={() => setRoles([...roles, newRole()])}>Add role</button></p>
          {field('ownership', 'Ownership, credit and time commitment', 'textarea')}
          <label className="row">
            <input type="checkbox" style={{ width: 'auto' }} checked={film.noFees}
              onChange={(e) => setFilm({ ...film, noFees: e.target.checked })} />
            I will not charge anyone to audition, apply or join.
          </label>
        </div>}
        {error && <p id="new-film-error" className="error" role="alert">{error}</p>}
        <div className="row">
          {step > 0 && <button type="button" className="btn" onClick={() => { setError(''); setStep(step - 1); }}>Back</button>}
          <button type="submit" className="btn btn-primary" disabled={!ready}>{step < 2 ? 'Continue' : 'Publish film'}</button>
        </div>
      </form>
    </div>
  );
}
