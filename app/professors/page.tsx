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

export default function ProfessorsPage() {
  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState("all");
  const [minRating, setMinRating] = useState("0");
  const [sortBy, setSortBy] = useState("rating");
  const [items, setItems] = useState<ProfessorWithStats[]>([]);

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
      setItems(stats);
      setLoading(false);
    }

    loadData();
  }, []);

  const departments = useMemo(() => {
    const list = Array.from(new Set(items.map((item) => item.professor.department)));
    list.sort();
    return list;
  }, [items]);

  const filtered = useMemo(() => {
    const selectedMinRating = Number(minRating);
    let result = [...items];

    if (department !== "all") {
      result = result.filter((item) => item.professor.department === department);
    }

    result = result.filter((item) => item.avgRating >= selectedMinRating);

    result.sort((a, b) => {
      if (sortBy === "rating") return b.avgRating - a.avgRating;
      if (sortBy === "reviews") return b.reviewCount - a.reviewCount;
      return a.professor.name.localeCompare(b.professor.name);
    });

    return result;
  }, [items, department, minRating, sortBy]);

  return (
    <section className="space-y-5">
      <h1 className="text-3xl font-bold text-gray-900">Professor Directory</h1>

      <div className="grid gap-3 rounded-lg border bg-white p-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Department</label>
          <select value={department} onChange={(event) => setDepartment(event.target.value)} className="w-full rounded border px-3 py-2">
            <option value="all">All Departments</option>
            {departments.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Minimum Rating</label>
          <select value={minRating} onChange={(event) => setMinRating(event.target.value)} className="w-full rounded border px-3 py-2">
            <option value="0">Any</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5 only</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Sort By</label>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="w-full rounded border px-3 py-2">
            <option value="rating">Rating</option>
            <option value="reviews">Reviews</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-gray-600">No professors match the selected filters.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <ProfessorCard key={item.professor.id} professor={item.professor} averageRating={item.avgRating} reviewCount={item.reviewCount} />
          ))}
        </div>
      )}
    </section>
  );
}