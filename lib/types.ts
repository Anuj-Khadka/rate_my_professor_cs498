export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  createdAt: Date;
};

export type Professor = {
  id: string;
  name: string;
  department: string;
  university: string;
  createdAt: Date;
};

export type Review = {
  id: string;
  professorId: string;
  userId: string;
  overallRating: number;
  difficulty: number;
  wouldTakeAgain: boolean;
  courseCode: string | null;
  grade: string | null;
  tags: string[];
  reviewText: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
};

export type ReviewReport = {
  id: string;
  reviewId: string;
  professorId: string;
  reporterUserId: string;
  reason: string;
  details: string | null;
  createdAt: Date;
};

export type ProfessorAggregate = {
  averageRating: number;
  averageDifficulty: number;
  wouldTakeAgainPercent: number;
  totalReviews: number;
  histogram: Record<number, number>;
};