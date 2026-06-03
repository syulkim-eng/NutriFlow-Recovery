import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const scores = [
  { label: 'Protein Goal', key: 'protein', color: 'bg-blue-500' },
  { label: 'Fiber Goal', key: 'fiber', color: 'bg-green-500' },
  { label: 'Cholesterol-Friendly', key: 'cholesterol', color: 'bg-pink-500' },
  { label: 'Gut Health', key: 'gut', color: 'bg-purple-500' },
  { label: 'Food Waste Reduced', key: 'waste', color: 'bg-amber-500' },
];

export default function WeeklyScores({ data }) {
  return (
    <Card className="p-6 rounded-2xl">
      <h3 className="font-display text-lg font-bold mb-5">This Week's Scores</h3>
      <div className="space-y-4">
        {scores.map(({ label, key, color }) => {
          const value = data?.[key] || 0;
          return (
            <div key={key}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-sm font-medium">{label}</span>
                <span className="text-sm font-bold">{value}%</span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-700", color)}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}