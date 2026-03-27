type Props = {
  histogram: Record<number, number>;
};

export function Histogram({ histogram }: Props) {
  const maxValue = Math.max(...Object.values(histogram), 1);

  return (
    <div className="space-y-2">
      {[5, 4, 3, 2, 1].map((rating) => {
        const value = histogram[rating] ?? 0;
        const widthPercent = Math.round((value / maxValue) * 100);

        return (
          <div key={rating} className="flex items-center gap-2">
            <span className="w-8 text-sm text-gray-600">{rating}★</span>
            <div className="h-3 flex-1 rounded bg-gray-200">
              <div className="h-3 rounded bg-blue-500" style={{ width: `${widthPercent}%` }} />
            </div>
            <span className="w-8 text-right text-sm text-gray-600">{value}</span>
          </div>
        );
      })}
    </div>
  );
}