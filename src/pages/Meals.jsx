import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { Loader2, Sparkles, UtensilsCrossed, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

const cuisines = [
  { id: 'all', label: 'All', emoji: '🍽️' },
  { id: 'korean', label: 'Korean', emoji: '🇰🇷' },
  { id: 'american', label: 'American', emoji: '🇺🇸' },
  { id: 'italian', label: 'Italian', emoji: '🇮🇹' },
  { id: 'chinese', label: 'Chinese', emoji: '🇨🇳' },
  { id: 'japanese', label: 'Japanese', emoji: '🇯🇵' },
  { id: 'mediterranean', label: 'Mediterranean', emoji: '🇬🇷' },
  { id: 'mexican', label: 'Mexican', emoji: '🇲🇽' },
];

export default function Meals() {
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [exploring, setExploring] = useState(false);
  const [exploredMeals, setExploredMeals] = useState([]);
  const [expandedMeal, setExpandedMeal] = useState(null);
  const today = format(new Date(), 'yyyy-MM-dd');

  const { data: plans } = useQuery({
    queryKey: ['mealPlans', today],
    queryFn: () => base44.entities.MealPlan.filter({ date: today }),
    initialData: [],
  });

  const { data: profiles } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
    initialData: [],
  });

  const { data: inventory } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => base44.entities.FoodInventory.list('-created_date', 100),
    initialData: [],
  });

  const profile = profiles[0];
  const todaysMeals = plans[0]?.meals || [];

  const exploreCuisine = async (cuisine) => {
    setExploring(true);
    setExploredMeals([]);

    const inventoryNames = inventory.map(i => i.name).join(', ');
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate 4 ${cuisine} cuisine meal ideas for someone with these goals: ${(profile?.health_goals || []).join(', ')}.
Available ingredients: ${inventoryNames || 'None'}.
Health conditions: ${(profile?.health_conditions || []).join(', ')}.
Budget: ${profile?.budget_preference}.

For each meal, include ingredients available from inventory, missing ingredients, health benefits, estimated cost, calories, and protein.`,
      response_json_schema: {
        type: "object",
        properties: {
          meals: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                description: { type: "string" },
                cuisine: { type: "string" },
                ingredients_available: { type: "array", items: { type: "string" } },
                ingredients_missing: { type: "array", items: { type: "string" } },
                calories: { type: "number" },
                protein_g: { type: "number" },
                fiber_g: { type: "number" },
                health_benefits: { type: "array", items: { type: "string" } },
                estimated_cost: { type: "number" },
                recipe_steps: { type: "array", items: { type: "string" } }
              }
            }
          }
        }
      }
    });

    setExploredMeals(result.meals || []);
    setExploring(false);
  };

  const displayMeals = selectedCuisine === 'all' ? todaysMeals : exploredMeals;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:py-10">
      <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">Cuisine Explorer</h1>
      <p className="text-muted-foreground text-sm mb-6">Discover meals matched to your pantry & goals</p>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-hide">
        {cuisines.map(({ id, label, emoji }) => (
          <button
            key={id}
            onClick={() => {
              setSelectedCuisine(id);
              if (id !== 'all') exploreCuisine(label);
            }}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all shrink-0",
              selectedCuisine === id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary/50 hover:bg-secondary"
            )}
          >
            <span>{emoji}</span> {label}
          </button>
        ))}
      </div>

      {exploring ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" />
          <p className="text-muted-foreground text-sm">Discovering meals...</p>
        </div>
      ) : displayMeals.length === 0 ? (
        <Card className="p-12 rounded-2xl flex flex-col items-center text-center">
          <UtensilsCrossed className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="font-semibold">No meals yet</p>
          <p className="text-sm text-muted-foreground mt-1">Select a cuisine to explore or generate today's plan from home</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {displayMeals.map((meal, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card
                className="p-5 rounded-2xl cursor-pointer hover:shadow-md transition-all"
                onClick={() => setExpandedMeal(expandedMeal === i ? null : i)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{meal.name}</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">{meal.description}</p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <Flame className="w-3.5 h-3.5 text-accent" /> {meal.calories}
                    </div>
                    <p className="text-xs text-muted-foreground">{meal.protein_g}g protein</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {(meal.health_benefits || []).slice(0, 3).map((b, j) => (
                    <Badge key={j} variant="secondary" className="text-[10px] rounded-full bg-primary/10 text-primary border-0">
                      {b}
                    </Badge>
                  ))}
                  {meal.estimated_cost && (
                    <Badge variant="outline" className="text-[10px] rounded-full">
                      ~${meal.estimated_cost}
                    </Badge>
                  )}
                </div>

                {expandedMeal === i && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-3 border-t border-border space-y-3">
                    {(meal.ingredients_available || []).length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-primary mb-1.5">✓ You Have</p>
                        <div className="flex flex-wrap gap-1.5">
                          {meal.ingredients_available.map((ing, j) => (
                            <span key={j} className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">{ing}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {(meal.ingredients_missing || []).length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-accent mb-1.5">✗ You Need</p>
                        <div className="flex flex-wrap gap-1.5">
                          {meal.ingredients_missing.map((ing, j) => (
                            <span key={j} className="text-xs px-2 py-1 rounded-full bg-accent/10 text-accent">{ing}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {(meal.recipe_steps || []).length > 0 && (
                      <div>
                        <p className="text-xs font-semibold mb-1.5">Recipe</p>
                        <ol className="text-xs text-muted-foreground space-y-1">
                          {meal.recipe_steps.map((step, j) => (
                            <li key={j} className="flex gap-2">
                              <span className="text-primary font-bold shrink-0">{j + 1}.</span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </motion.div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}