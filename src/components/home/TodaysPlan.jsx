import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, UtensilsCrossed, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const mealTypeIcons = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
};

export default function TodaysPlan({ plan, onFollow }) {
  if (!plan || !plan.meals || plan.meals.length === 0) return null;

  const outcomes = [
    plan.meals.reduce((sum, m) => sum + (m.protein_g || 0), 0) >= 50 && 'Protein Goal',
    plan.meals.reduce((sum, m) => sum + (m.fiber_g || 0), 0) >= 20 && 'Fiber Goal',
    plan.meals.some(m => (m.health_benefits || []).includes('cholesterol_friendly')) && 'Cholesterol Friendly',
    plan.meals.some(m => (m.ingredients_available || []).length > 0) && 'Uses Your Ingredients',
  ].filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <Card className="p-6 rounded-2xl border-border bg-card overflow-hidden relative">
        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />

        <h2 className="font-display text-xl font-bold mb-1">Today's Recommended Plan</h2>
        <p className="text-sm text-muted-foreground mb-5">Based on your goals, inventory & nutrition gaps</p>

        <div className="space-y-3 mb-6">
          {plan.meals.map((meal, i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors"
            >
              <span className="text-2xl">{mealTypeIcons[meal.type] || '🍽️'}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{meal.name}</p>
                <p className="text-xs text-muted-foreground truncate">{meal.description}</p>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0">
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3" />{meal.calories || '—'}
                </span>
                <span>{meal.protein_g || 0}g P</span>
              </div>
            </div>
          ))}
        </div>

        {outcomes.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {outcomes.map((o, i) => (
              <Badge key={i} variant="secondary" className="rounded-full text-xs font-medium bg-primary/10 text-primary border-0">
                <Check className="w-3 h-3 mr-1" /> {o}
              </Badge>
            ))}
          </div>
        )}

        <Button
          onClick={onFollow}
          className={cn(
            "w-full h-12 rounded-xl text-sm font-semibold",
            plan.followed ? "bg-primary/10 text-primary hover:bg-primary/20" : "bg-primary"
          )}
          disabled={plan.followed}
        >
          {plan.followed ? (
            <><Check className="w-4 h-4 mr-2" /> Plan Accepted</>
          ) : (
            <><UtensilsCrossed className="w-4 h-4 mr-2" /> Follow Today's Plan</>
          )}
        </Button>
      </Card>
    </motion.div>
  );
}