
'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    useFilms,
    filled,
    CONTRIBUTOR_ROLES,
} from '@/lib/store';

export default function DiscoverPage() {
    const { films, ready } = useFilms();
    const [search, setSearch] = useState('');
    const [selectedRole, setSelectedRole] = useState('All roles');

    const opportunities = useMemo(() => {
        return (films || []).flatMap((film) => {
            const roles = (film.roles || []).map((role) => {
                const accepted = filled(film, role);
                const total = Number(role.count) || 0;

                return {
                    ...role,
                    film,
                    accepted,
                    openings: Math.max(0, total - accepted),
                };
            });

            return roles.filter((role) => {
                const hasOpening = role.openings > 0;

                const matchesRole =
                    selectedRole === 'All roles' ||
                    role.name === selectedRole;

                const text = [
                    film.title,
                    film.genre,
                    film.format,
                    role.name,
                    role.description,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();

                const matchesSearch = text.includes(
                    search.trim().toLowerCase()
                );

                return hasOpening && matchesRole && matchesSearch;
            });
        });
    }, [films, search, selectedRole]);

    if (!ready) {
        return <div className="discover-page loading-state">Loading opportunities...</div>;
    }

    return (
        <div className="discover-page">
            <section className="discover-hero">
                <p className="eyebrow">FIND YOUR NEXT PROJECT</p>
                <h1>Discover films.<br />Find your people.</h1>
                <p>
                    Explore independent film projects and find a place
                    where your skills, interests and creativity can contribute.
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
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search titles, genres or roles..."
                    />
                </label>

                <label className="discover-filter">
                    <span>Looking for a role?</span>
                    <select
                        value={selectedRole}
                        onChange={(event) => setSelectedRole(event.target.value)}
                    >
                        <option>All roles</option>
                        {CONTRIBUTOR_ROLES.map((role) => (
                            <option key={role}>{role}</option>
                        ))}
                    </select>
                </label>
            </section>

            <section className="discover-results">
                <div className="discover-results-heading">
                    <div>
                        <p className="eyebrow">OPEN OPPORTUNITIES</p>
                        <h2>Projects looking for people</h2>
                    </div>
                    <span className="discover-count">
                        {opportunities.length} open {opportunities.length === 1 ? 'role' : 'roles'}
                    </span>
                </div>

                {!films.length ? (
                    <div className="discover-empty">
                        <h3>No films have been posted yet.</h3>
                        <p>
                            When filmmakers create projects and add roles,
                            those opportunities will appear here.
                        </p>
                    </div>
                ) : opportunities.length === 0 ? (
                    <div className="discover-empty">
                        <h3>No matching opportunities found.</h3>
                        <p>
                            Try another role or search term.
                        </p>
                        <button
                            type="button"
                            className="btn"
                            onClick={() => {
                                setSearch('');
                                setSelectedRole('All roles');
                            }}
                        >
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <div className="opportunity-grid">
                        {opportunities.map((role) => (
                            <article
                                className="opportunity-card"
                                key={`${role.film.id}-${role.id}`}
                            >
                                <div className="opportunity-topline">
                                    <span className="opportunity-tag">
                                        {role.film.format || 'Film project'}
                                    </span>
                                    <span className="open-label">
                                        {role.openings} {role.openings === 1 ? 'opening' : 'openings'}
                                    </span>
                                </div>

                                <h3>{role.film.title || 'Untitled film'}</h3>

                                <p className="opportunity-meta">
                                    {[role.film.genre, role.film.stage]
                                        .filter(Boolean)
                                        .join(' · ') || 'Independent project'}
                                </p>

                                <div className="opportunity-role">
                                    <span>LOOKING FOR</span>
                                    <strong>{role.name}</strong>
                                    {role.description && (
                                        <p>{role.description}</p>
                                    )}
                                </div>

                                <div className="opportunity-bottom">
                                    <span>
                                        {role.accepted} of {role.count} filled
                                    </span>

                                    <div className="opportunity-links">
                                        <Link href={`/films/${role.film.id}`}>
                                            View project
                                        </Link>

                                        <Link
                                            href={`/films/${role.film.id}/apply/${role.id}`}
                                            className="apply-link"
                                        >
                                            Apply →
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
