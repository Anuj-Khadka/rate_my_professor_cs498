"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast-provider";
import { createReview, getProfessorById, hasExistingReview } from "@/lib/firestore";
import { sanitizeProfanity } from "@/lib/profanity";
import { Professor } from "@/lib/types";

const TAGS = ["Tough Grader", "Caring", "Inspirational", "Lots of Homework", "Clear Grading", "Participation Matters", "Test Heavy"];

export default function NewReviewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const professorId = useMemo(() => searchParams.get("professorId") ?? "", [searchParams]);

  const [professor, setProfessor] = useState<Professor | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [overallRating, setOverallRating] = useState(5);
  const [difficulty, setDifficulty] = useState(3);
  const [wouldTakeAgain, setWouldTakeAgain] = useState(true);
  const [courseCode, setCourseCode] = useState("");
  const [grade, setGrade] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [reviewText, setReviewText] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }

    async function loadProfessor() {
      if (!professorId) return;
      const foundProfessor = await getProfessorById(professorId);
      setProfessor(foundProfessor);
    }

    loadProfessor();
  }, [loading, user, router, professorId]);

  const handleTagToggle = (tag: string) => {
    setTags((current) => (current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) {
      showToast("Please login", "error");
      return;
    }

    if (!professorId) {
      showToast("Professor is required", "error");
      return;
    }

    if (reviewText.length < 20 || reviewText.length > 1000) {
      showToast("Review must be 20-1000 characters", "error");
      return;
    }

    setSubmitting(true);
    try {
      const exists = await hasExistingReview(user.uid, professorId);
      if (exists) {
        showToast("Only one active review per professor is allowed", "error");
        setSubmitting(false);
        return;
      }

      await createReview({
        professorId,
        userId: user.uid,
        overallRating,
        difficulty,
        wouldTakeAgain,
        courseCode: courseCode.trim() || null,
        grade: grade.trim() || null,
        tags,
        reviewText: sanitizeProfanity(reviewText.trim())
      });

      showToast("Review submitted");
      router.push(`/professor/${professorId}`);
    } catch {
      showToast("Could not submit review", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) {
    return <p>Loading...</p>;
  }

  if (!professorId || !professor) {
    return <p>Professor not found.</p>;
  }

  return (
    <section className="mx-auto max-w-2xl rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="text-3xl font-bold">Write a Review</h1>
      <p className="mt-1 text-gray-600">
        {professor.name} • {professor.department}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Overall Rating</label>
            <input type="range" min={1} max={5} value={overallRating} onChange={(event) => setOverallRating(Number(event.target.value))} className="w-full" />
            <p className="text-sm text-gray-600">{overallRating}/5</p>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Difficulty</label>
            <input type="range" min={1} max={5} value={difficulty} onChange={(event) => setDifficulty(Number(event.target.value))} className="w-full" />
            <p className="text-sm text-gray-600">{difficulty}/5</p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Would Take Again</label>
          <select value={wouldTakeAgain ? "yes" : "no"} onChange={(event) => setWouldTakeAgain(event.target.value === "yes")} className="w-full rounded border px-3 py-2">
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Course Code (optional)</label>
            <input value={courseCode} onChange={(event) => setCourseCode(event.target.value)} className="w-full rounded border px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Grade (optional)</label>
            <input value={grade} onChange={(event) => setGrade(event.target.value)} className="w-full rounded border px-3 py-2" />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Tags</label>
          <div className="flex flex-wrap gap-2">
            {TAGS.map((tag) => {
              const selected = tags.includes(tag);
              return (
                <button
                  type="button"
                  key={tag}
                  onClick={() => handleTagToggle(tag)}
                  className={`rounded-full border px-3 py-1 text-sm ${selected ? "border-blue-600 bg-blue-50 text-blue-700" : "border-gray-300"}`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Review Text</label>
          <textarea
            required
            minLength={20}
            maxLength={1000}
            rows={6}
            value={reviewText}
            onChange={(event) => setReviewText(event.target.value)}
            className="w-full rounded border px-3 py-2"
          />
          <p className="text-xs text-gray-500">{reviewText.length}/1000 characters</p>
        </div>

        <button type="submit" disabled={submitting} className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-60">
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </form>
    </section>
  );
}