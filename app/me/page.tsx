"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast-provider";
import { getProfessors, getReviewsByUserId, softDeleteReview } from "@/lib/firestore";
import { Professor, Review } from "@/lib/types";
import { RatingStars } from "@/components/rating-stars";

export default function MePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }

    async function loadData() {
      if (!user) return;
      setPageLoading(true);
      const [userReviews, professorList] = await Promise.all([getReviewsByUserId(user.uid), getProfessors()]);
      setReviews(userReviews);
      setProfessors(professorList);
      setPageLoading(false);
    }

    loadData();
  }, [loading, user, router]);

  const professorMap = useMemo(() => {
    return new Map(professors.map((professor) => [professor.id, professor]));
  }, [professors]);

  const handleDelete = async (reviewId: string) => {
    try {
      await softDeleteReview(reviewId);
      setReviews((current) => current.map((review) => (review.id === reviewId ? { ...review, isDeleted: true } : review)));
      showToast("Review deleted");
    } catch {
      showToast("Could not delete review", "error");
    }
  };

  if (loading || !user || pageLoading) {
    return <p>Loading...</p>;
  }

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold">My Reviews</h1>

      {reviews.length === 0 ? (
        <p className="text-gray-600">You have not written any reviews yet.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => {
            const professor = professorMap.get(review.professorId);
            return (
              <article key={review.id} className="rounded-lg border bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">{professor?.name ?? "Unknown Professor"}</h2>
                    {professor && (
                      <p className="text-sm text-gray-600">
                        <Link href={`/professor/${professor.id}`}>View profile</Link>
                      </p>
                    )}
                  </div>
                  <RatingStars rating={review.overallRating} />
                </div>
                <p className="mt-2 text-sm text-gray-700">{review.reviewText}</p>
                <div className="mt-3 flex items-center gap-3">
                  <span className={`text-sm ${review.isDeleted ? "text-red-600" : "text-green-600"}`}>
                    {review.isDeleted ? "Deleted" : "Active"}
                  </span>
                  {!review.isDeleted && (
                    <button onClick={() => handleDelete(review.id)} className="text-sm text-red-600 hover:text-red-800">
                      Delete (soft)
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}