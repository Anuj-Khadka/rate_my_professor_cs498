import { ProfessorAggregate, Review } from "@/lib/types";

export function computeProfessorAggregate(reviews: Review[]): ProfessorAggregate {
  const activeReviews = reviews.filter((review) => !review.isDeleted);
  const totalReviews = activeReviews.length;
  const histogram: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  if (totalReviews === 0) {
    return {
      averageRating: 0,
      averageDifficulty: 0,
      wouldTakeAgainPercent: 0,
      totalReviews,
      histogram
    };
  }

  let ratingSum = 0;
  let difficultySum = 0;
  let wouldTakeAgainCount = 0;

  for (const review of activeReviews) {
    ratingSum += review.overallRating;
    difficultySum += review.difficulty;
    if (review.wouldTakeAgain) {
      wouldTakeAgainCount += 1;
    }
    histogram[review.overallRating] += 1;
  }

  return {
    averageRating: Number((ratingSum / totalReviews).toFixed(2)),
    averageDifficulty: Number((difficultySum / totalReviews).toFixed(2)),
    wouldTakeAgainPercent: Math.round((wouldTakeAgainCount / totalReviews) * 100),
    totalReviews,
    histogram
  };
}