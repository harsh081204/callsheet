'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFilms, PAY } from '@/lib/store';

const STEPS = ['The idea', 'How you’ll film it', 'Crew and terms'];
const newRole = () => ({ id: crypto.randomUUID(), name: '', count: 1, pay: 'Unpaid' });

export default function NewFilm() {
  const router = useRouter();
  const { addFilm, ready } = useFilms();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [film, setFilm] = useState({
    title: '', format: 'Short', genre: '', logline: '',
    city: '', camera: '', schedule: '', budget: '', ownership: '', noFees: false,
  });
  const [roles, setRoles] = useState([{ id: 'first', name: '', count: 1, pay: 'Unpaid' }]);

  const field = (key, label, Tag = 'input') => (
    <label>{label}
      <Tag value={film[key]} onChange={(e) => setFilm({ ...film, [key]: e.target.value })} />
    </label>
  );
  const setRole = (id, patch) => setRoles(roles.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  function next() {
    const missing =
      (step === 0 && (!film.title.trim() || !film.logline.trim()) && 'Add a title and the idea.') ||
      (step === 1 && (!film.city.trim() || !film.schedule.trim()) && 'Add a location and schedule.') ||
      (step === 2 && roles.some((r) => !r.name.trim() || r.count < 1) && 'Give every role a name and at least 1 place.') ||
      (step === 2 && !film.ownership.trim() && 'Say who owns the film and how people are credited.') ||
      (step === 2 && !film.noFees && 'Confirm that you will not charge anyone to apply or join.');
    setError(missing || '');
    if (missing) return;
    if (step < 2) return setStep(step + 1);
    const id = crypto.randomUUID();
    addFilm({ ...film, id, roles, applicants: [], stage: 'Idea' });
    router.push(`/films/${id}`);
  }

  return (
    <>
      <h1>{STEPS[step]}</h1>
      <p className="muted">Step {step + 1} of 3</p>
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
        {roles.map((r) => (
          <div key={r.id} className="card">
            <label>Role<input value={r.name} onChange={(e) => setRole(r.id, { name: e.target.value })} /></label>
            <label>Places<input type="number" min="1" value={r.count} onChange={(e) => setRole(r.id, { count: Number(e.target.value) })} /></label>
            <label>Pay
              <select value={r.pay} onChange={(e) => setRole(r.id, { pay: e.target.value })}>
                {PAY.map((p) => <option key={p}>{p}</option>)}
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
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        {step > 0 && <button type="button" className="btn" onClick={() => { setError(''); setStep(step - 1); }}>Back</button>}
        <button type="button" className="btn btn-primary" onClick={next} disabled={!ready}>{step < 2 ? 'Continue' : 'Publish film'}</button>
      </div>
    </>
  );
}
