
'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useFilms, progress } from '@/lib/store';

export default function Dashboard() {
  const { films, ready } = useFilms();

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');

  const safeFilms = films || [];

  const stages = useMemo(() => {
    return [
      'All',
      ...new Set(
        safeFilms
          .map((film) => film.stage)
          .filter(Boolean)
      ),
    ];
  }, [safeFilms]);

  const filteredFilms = useMemo(() => {
    const query = search.toLowerCase().trim();

    return safeFilms.filter((film) => {
      const matchesSearch = [
        film.title,
        film.genre,
        film.stage,
        film.format,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query);

      const matchesStage =
        stageFilter === 'All' || film.stage === stageFilter;

      return matchesSearch && matchesStage;
    });
  }, [safeFilms, search, stageFilter]);

  const stats = useMemo(() => {
    let totalHave = 0;
    let totalNeed = 0;
    let waiting = 0;

    safeFilms.forEach((film) => {
      const result = progress(film);

      totalHave += Number(result.have) || 0;
      totalNeed += Number(result.need) || 0;

      waiting += (film.applicants || []).filter(
        (applicant) => applicant.status === 'Waiting'
      ).length;
    });

    return {
      films: safeFilms.length,
      filled: totalHave,
      positions: totalNeed,
      waiting,
    };
  }, [safeFilms]);

  if (!ready) {
    return (
      <div className="loading-state">
        <p>Preparing your filmmaking workspace...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* WELCOME SECTION */}

      <section className="welcome">
        <div className="welcome-decoration" aria-hidden="true">◉</div>

        <div className="welcome-content">
          <span className="eyebrow">
            YOUR FILMMAKING WORKSPACE
          </span>

          <h1 className="display-heading">
            Every great film starts with an idea.
          </h1>

          <p>
            Have a story to tell? Find the people who believe
            in your vision. Build your team, bring your ideas
            to life and make something worth watching.
          </p>

          <div className="welcome-actions">
            <Link
              href="/films/new"
              className="btn btn-primary"
            >
              + Start a new film
            </Link>

            <Link
              href="/discover"
              className="btn"
            >
              Discover films →
            </Link>
          </div>
        </div>
      </section>


      {/* STATISTICS */}

      <section className="section">
        <div className="section-heading">
          <div>
            <h2>Your overview</h2>
            <p className="section-description">
              A snapshot of your filmmaking journey.
            </p>
          </div>
        </div>

        <div className="stats-grid">

          <div className="stat-card">
            <span className="stat-label">
              Film projects
            </span>

            <strong className="stat-number">
              {stats.films}
            </strong>

            <span className="stat-note">
              Your creative ideas
            </span>
          </div>

          <div className="stat-card">
            <span className="stat-label">
              Crew positions filled
            </span>

            <strong className="stat-number">
              {stats.filled}
            </strong>

            <span className="stat-note">
              Across all your projects
            </span>
          </div>

          <div className="stat-card">
            <span className="stat-label">
              People interested
            </span>

            <strong className="stat-number">
              {stats.waiting}
            </strong>

            <span className="stat-note">
              Waiting for your response
            </span>
          </div>

          <div className="stat-card">
            <span className="stat-label">
              Open positions
            </span>

            <strong className="stat-number">
              {Math.max(0, stats.positions - stats.filled)}
            </strong>

            <span className="stat-note">
              Remaining crew requirements
            </span>
          </div>

        </div>
      </section>


      {/* FILM PROJECTS */}

      <section className="section">

        <div className="section-heading">
          <div>
            <h2>Your film projects</h2>
            <p className="section-description">
              Ideas become films when people come together.
            </p>
          </div>

          <Link
            href="/films/new"
            className="btn btn-small"
          >
            + Add project
          </Link>
        </div>


        {/* SEARCH AND FILTER */}

        {safeFilms.length > 0 && (
          <div className="filter-bar">

            <div className="search-input">
              <input
                type="search"
                placeholder="Search your films..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search film projects"
              />
            </div>

            <select
              className="filter-select"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              aria-label="Filter films by stage"
            >
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage === 'All' ? 'All stages' : stage}
                </option>
              ))}
            </select>

          </div>
        )}


        {/* EMPTY STATE */}

        {safeFilms.length === 0 && (
          <div className="empty-state">

            <div className="empty-icon" aria-hidden="true">
              ◉
            </div>

            <h3>Your first film starts here.</h3>

            <p>
              Every filmmaker starts with an idea.
              Tell us the story you want to create,
              the people you need and how you imagine
              bringing it to life.
            </p>

            <Link
              href="/films/new"
              className="btn btn-primary"
            >
              Create your first film →
            </Link>

          </div>
        )}


        {/* NO SEARCH RESULTS */}

        {safeFilms.length > 0 && filteredFilms.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">
              ⌕
            </div>

            <h3>No films found.</h3>

            <p>
              Try another search term or select a different
              production stage.
            </p>

            <button
              className="btn"
              onClick={() => {
                setSearch('');
                setStageFilter('All');
              }}
            >
              Clear filters
            </button>
          </div>
        )}


        {/* PROJECT CARDS */}

        {filteredFilms.length > 0 && (
          <div className="project-grid">

            {filteredFilms.map((film) => {
              const result = progress(film);

              const have = Number(result.have) || 0;
              const need = Number(result.need) || 0;

              const waiting = (film.applicants || []).filter(
                (applicant) => applicant.status === 'Waiting'
              ).length;

              const percentage = need > 0
                ? Math.min(100, (have / need) * 100)
                : 0;

              return (
                <Link
                  key={film.id}
                  href={`/films/${film.id}`}
                  className="project-card"
                >

                  <div className="project-top">

                    <div className="project-icon" aria-hidden="true">
                      🎬
                    </div>

                    <span className="tag tag-active">
                      {film.stage || 'In development'}
                    </span>

                  </div>

                  <h3>{film.title}</h3>

                  <p className="project-meta">
                    {film.format || 'Film'} 
                    {' · '}
                    {film.genre || 'Genre not specified'}
                  </p>

                  <div className="project-divider" />

                  <div className="progress-info">
                    <span>Crew recruitment</span>

                    <strong>
                      {Math.round(percentage)}%
                    </strong>
                  </div>

                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label={`Crew recruitment for ${film.title}`}
                    aria-valuenow={Math.round(percentage)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="progress-fill"
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>

                  <div className="project-footer">
                    <span>
                      {have} / {need} positions filled
                    </span>

                    <span>
                      {waiting > 0
                        ? `${waiting} waiting`
                        : 'No pending applications'}
                    </span>
                  </div>

                </Link>
              );
            })}

          </div>
        )}

      </section>


      {/* BOTTOM CALL TO ACTION */}

      <section className="section">
        <div className="section-heading">
          <div>
            <h2>Have a vision?</h2>
            <p className="section-description">
              Your next film could start with the right collaborator.
            </p>
          </div>
        </div>

        <div className="project-card">
          <h3>Don't wait for the perfect budget or perfect team.</h3>

          <p className="muted">
            Share your film idea, find people who believe in it
            and start building something together.
          </p>

          <Link
            href="/films/new"
            className="btn btn-primary"
          >
            Bring your idea to life →
          </Link>
        </div>
      </section>

    </div>
  );
}
