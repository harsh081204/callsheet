
'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import {
  useFilms,
  useContributor,
} from '@/lib/store';

export default function ContributorDashboard() {
  const { films, ready: filmsReady } = useFilms();
  const {
    contributor,
    ready: profileReady,
  } = useContributor();

  const applications = useMemo(() => {
    if (!contributor.name.trim()) return [];

    return (films || []).flatMap((film) =>
      (film.applicants || [])
        .filter(
          (applicant) =>
            applicant.name.trim().toLowerCase() ===
            contributor.name.trim().toLowerCase()
        )
        .map((applicant) => {
          const role = (film.roles || []).find(
            (item) => item.id === applicant.roleId
          );

          return {
            ...applicant,
            filmId: film.id,
            filmTitle: film.title || 'Untitled film',
            roleName: role?.name || 'Film contributor',
          };
        })
    );
  }, [films, contributor.name]);

  if (!filmsReady || !profileReady) {
    return <div className="contributor-dashboard loading-state">Loading dashboard...</div>;
  }

  const waiting = applications.filter(
    (app) => app.status === 'Waiting'
  );

  const accepted = applications.filter(
    (app) => app.status === 'Accepted'
  );

  const declined = applications.filter(
    (app) => app.status === 'Declined'
  );

  const profileItems = [
    { label: 'Name', done: Boolean(contributor.name) },
    { label: 'Location', done: Boolean(contributor.location) },
    { label: 'Bio', done: Boolean(contributor.bio) },
    { label: 'Roles', done: (contributor.roles || []).length > 0 },
    { label: 'Skills', done: Boolean(contributor.skills) },
    { label: 'Portfolio link', done: Boolean(contributor.portfolio) },
  ];

  const completedFields = profileItems.filter((item) => item.done).length;
  const missingFields = profileItems
    .filter((item) => !item.done)
    .map((item) => item.label);
  const profileProgress = Math.round(
    (completedFields / profileItems.length) * 100
  );

  const recentApplications = [...applications]
    .sort((a, b) =>
      (b.submittedAt || '').localeCompare(a.submittedAt || '')
    )
    .slice(0, 4);

  return (
    <div className="contributor-dashboard">
      <section className="dashboard-welcome">
        <div>
          <p className="eyebrow">CONTRIBUTOR WORKSPACE</p>
          <h1>
            Welcome back{contributor.name ? `, ${contributor.name}` : ''}.
          </h1>
          <p>
            Your next filmmaking opportunity could start here.
          </p>
        </div>

        <Link href="/discover" className="btn btn-primary">
          Discover films →
        </Link>
      </section>

      {!contributor.name && (
        <section className="dashboard-alert">
          <div>
            <h2>Your profile is waiting for you.</h2>
            <p>
              Add your details before applying to filmmaking projects.
            </p>
          </div>
          <Link href="/profile">Complete profile →</Link>
        </section>
      )}

      <section className="dashboard-stats">
        <article className="dashboard-stat">
          <span>TOTAL APPLICATIONS</span>
          <strong>{applications.length}</strong>
          <p>Opportunities you've applied for</p>
        </article>

        <article className="dashboard-stat">
          <span>WAITING</span>
          <strong>{waiting.length}</strong>
          <p>Awaiting a filmmaker's decision</p>
        </article>

        <article className="dashboard-stat">
          <span>ACCEPTED</span>
          <strong>{accepted.length}</strong>
          <p>Roles you've been accepted for</p>
        </article>

        <article className="dashboard-stat">
          <span>DECLINED</span>
          <strong>{declined.length}</strong>
          <p>Applications not selected</p>
        </article>
      </section>

      <div className="dashboard-columns">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="eyebrow">YOUR ACTIVITY</p>
              <h2>Recent applications</h2>
            </div>
            <Link href="/applications">View all →</Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="dashboard-empty">
              <h3>Your journey starts here.</h3>
              <p>
                You haven't applied to any films yet.
                Explore projects and find your first opportunity.
              </p>
              <Link href="/discover">Explore films →</Link>
            </div>
          ) : (
            <div className="dashboard-application-list">
              {recentApplications.map((app) => (
                <Link
                  href={`/films/${app.filmId}`}
                  className="dashboard-application"
                  key={app.id}
                >
                  <div>
                    <h3>{app.filmTitle}</h3>
                    <p>{app.roleName}</p>
                    <span>
                      {app.submittedAt
                        ? new Date(app.submittedAt).toLocaleDateString()
                        : 'Application submitted'}
                    </span>
                  </div>

                  <span className={`status-${app.status.toLowerCase()}`}>
                    {app.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <aside className="dashboard-panel profile-progress-panel">
          <p className="eyebrow">YOUR PROFILE</p>
          <h2>Make your profile stand out.</h2>
          <div className="profile-progress-number">
            {profileProgress}%
          </div>
          <div
            className="profile-progress-track"
            role="progressbar"
            aria-label="Profile completion"
            aria-valuenow={profileProgress}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div style={{ width: `${profileProgress}%` }} />
          </div>
          <p>
            {profileProgress === 100
              ? 'Your profile has all the main details.'
              : 'Complete more profile details to introduce yourself to filmmakers.'}
          </p>
          {missingFields.length > 0 && (
            <p className="profile-missing">
              Still to add: {missingFields.join(', ')}.
            </p>
          )}
          <Link href="/profile">Edit my profile →</Link>
        </aside>
      </div>

      <section className="dashboard-accepted">
        <div className="dashboard-panel-heading">
          <div>
            <p className="eyebrow">GOOD NEWS</p>
            <h2>Your accepted roles</h2>
          </div>
        </div>

        {accepted.length === 0 ? (
          <div className="dashboard-empty">
            <h3>Your next role is out there.</h3>
            <p>
              When a filmmaker accepts your application,
              the project will appear here.
            </p>
          </div>
        ) : (
          <div className="accepted-grid">
            {accepted.map((app) => (
              <article className="accepted-card" key={app.id}>
                <span className="accepted-mark">
                  <span aria-hidden="true">✓</span> ACCEPTED
                </span>
                <h3>{app.filmTitle}</h3>
                <p>{app.roleName}</p>
                <Link href={`/films/${app.filmId}`}>
                  View project →
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
