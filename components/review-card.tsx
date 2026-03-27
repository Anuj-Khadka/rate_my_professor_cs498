"use client";

import { Review } from "@/lib/types";
import { RatingStars } from "@/components/rating-stars";
import { useAuth } from "@/components/auth-provider";
import { createReport } from "@/lib/firestore";
import { useToast } from "@/components/toast-provider";

type Props = {
  review: Review;
};

export function ReviewCard({ review }: Props) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const handleReport = async () => {
    if (!user) {
      showToast("Please log in to report reviews", "error");
      return;
    }

    const reason = window.prompt("Reason for report (required):", "Inappropriate content");
    if (!reason) {
      return;
    }
    const details = window.prompt("Additional details (optional):", "");

    try {
      await createReport({
        reviewId: review.id,
        professorId: review.professorId,
        reporterUserId: user.uid,
        reason,
        details: details || null
      });
      showToast("Report submitted");
    } catch {
      showToast("Could not submit report", "error");
    }
  };

  if (review.isDeleted) {
    return (
      <article className="rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-500">This review has been deleted.</p>
      </article>
    );
  }

  return (
    <article className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <RatingStars rating={review.overallRating} />
        <p className="text-sm text-gray-500">{review.createdAt.toLocaleDateString()}</p>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-sm text-gray-600">
        <span>Difficulty: {review.difficulty}/5</span>
        <span>•</span>
        <span>{review.wouldTakeAgain ? "Would take again" : "Would not take again"}</span>
        {review.courseCode && (
          <>
            <span>•</span>
            <span>Course: {review.courseCode}</span>
          </>
        )}
        {review.grade && (
          <>
            <span>•</span>
            <span>Grade: {review.grade}</span>
          </>
        )}
      </div>
      {review.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
              {tag}
            </span>
          ))}
        </div>
      )}
      <p className="mt-3 whitespace-pre-wrap text-sm text-gray-800">{review.reviewText}</p>
      <div className="mt-3">
        <button onClick={handleReport} className="text-sm text-red-600 hover:text-red-800">
          Report review
        </button>
      </div>
    </article>
  );
}