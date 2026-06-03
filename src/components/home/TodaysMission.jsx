import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Target } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TodaysMission({ missions, onToggle }) {
  if (!missions || missions.length === 0) return null;

  const completedCount = missions.filter(m => m.completed).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="p-6 rounded-2xl border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-accent" />
            <h3 className="font-display text-lg font-bold">Today's Mission</h3>
          </div>
          <span className="text-xs font-medium text-muted-foreground bg-secondary px-3 py-1 rounded-full">
            {completedCount}/{missions.length}
          </span>
        </div>

        <div className="space-y-3">
          {missions.map((mission, i) => (
            <label
              key={i}
              className="flex items-start gap-3 p-3 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer"
            >
              <Checkbox
                checked={mission.completed}
                onCheckedChange={() => onToggle(i)}
                className="mt-0.5"
              />
              <div className="flex-1">
                <p className={`text-sm font-medium ${mission.completed ? 'line-through text-muted-foreground' : ''}`}>
                  {mission.text}
                </p>
                {mission.priority === 'high' && (
                  <span className="text-[10px] text-accent font-semibold uppercase mt-1 inline-block">
                    Priority
                  </span>
                )}
              </div>
            </label>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}