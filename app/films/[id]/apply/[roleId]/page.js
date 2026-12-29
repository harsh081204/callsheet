
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  useFilms,
  useContributor,
  filled,
  isMyApplication,
} from '@/lib/store';

export default function ApplyPage() {
  const { id, roleId } = useParams();
  const router = useRouter();

  const { films, ready: filmsReady, updateFilm } = useFilms();
  const {
    contributor,
    ready: profileReady,
  } = useContributor();

  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fromFilm, setFromFilm] = useState(false);

  useEffect(() => {
    try {
      if (document.referrer) {
        const ref = new URL(document.referrer);
        if (
          ref.origin === window.location.origin &&
          ref.pathname === `/films/${id}`
        ) {
          setFromFilm(true);
        }
      }
    } catch {
      // Ignore invalid referrer
    }
  }, [id]);

  if (!filmsReady || !profileReady) {
    return <div className="apply-page loading-state">Loading...</div>;
  }

  const film = films.find((item) => item.id === id);

  if (!film) {
    return <div className="apply-page">
      <h1>Film not found</h1>
      <p>This film is not saved in this browser.</p>
      <Link href="/discover" className="btn">Back to Discover</Link>
    </div>;
  }

  const role = (film.roles || []).find(
    (item) => item.id === roleId
  );

  if (!role) {
    return <div className="apply-page">
      <h1>Role not found</h1>
      <Link href={`/films/${id}`} className="btn">Back to film</Link>
    </div>;
  }

  const applicants = film.applicants || [];
  const accepted = filled(film, role);
  const openings = Math.max(
    0,
    (Number(role.count) || 0) - accepted
  );

  const alreadyApplied = applicants.some(
    (applicant) =>
      applicant.roleId === role.id &&
      isMyApplication(applicant, contributor)
  );

  const hasProfile = Boolean(contributor.name?.trim());

  function submitApplication(event) {
    event.preventDefault();
    setError('');

    if (!contributor.name.trim()) {
      setError('Please complete your contributor profile first.');
      return;
    }

    if (!note.trim()) {
      setError('Please write a short introduction.');
      return;
    }

    if (alreadyApplied) {
      setError('You have already applied for this role.');
      return;
    }

    if (openings <= 0) {
      setError('Sorry, this role is already filled.');
      return;
    }

    setSubmitting(true);

    const application = {
      id: crypto.randomUUID(),
      contributorId: contributor.id,
      roleId: role.id,
      name: contributor.name.trim(),
      note: note.trim(),
      status: 'Waiting',
      portfolio: contributor.portfolio || '',
      experience: contributor.experience || 'Beginner',
      submittedAt: new Date().toISOString(),
    };

    updateFilm(id, {
      applicants: [...applicants, application],
    });

    router.push('/applications');
  }

  return (
    <div className="apply-page">
      <Link
        href={fromFilm ? `/films/${id}` : '/discover'}
        className="apply-back"
      >
        {fromFilm ? `← Back to ${film.title}` : '← Back to Discover'}
      </Link>

      <div className="apply-heading">
        <p className="eyebrow">APPLICATION</p>
        <h1>Join this project.</h1>
        <p>
          Introduce yourself and tell the filmmaker
          why you would like to be part of this film.
        </p>
      </div>

      <section className="apply-film-card">
        <span className="apply-label">FILM PROJECT</span>
        <h2>{film.title}</h2>
        <p>{film.logline}</p>

        <div className="apply-role-details">
          <span className="apply-label">ROLE</span>
          <h3>{role.name}</h3>
          {role.description && <p>{role.description}</p>}
          <p>
            <strong>{openings}</strong>{' '}
            {openings === 1 ? 'opening' : 'openings'} available
          </p>
          <p>Compensation: {role.pay || 'Not specified'}</p>
        </div>
      </section>

      {!hasProfile ? (
        <section className="apply-message">
          <h2>Complete your profile first.</h2>
          <p>
            Set up your contributor profile so filmmakers know who is applying
            and can view your experience and portfolio.
          </p>
          <Link href="/profile" className="btn btn-primary">
            Complete my profile →
          </Link>
        </section>
      ) : alreadyApplied ? (
        <section className="apply-message">
          <h2>You've already applied.</h2>
          <p>
            You have an application for this role under
            the name {contributor.name}.
          </p>
          <Link href="/applications">View my applications →</Link>
        </section>
      ) : openings <= 0 ? (
        <section className="apply-message">
          <h2>This role is filled.</h2>
          <p>Look for another opportunity on Discover.</p>
          <Link href="/discover">Explore more films →</Link>
        </section>
      ) : (
        <form className="apply-form" onSubmit={submitApplication}>
          <h2>Your application</h2>

          <div className="apply-profile-preview">
            <span className="apply-label">APPLYING AS</span>
            <strong>{contributor.name || 'Your name is not set'}</strong>
            <span>{contributor.location}</span>
            <span>{contributor.experience}</span>
          </div>

          <label>
            Why would you like to join this film?
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Introduce yourself, describe your interest in this role, and tell the filmmaker what you can contribute..."
              rows={6}
              required
            />
          </label>

          {contributor.portfolio && (
            <p className="apply-portfolio">
              Portfolio: <a href={contributor.portfolio}
                target="_blank" rel="noreferrer">
                View your portfolio
              </a>
            </p>
          )}

          {error && <p className="error">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
          >
            {submitting ? 'Submitting...' : 'Submit application'}
          </button>
        </form>
      )}

      <p className="apply-note">
        Submitting an application does not guarantee a role.
        The filmmaker will review your application and make a decision.
      </p>
    </div>
  );
}
