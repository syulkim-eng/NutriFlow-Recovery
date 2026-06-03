import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

const SUPPLEMENTS = [
  { id: 'omega3',  name: 'Omega-3',         reason: 'Supports heart health & cholesterol', food_source: 'Salmon, walnuts, flaxseed',    goals: ['lower_cholesterol', 'heart_health'], price: 18 },
  { id: 'vitd',   name: 'Vitamin D',        reason: 'Bone health & immunity',              food_source: 'Fatty fish, fortified milk',   goals: ['general_wellness', 'immunity'],     price: 12 },
  { id: 'mag',    name: 'Magnesium',         reason: 'Muscle recovery & sleep quality',     food_source: 'Dark chocolate, nuts, spinach', goals: ['muscle_gain', 'better_sleep'],     price: 15 },
  { id: 'fiber',  name: 'Fiber Supplement', reason: 'Digestive health & satiety',          food_source: 'Oats, beans, chia seeds',       goals: ['weight_loss', 'gut_health'],       price: 14 },
  { id: 'protein',name: 'Protein Powder',   reason: 'Muscle growth & recovery',            food_source: 'Chicken, eggs, legumes',        goals: ['muscle_gain', 'weight_loss'],      price: 35 },
];

export default function SupplementRecommendations({ healthGoals = [], onAddToCart }) {
  const relevant = SUPPLEMENTS.filter(s => s.goals.some(g => healthGoals.includes(g)));
  if (relevant.length === 0) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Card className="p-5 rounded-2xl">
        <div className="flex items-center gap-2 mb-1">
          <Leaf className="w-4 h-4 text-primary" />
          <h3 className="font-semibold">Nutrition Boosters</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-4">Based on your health goals — food sources always first</p>
        <div className="space-y-3">
          {relevant.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-start justify-between gap-3 p-3 rounded-xl bg-secondary/30"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{s.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.reason}</p>
                <p className="text-[10px] text-primary mt-1">🥗 Food first: {s.food_source}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-muted-foreground mb-1">~${s.price}</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs rounded-lg px-2"
                  onClick={() => onAddToCart && onAddToCart(s)}
                >
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground mt-3 text-center">
          Supplement links may include affiliate partnerships
        </p>
      </Card>
    </motion.div>
  );
}