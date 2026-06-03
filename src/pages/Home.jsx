import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import TodaysPlan from '@/components/home/TodaysPlan';
import TodaysMission from '@/components/home/TodaysMission';
import ExpiringFoods from '@/components/home/ExpiringFoods';
import WhyThisPlan from '@/components/home/WhyThisPlan';
import { format } from 'date-fns';

export default function Home() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const today = format(new Date(), 'yyyy-MM-dd');
  const [generating, setGenerating] = useState(false);

  const { data: profiles } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
    initialData: [],
  });
  const profile = profiles[0];

  const { data: plans } = useQuery({
    queryKey: ['mealPlans', today],
    queryFn: () => base44.entities.MealPlan.filter({ date: today }),
    initialData: [],
  });
  const todaysPlan = plans[0];

  const { data: inventory } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => base44.entities.FoodInventory.list('-days_until_expiry', 50),
    initialData: [],
  });

  const expiringItems = inventory.filter(i => i.days_until_expiry != null && i.days_until_expiry <= 3);

  useEffect(() => {
    if (profiles !== undefined && profiles.length === 0) {
      navigate('/onboarding');
    } else if (profiles.length > 0 && !profile?.onboarding_complete) {
      navigate('/onboarding');
    }
  }, [profiles, profile, navigate]);

  useEffect(() => {
    if (profile?.onboarding_complete && !todaysPlan && !generating) {
      generatePlan();
    }
  }, [profile, todaysPlan]);

  const generatePlan = async () => {
    setGenerating(true);
    const inventoryNames = inventory.map(i => `${i.name} (${i.freshness_status}, ${i.days_until_expiry ?? '?'} days)`).join(', ');
    const prompt = `You are NutriFlow AI, an expert nutrition concierge. Create today's meal plan.

User profile:
- Age: ${profile?.age}, Gender: ${profile?.gender}
- Weight: ${profile?.weight_kg}kg, Height: ${profile?.height_cm}cm
- Goals: ${(profile?.health_goals || []).join(', ')}
- Conditions: ${(profile?.health_conditions || []).join(', ')}
- Preferred cuisines: ${(profile?.preferred_cuisines || []).join(', ')}
- Budget: ${profile?.budget_preference}
- Calorie target: ${profile?.daily_calorie_target}, Protein target: ${profile?.daily_protein_target}g, Fiber target: ${profile?.daily_fiber_target}g

Available ingredients: ${inventoryNames || 'None scanned yet'}
Expiring soon: ${expiringItems.map(i => i.name).join(', ') || 'None'}

Create 3 meals (breakfast, lunch, dinner) that:
1. Prioritize expiring ingredients
2. Support their health goals
3. Match their cuisine preferences
4. Stay within calorie/protein/fiber targets
5. Are practical and delicious

Also create 3 daily missions (actionable health tasks).
Provide reasoning for why this plan was chosen.`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          meals: {
            type: "array",
            items: {
              type: "object",
              properties: {
                type: { type: "string" },
                name: { type: "string" },
                description: { type: "string" },
                ingredients_available: { type: "array", items: { type: "string" } },
                ingredients_missing: { type: "array", items: { type: "string" } },
                calories: { type: "number" },
                protein_g: { type: "number" },
                fiber_g: { type: "number" },
                cuisine: { type: "string" },
                health_benefits: { type: "array", items: { type: "string" } },
                estimated_cost: { type: "number" },
                recipe_steps: { type: "array", items: { type: "string" } }
              }
            }
          },
          missions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                text: { type: "string" },
                completed: { type: "boolean" },
                priority: { type: "string" }
              }
            }
          },
          reasoning: { type: "string" },
          nutrition_score: { type: "number" }
        }
      }
    });

    await base44.entities.MealPlan.create({
      date: today,
      meals: result.meals || [],
      missions: (result.missions || []).map(m => ({ ...m, completed: false })),
      ai_reasoning: result.reasoning || '',
      nutrition_score: result.nutrition_score || 75,
      followed: false,
    });

    queryClient.invalidateQueries({ queryKey: ['mealPlans'] });
    setGenerating(false);
  };

  const handleFollowPlan = async () => {
    if (!todaysPlan) return;
    await base44.entities.MealPlan.update(todaysPlan.id, { followed: true });
    queryClient.invalidateQueries({ queryKey: ['mealPlans'] });
  };

  const handleToggleMission = async (index) => {
    if (!todaysPlan) return;
    const updated = [...todaysPlan.missions];
    updated[index] = { ...updated[index], completed: !updated[index].completed };
    await base44.entities.MealPlan.update(todaysPlan.id, { missions: updated });
    queryClient.invalidateQueries({ queryKey: ['mealPlans'] });
  };

  if (!profile?.onboarding_complete) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Button onClick={() => navigate('/onboarding')} className="rounded-xl">
          <Sparkles className="w-4 h-4 mr-2" /> Get Started
        </Button>
      </div>
    );
  }

  const greeting = new Date().getHours() < 12 ? 'Good Morning' : new Date().getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:py-10">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold">{greeting} 👋</h1>
            <p className="text-muted-foreground text-sm mt-1">Here's your personalized plan for today</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={generatePlan}
            disabled={generating}
            className="rounded-xl"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          </Button>
        </div>
      </motion.div>

      {generating && !todaysPlan ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
          </div>
          <p className="text-muted-foreground font-medium">AI is crafting your plan...</p>
        </div>
      ) : (
        <div className="space-y-5">
          <TodaysPlan plan={todaysPlan} onFollow={handleFollowPlan} />
          <TodaysMission missions={todaysPlan?.missions} onToggle={handleToggleMission} />
          <ExpiringFoods items={expiringItems} />
          <WhyThisPlan reasoning={todaysPlan?.ai_reasoning} />
        </div>
      )}
    </div>
  );
}