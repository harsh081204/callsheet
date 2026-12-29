'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    useFilms,
    useContributor,
    filled,
    CONTRIBUTOR_ROLES,
    getOpportunityMatch,
} from '@/lib/store';

export default function DiscoverPage() {
    const { films, ready: filmsReady } = useFilms();
    const {
        contributor,
        ready: profileReady,
        updateContributor,
    } = useContributor();

    const [search, setSearch] = useState('');
    const [selectedRole, setSelectedRole] = useState('All roles');
    const [activeView, setActiveView] = useState('All opportunities');

    const savedFilmIds = useMemo(
        () => contributor.savedFilmIds || [],
        [contributor.savedFilmIds]
    );
    const contributorRoles = useMemo(
        () => contributor.roles || [],
        [contributor.roles]
    );

    const opportunities = useMemo(() => {
        return (films || []).flatMap((film) =>
            (film.roles || []).map((role) => {
                const accepted = filled(film, role);
                const total = Number(role.count) || 0;
                const match = getOpportunityMatch(contributor, film, role);

                return {
                    ...role,
                    film,
                    accepted,
                    openings: Math.max(0, total - accepted),
                    match,
                };
            }).filter((role) => role.openings > 0)
        );
    }, [films, contributor]);

    const viewCounts = useMemo(() => {
        const recommended = opportunities.filter(
            (role) => role.match.isRecommended
        ).length;

        const saved = opportunities.filter((role) =>
            savedFilmIds.includes(role.film.id)
        ).length;

        return {
            Recommended: recommended,
            'Saved films': saved,
            'All opportunities': opportunities.length,
        };
    }, [opportunities, savedFilmIds]);

    const filteredOpportunities = useMemo(() => {
        const query = search.trim().toLowerCase();

        const filtered = opportunities.filter((role) => {
            const matchesRole =
                selectedRole === 'All roles' ||
                role.name.toLowerCase() === selectedRole.toLowerCase();

            const searchText = [
                role.film.title,
                role.film.genre,
                role.film.format,
                role.film.city,
                role.name,
                role.description,
                role.film.logline,
                role.film.camera,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            const matchesSearch = searchText.includes(query);
            const isSaved = savedFilmIds.includes(role.film.id);

            const matchesView =
                activeView === 'All opportunities' ||
                (activeView === 'Saved films' && isSaved) ||
                (activeView === 'Recommended' && role.match.isRecommended);

            return matchesRole && matchesSearch && matchesView;
        });

        if (activeView === 'Recommended') {
            filtered.sort((a, b) => b.match.score - a.match.score);
        }

        return filtered;
    }, [
        opportunities,
        selectedRole,
        search,
        activeView,
        savedFilmIds,
    ]);

    const hasMatchingInformation =
        contributorRoles.length > 0 ||
        Boolean(contributor.skills?.trim()) ||
        Boolean(contributor.location?.trim());

    const roleConflictsWithRecommended =
        activeView === 'Recommended' &&
        selectedRole !== 'All roles' &&
        contributorRoles.length > 0 &&
        !contributorRoles.some(
            (profileRole) =>
                profileRole.toLowerCase() === selectedRole.toLowerCase()
        );

    function toggleSaved(filmId) {
        const current = contributor.savedFilmIds || [];

        const next = current.includes(filmId)
            ? current.filter((id) => id !== filmId)
            : [...current, filmId];

        updateContributor({ savedFilmIds: next });
    }

    if (!filmsReady || !profileReady) {
        return (
            <div className="discover-page loading-state">
                Loading opportunities...
            </div>
        );
    }

    return (
        <div className="discover-page">
            <section className="discover-hero">
                <p className="eyebrow">FIND YOUR NEXT PROJECT</p>
                <h1>Discover films.<br />Find your people.</h1>
                <p>
                    Find filmmaking opportunities that suit your interests,
                    abilities and creative ambitions.
                </p>

                <div className="discover-actions">
                    <Link href="/profile" className="btn">
                        Edit your profile
                    </Link>
                </div>
            </section>

            <section className="discover-controls">
                <label className="discover-search">
                    <span>Search projects</span>
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search titles, genres, cities or roles..."
                    />
                </label>

                <label className="discover-filter">
                    <span>Looking for a role?</span>
                    <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                    >
                        <option>All roles</option>
                        {CONTRIBUTOR_ROLES.map((role) => (
                            <option key={role}>{role}</option>
                        ))}
                    </select>
                </label>
            </section>

            <section className="discover-personal">
                <div
                    className="discover-view-tabs"
                    role="group"
                    aria-label="Filter opportunities by view"
                >
                    {[
                        'Recommended',
                        'Saved films',
                        'All opportunities',
                    ].map((view) => (
                        <button
                            type="button"
                            key={view}
                            className={`discover-tab ${activeView === view ? 'active' : ''}`}
                            aria-pressed={activeView === view}
                            onClick={() => setActiveView(view)}
                        >
                            {view} ({viewCounts[view]})
                        </button>
                    ))}
                </div>

                {activeView === 'Recommended' && !hasMatchingInformation && (
                    <div className="discover-tip">
                        <strong>Let's improve your recommendations.</strong>
                        <p>
                            Add your roles, skills and location to your profile
                            so we can find more relevant projects.
                        </p>
                        <Link href="/profile">Complete your profile →</Link>
                    </div>
                )}

                <div className="discover-results-heading">
                    <div>
                        <p className="eyebrow">
                            {activeView === 'Recommended'
                                ? 'PERSONALIZED MATCHES'
                                : activeView === 'Saved films'
                                    ? 'YOUR SHORTLIST'
                                    : 'OPEN OPPORTUNITIES'}
                        </p>
                        <h2>
                            {activeView === 'Recommended'
                                ? 'Recommended for you'
                                : activeView === 'Saved films'
                                    ? 'Films you saved'
                                    : 'Projects looking for people'}
                        </h2>
                    </div>

                    <span className="discover-count">
                        {filteredOpportunities.length} open{' '}
                        {filteredOpportunities.length === 1 ? 'role' : 'roles'}
                    </span>
                </div>

                {!films.length ? (
                    <div className="discover-empty">
                        <h3>No films have been posted yet.</h3>
                        <p>
                            New filmmaking opportunities will appear here
                            when directors publish their projects.
                        </p>
                    </div>
                ) : filteredOpportunities.length === 0 ? (
                    <div className="discover-empty">
                        <h3>
                            {activeView === 'Saved films' && savedFilmIds.length === 0
                                ? 'You have not saved any films yet.'
                                : activeView === 'Saved films'
                                    ? 'No saved opportunities found.'
                                    : roleConflictsWithRecommended
                                        ? `"${selectedRole}" is not in your profile roles.`
                                        : activeView === 'Recommended'
                                            ? 'No strong recommendations yet.'
                                            : 'No matching opportunities found.'}
                        </h3>
                        <p>
                            {activeView === 'Saved films' && savedFilmIds.length === 0
                                ? 'Click Save film on any project to shortlist it here.'
                                : roleConflictsWithRecommended
                                    ? 'Switch the role filter to All roles or explore All opportunities to see more matches.'
                                    : 'Try changing your filters or exploring all opportunities.'}
                        </p>
                        <button
                            type="button"
                            className="btn"
                            onClick={() => {
                                setSearch('');
                                setSelectedRole('All roles');
                                setActiveView('All opportunities');
                            }}
                        >
                            Show all opportunities
                        </button>
                    </div>
                ) : (
                    <div className="opportunity-grid">
                        {filteredOpportunities.map((role) => {
                            const isSaved = savedFilmIds.includes(role.film.id);
                            const workMode = role.workMode || role.film.workMode || 'Not specified';

                            return (
                                <article
                                    className="opportunity-card"
                                    key={`${role.film.id}-${role.id}`}
                                >
                                    <div className="opportunity-topline">
                                        <span className="opportunity-tag">
                                            {role.film.format || 'Film project'}
                                        </span>

                                        <span className="open-label">
                                            {role.openings}{' '}
                                            {role.openings === 1 ? 'opening' : 'openings'}
                                        </span>
                                    </div>

                                    {activeView === 'Recommended' && (
                                        <div className="match-score">
                                            <span>PROFILE MATCH</span>
                                            <div className="match-score-meta">
                                                <strong>{role.match.score}%</strong>
                                                <small>
                                                    {role.match.matched}/{role.match.checked} factors matched
                                                </small>
                                            </div>
                                        </div>
                                    )}

                                    <h3>{role.film.title || 'Untitled film'}</h3>

                                    <p className="opportunity-meta">
                                        {[
                                            role.film.genre,
                                            role.film.city,
                                            role.film.stage,
                                        ].filter(Boolean).join(' · ') || 'Independent project'}
                                    </p>

                                    <div className="opportunity-role">
                                        <span>LOOKING FOR</span>
                                        <strong>{role.name}</strong>

                                        {role.description && <p>{role.description}</p>}

                                        <p>
                                            {role.experienceRequirement &&
                                                role.experienceRequirement !== 'Any experience'
                                                ? `Experience: ${role.experienceRequirement}`
                                                : 'All experience levels welcome'}
                                        </p>

                                        <p>Work mode: {workMode}</p>
                                    </div>

                                    {activeView === 'Recommended' && (
                                        <div className="match-reasons">
                                            <strong>Why this matches</strong>

                                            {role.match.factors.length ? (
                                                role.match.factors.map((factor) => (
                                                    <p key={factor.name}>
                                                        <span aria-hidden="true">
                                                            {factor.score >= 70 ? '✓' : '•'}
                                                        </span>
                                                        {factor.reason}
                                                    </p>
                                                ))
                                            ) : (
                                                <p>Add more profile information for a better match.</p>
                                            )}

                                            <small>
                                                Based on {role.match.checked} available matching
                                                {role.match.checked === 1 ? ' factor' : ' factors'}.
                                            </small>
                                        </div>
                                    )}

                                    <div className="opportunity-bottom">
                                        <span>
                                            {role.accepted} of {role.count} filled
                                            {' · '}{role.pay || 'Pay not specified'}
                                        </span>
                                    </div>

                                    <div className="opportunity-links">
                                        <Link href={`/films/${role.film.id}?view=contributor`}>
                                            View project
                                        </Link>

                                        <Link
                                            href={`/films/${role.film.id}/apply/${role.id}`}
                                            className="apply-link"
                                        >
                                            Apply →
                                        </Link>

                                        <button
                                            type="button"
                                            className={`opportunity-save ${isSaved ? 'saved' : ''}`}
                                            aria-pressed={isSaved}
                                            aria-label={
                                                isSaved
                                                    ? `Remove ${role.film.title || 'Untitled film'} from saved films`
                                                    : `Save ${role.film.title || 'Untitled film'}`
                                            }
                                            title="Saves this film project across all its open roles"
                                            onClick={() => toggleSaved(role.film.id)}
                                        >
                                            <span aria-hidden="true">{isSaved ? '♥' : '♡'}</span>{' '}
                                            {isSaved ? 'Saved' : 'Save film'}
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
