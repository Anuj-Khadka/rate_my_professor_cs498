import Link from "next/link";
import { Professor } from "@/lib/types";
import { RatingStars } from "@/components/rating-stars";

type Props = {
  professor: Professor;
  averageRating: number;
  reviewCount: number;
};

export function ProfessorCard({ professor, averageRating, reviewCount }: Props) {
  return (
    <Link href={`/professor/${professor.id}`} className="block rounded-lg border bg-white p-4 shadow-sm hover:shadow">
      <h3 className="text-lg font-semibold text-gray-900">{professor.name}</h3>
      <p className="text-sm text-gray-600">{professor.department}</p>
      <p className="text-sm text-gray-500">{professor.university}</p>
      <div className="mt-3 flex items-center justify-between">
        <RatingStars rating={averageRating} />
        <span className="text-sm text-gray-600">{reviewCount} reviews</span>
      </div>
    </Link>
  );
}