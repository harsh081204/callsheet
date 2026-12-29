'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  useContributor,
  CONTRIBUTOR_ROLES,
} from '@/lib/store';

export default function ProfilePage() {
  const { contributor, ready, updateContributor } = useContributor();

  const [draft, setDraft] = useState(contributor);
  const [initialized, setInitialized] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (ready && !initialized) {
      setDraft(contributor);
      setInitialized(true);
    }
  }, [ready, initialized, contributor]);

  if (!ready || !initialized) {
    return <div className="profile-page loading-state">Loading profile...</div>;
  }

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
    setDirty(true);
    setSaved(false);
    if (error && field === 'name' && value.trim()) {
      setError('');
    }
  }

  function toggleRole(role) {
    const roles = (draft.roles || []).includes(role)
      ? draft.roles.filter((r) => r !== role)
      : [...(draft.roles || []), role];

    update('roles', roles);
  }

  function handleDiscard() {
    setDraft(contributor);
    setDirty(false);
    setSaved(false);
    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!draft.name.trim()) {
      setError('Please enter your name.');
      return;
    }

    const portfolio = (draft.portfolio || '').trim();
    if (portfolio) {
      try {
        const parsed = new URL(portfolio);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          setError('Portfolio link must start with http:// or https://.');
          return;
        }
      } catch {
        setError('Please enter a valid portfolio URL (starting with https://).');
        return;
      }
    }

    setError('');
    const next = {
      ...draft,
      name: draft.name.trim(),
      portfolio,
    };
    updateContributor(next);
    setDraft(next);
    setDirty(false);
    setSaved(true);
  }

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <p className="eyebrow">YOUR CREATIVE IDENTITY</p>
        <h1>Build your filmmaker profile.</h1>
        <p>
          Introduce yourself to filmmakers and find people
          who want to create stories with you.
        </p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit} noValidate>
        <section className="profile-section">
          <h2>01. About you</h2>
          <p className="muted">
            Tell the community who you are.
          </p>

          <label>
            Your name *
            <input
              value={draft.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              required
            />
          </label>

          <label>
            Location
            <input
              value={draft.location}
              onChange={(e) => update('location', e.target.value)}
              placeholder="City, country"
              autoComplete="address-level2"
            />
          </label>

          <label>
            Short introduction
            <textarea
              value={draft.bio}
              onChange={(e) => update('bio', e.target.value)}
              placeholder="Tell us about yourself and your interest in filmmaking..."
              rows={5}
            />
          </label>
        </section>

        <section className="profile-section">
          <h2>02. What do you want to do?</h2>
          <p className="muted">
            Select every role that interests you.
          </p>

          <div className="role-grid">
            {CONTRIBUTOR_ROLES.map((role) => (
              <label className="role-option" key={role}>
                <input
                  type="checkbox"
                  checked={(draft.roles || []).includes(role)}
                  onChange={() => toggleRole(role)}
                />
                <span>{role}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="profile-section">
          <h2>03. Your skills and experience</h2>

          <label>
            Skills
            <textarea
              value={draft.skills}
              onChange={(e) => update('skills', e.target.value)}
              placeholder="For example: acting, video editing, screenplay writing..."
              rows={3}
            />
          </label>

          <label>
            Experience level
            <select
              value={draft.experience}
              onChange={(e) => update('experience', e.target.value)}
            >
              <option>Beginner</option>
              <option>Some experience</option>
              <option>Intermediate</option>
              <option>Experienced</option>
              <option>Professional</option>
            </select>
          </label>
        </section>

        <section className="profile-section">
          <h2>04. Availability and preferences</h2>

          <label>
            Availability
            <select
              value={draft.availability}
              onChange={(e) => update('availability', e.target.value)}
            >
              <option>Flexible</option>
              <option>Weekdays</option>
              <option>Weekends</option>
              <option>Part-time</option>
              <option>Full-time</option>
              <option>Remote only</option>
            </select>
          </label>

          <label>
            Payment preference
            <select
              value={draft.paymentPreference}
              onChange={(e) => update('paymentPreference', e.target.value)}
            >
              <option>Open to all</option>
              <option>Paid only</option>
              <option>Shared revenue</option>
              <option>Volunteer projects</option>
            </select>
          </label>

          <label>
            Portfolio or showreel link
            <input
              type="url"
              value={draft.portfolio}
              onChange={(e) => update('portfolio', e.target.value)}
              placeholder="https://..."
              autoComplete="url"
            />
          </label>
        </section>

        {error && <p className="error" role="alert">{error}</p>}

        <div className="profile-actions">
          <button type="submit" className="btn btn-primary">
            Save profile
          </button>

          {dirty && (
            <>
              <button
                type="button"
                className="btn"
                onClick={handleDiscard}
              >
                Discard changes
              </button>
              <span className="unsaved-badge">Unsaved changes</span>
            </>
          )}

          {saved && !dirty && (
            <span className="success-message">
              Profile saved successfully.
            </span>
          )}
        </div>
      </form>

      <p className="profile-back">
        <Link href="/">← Back to my films</Link>
      </p>
    </div>
  );
}
