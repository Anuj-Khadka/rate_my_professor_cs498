import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Professor, Review, ReviewReport } from "@/lib/types";

function toDate(value: unknown): Date {
  if (value && typeof value === "object" && "toDate" in value && typeof (value as { toDate: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate();
  }
  return new Date();
}

export async function upsertUserProfile(uid: string, name: string, email: string) {
  await setDoc(
    doc(db, "users", uid),
    {
      name,
      email,
      createdAt: serverTimestamp()
    },
    { merge: true }
  );
}

export async function getProfessors(): Promise<Professor[]> {
  const snapshot = await getDocs(query(collection(db, "professors"), orderBy("name", "asc")));
  return snapshot.docs.map((document) => {
    const data = document.data();
    return {
      id: document.id,
      name: data.name,
      department: data.department,
      university: data.university,
      createdAt: toDate(data.createdAt)
    } as Professor;
  });
}

export async function getProfessorById(id: string): Promise<Professor | null> {
  const snapshot = await getDoc(doc(db, "professors", id));
  if (!snapshot.exists()) {
    return null;
  }
  const data = snapshot.data();
  return {
    id: snapshot.id,
    name: data.name,
    department: data.department,
    university: data.university,
    createdAt: toDate(data.createdAt)
  } as Professor;
}

export async function getReviewsByProfessorId(professorId: string): Promise<Review[]> {
  const snapshot = await getDocs(
    query(collection(db, "reviews"), where("professorId", "==", professorId), orderBy("createdAt", "desc"))
  );

  return snapshot.docs.map((document) => {
    const data = document.data();
    return {
      id: document.id,
      professorId: data.professorId,
      userId: data.userId,
      overallRating: data.overallRating,
      difficulty: data.difficulty,
      wouldTakeAgain: data.wouldTakeAgain,
      courseCode: data.courseCode ?? null,
      grade: data.grade ?? null,
      tags: data.tags ?? [],
      reviewText: data.reviewText,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
      isDeleted: Boolean(data.isDeleted)
    } as Review;
  });
}

export async function getReviewsByUserId(userId: string): Promise<Review[]> {
  const snapshot = await getDocs(query(collection(db, "reviews"), where("userId", "==", userId), orderBy("createdAt", "desc")));
  return snapshot.docs.map((document) => {
    const data = document.data();
    return {
      id: document.id,
      professorId: data.professorId,
      userId: data.userId,
      overallRating: data.overallRating,
      difficulty: data.difficulty,
      wouldTakeAgain: data.wouldTakeAgain,
      courseCode: data.courseCode ?? null,
      grade: data.grade ?? null,
      tags: data.tags ?? [],
      reviewText: data.reviewText,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
      isDeleted: Boolean(data.isDeleted)
    } as Review;
  });
}

export async function hasExistingReview(userId: string, professorId: string): Promise<boolean> {
  const snapshot = await getDocs(
    query(
      collection(db, "reviews"),
      where("userId", "==", userId),
      where("professorId", "==", professorId),
      where("isDeleted", "==", false)
    )
  );

  return !snapshot.empty;
}

type CreateReviewInput = {
  professorId: string;
  userId: string;
  overallRating: number;
  difficulty: number;
  wouldTakeAgain: boolean;
  courseCode: string | null;
  grade: string | null;
  tags: string[];
  reviewText: string;
};

export async function createReview(input: CreateReviewInput) {
  await addDoc(collection(db, "reviews"), {
    professorId: input.professorId,
    userId: input.userId,
    overallRating: input.overallRating,
    difficulty: input.difficulty,
    wouldTakeAgain: input.wouldTakeAgain,
    courseCode: input.courseCode,
    grade: input.grade,
    tags: input.tags,
    reviewText: input.reviewText,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    isDeleted: false
  });
}

export async function softDeleteReview(reviewId: string) {
  await updateDoc(doc(db, "reviews", reviewId), {
    isDeleted: true,
    updatedAt: serverTimestamp()
  });
}

type CreateReportInput = {
  reviewId: string;
  professorId: string;
  reporterUserId: string;
  reason: string;
  details: string | null;
};

export async function createReport(input: CreateReportInput) {
  await addDoc(collection(db, "reports"), {
    reviewId: input.reviewId,
    professorId: input.professorId,
    reporterUserId: input.reporterUserId,
    reason: input.reason,
    details: input.details,
    createdAt: serverTimestamp()
  });
}

export async function getReportsByUser(reporterUserId: string): Promise<ReviewReport[]> {
  const snapshot = await getDocs(query(collection(db, "reports"), where("reporterUserId", "==", reporterUserId), orderBy("createdAt", "desc")));

  return snapshot.docs.map((document) => {
    const data = document.data();
    return {
      id: document.id,
      reviewId: data.reviewId,
      professorId: data.professorId,
      reporterUserId: data.reporterUserId,
      reason: data.reason,
      details: data.details ?? null,
      createdAt: toDate(data.createdAt)
    } as ReviewReport;
  });
}