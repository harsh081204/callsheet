
'use client';

import Link from 'next/link';
import {
  useFilms,
  useContributor,
  getRoleName,
  isMyApplication,
} from '@/lib/store';

export default function ApplicationsPage() {
  const { films, ready: filmsReady } = useFilms();
  const { contributor, ready: profileReady } = useContributor();

  if (!filmsReady || !profileReady) {
    return <div className="applications-page loading-state">Loading applications...</div>;
  }

  const applications = (films || []).flatMap((film) =>
    (film.applicants || [])
      .filter((applicant) => isMyApplication(applicant, contributor))
      .map((applicant) => ({
        ...applicant,
        filmTitle: film.title,
        filmId: film.id,
        roleName: getRoleName(film, applicant.roleId),
      }))
  );

  return (
    <div className="applications-page">
      <p className="eyebrow">YOUR FILM JOURNEY</p>
      <h1>My applications</h1>
      <p className="muted">
        Keep track of the opportunities you've applied for.
      </p>

      {!contributor.name ? (
        <section className="card">
          <h2>Complete your profile first</h2>
          <p>Create your contributor profile before applying for films.</p>
          <Link href="/profile" className="btn btn-primary">Build my profile →</Link>
        </section>
      ) : applications.length === 0 ? (
        <section className="card">
          <h2>No applications yet</h2>
          <p>
            Your applications will appear here when you apply
            for film roles.
          </p>
          <Link href="/discover" className="btn btn-primary">Discover films →</Link>
        </section>
      ) : (
        <div className="applications-list">
          {applications.map((application) => (
            <article
              className="application-card"
              key={application.id}
            >
              <div>
                <span className="eyebrow">FILM PROJECT</span>
                <h2>{application.filmTitle}</h2>
                <p className="muted">
                  Applied as: {application.roleName}
                </p>
                <p>{application.note}</p>
              </div>

              <div className="application-status">
                <span className={`status-${application.status.toLowerCase()}`}>
                  {application.status}
                </span>
                <Link href={`/films/${application.filmId}?view=contributor`}>
                  View project →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
