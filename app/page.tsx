"use client";

import { useEffect, useMemo, useState } from "react";
import { ProfessorCard } from "@/components/professor-card";
import { getProfessors, getReviewsByProfessorId } from "@/lib/firestore";
import { Professor } from "@/lib/types";
import { computeProfessorAggregate } from "@/lib/reviews";

type ProfessorWithStats = {
  professor: Professor;
  avgRating: number;
  reviewCount: number;
};

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [professorStats, setProfessorStats] = useState<ProfessorWithStats[]>([]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const professors = await getProfessors();
      const stats = await Promise.all(
        professors.map(async (professor) => {
          const reviews = await getReviewsByProfessorId(professor.id);
          const aggregate = computeProfessorAggregate(reviews);
          return {
            professor,
            avgRating: aggregate.averageRating,
            reviewCount: aggregate.totalReviews
          };
        })
      );
      setProfessorStats(stats);
      setLoading(false);
    }

    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return professorStats;
    return professorStats.filter((item) => {
      return item.professor.name.toLowerCase().includes(q) || item.professor.department.toLowerCase().includes(q);
    });
  }, [search, professorStats]);

  const topRated = useMemo(() => {
    return [...filtered]
      .filter((item) => item.reviewCount > 0)
      .sort((a, b) => b.avgRating - a.avgRating)
      .slice(0, 6);
  }, [filtered]);

  const mostReviewed = useMemo(() => {
    return [...filtered].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 6);
  }, [filtered]);

  return (
    <section className="space-y-8">
      <div className="rounded-lg border bg-white p-5 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">Find and Rate Professors</h1>
        <p className="mt-1 text-gray-600">Search by professor name or department.</p>
        <input
          type="text"
          placeholder="Search professors or departments..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mt-4 w-full rounded border px-3 py-2"
        />
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div>
            <h2 className="mb-3 text-2xl font-semibold text-gray-900">Top Rated</h2>
            {topRated.length === 0 ? (
              <p className="text-gray-600">No rated professors yet.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {topRated.map((item) => (
                  <ProfessorCard key={item.professor.id} professor={item.professor} averageRating={item.avgRating} reviewCount={item.reviewCount} />
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-semibold text-gray-900">Most Reviewed</h2>
            {mostReviewed.length === 0 ? (
              <p className="text-gray-600">No reviews yet.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {mostReviewed.map((item) => (
                  <ProfessorCard key={item.professor.id} professor={item.professor} averageRating={item.avgRating} reviewCount={item.reviewCount} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}