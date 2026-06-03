import { Card } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

export default function WhyThisPlan({ reasoning }) {
  if (!reasoning) return null;

  const points = reasoning.split('\n').filter(Boolean).map(p => p.replace(/^[•\-]\s*/, ''));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card className="p-6 rounded-2xl border-border bg-primary/5">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-5 h-5 text-primary" />
          <h3 className="font-display text-lg font-bold">Why This Plan?</h3>
        </div>
        <ul className="space-y-2">
          {points.map((point, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="text-primary mt-0.5">•</span>
              {point}
            </li>
          ))}
        </ul>
      </Card>
    </motion.div>
  );
}