"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Histogram } from "@/components/histogram";
import { RatingStars } from "@/components/rating-stars";
import { ReviewCard } from "@/components/review-card";
import { useAuth } from "@/components/auth-provider";
import { getProfessorById, getReviewsByProfessorId } from "@/lib/firestore";
import { Professor, Review } from "@/lib/types";
import { computeProfessorAggregate } from "@/lib/reviews";

const PAGE_SIZE = 10;

export default function ProfessorPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [professor, setProfessor] = useState<Professor | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function loadData() {
      if (!params.id) return;
      setLoading(true);
      const [professorResult, reviewsResult] = await Promise.all([
        getProfessorById(params.id),
        getReviewsByProfessorId(params.id)
      ]);
      setProfessor(professorResult);
      setReviews(reviewsResult.filter((review) => !review.isDeleted));
      setLoading(false);
    }

    loadData();
  }, [params.id]);

  const aggregate = useMemo(() => computeProfessorAggregate(reviews), [reviews]);

  const totalPages = Math.max(1, Math.ceil(reviews.length / PAGE_SIZE));
  const paginatedReviews = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return reviews.slice(start, start + PAGE_SIZE);
  }, [reviews, page]);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!professor) {
    return <p>Professor not found.</p>;
  }

  return (
    <section className="space-y-6">
      <div className="rounded-lg border bg-white p-5 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">{professor.name}</h1>
        <p className="text-gray-600">{professor.department}</p>
        <p className="text-gray-500">{professor.university}</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded border p-3">
            <p className="text-sm text-gray-500">Average Rating</p>
            <RatingStars rating={aggregate.averageRating} />
          </div>
          <div className="rounded border p-3">
            <p className="text-sm text-gray-500">Average Difficulty</p>
            <p className="text-2xl font-semibold">{aggregate.averageDifficulty.toFixed(1)}</p>
          </div>
          <div className="rounded border p-3">
            <p className="text-sm text-gray-500">Would Take Again</p>
            <p className="text-2xl font-semibold">{aggregate.wouldTakeAgainPercent}%</p>
          </div>
          <div className="rounded border p-3">
            <p className="text-sm text-gray-500">Total Reviews</p>
            <p className="text-2xl font-semibold">{aggregate.totalReviews}</p>
          </div>
        </div>

        <div className="mt-5">
          <h2 className="mb-2 text-lg font-semibold">Rating Histogram</h2>
          <Histogram histogram={aggregate.histogram} />
        </div>

        {user && (
          <div className="mt-5">
            <Link href={`/review/new?professorId=${professor.id}`} className="inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
              Write a review
            </Link>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl font-semibold text-gray-900">Reviews</h2>
        {paginatedReviews.length === 0 ? (
          <p className="text-gray-600">No reviews yet. Be the first to write one.</p>
        ) : (
          <>
            {paginatedReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
            <div className="flex items-center justify-between">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded border px-3 py-1 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                className="rounded border px-3 py-1 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}