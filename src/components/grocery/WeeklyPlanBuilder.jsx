import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CalendarDays, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const MEALS = ['breakfast', 'lunch', 'dinner'];
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function WeeklyPlanBuilder({ profile, inventory, onCartReady }) {
  const [loading, setLoading] = useState(false);
  const [weekPlan, setWeekPlan] = useState(null);

  const buildWeek = async () => {
    setLoading(true);
    const inventoryNames = (inventory || []).map(i => i.name).join(', ');

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate a 7-day meal plan and consolidated grocery shopping list for this user.
Goals: ${(profile?.health_goals || []).join(', ')}
Health conditions: ${(profile?.health_conditions || []).join(', ')}
Preferred cuisines: ${(profile?.preferred_cuisines || []).join(', ')}
Budget preference: ${profile?.budget_preference || 'balanced'}
Already have in inventory (do NOT include these in shopping list): ${inventoryNames || 'Nothing'}

Provide exactly 7 days with breakfast, lunch, dinner names (short, 3-5 words each).
Consolidated shopping_items = all missing ingredients across the full week, deduplicated.
Estimate total_estimated_cost for the full week.`,
      response_json_schema: {
        type: 'object',
        properties: {
          days: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                day: { type: 'string' },
                breakfast: { type: 'string' },
                lunch: { type: 'string' },
                dinner: { type: 'string' }
              }
            }
          },
          shopping_items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                category: { type: 'string' },
                quantity: { type: 'string' },
                estimated_cost: { type: 'number' },
                priority: { type: 'string' },
                health_benefit: { type: 'string' }
              }
            }
          },
          total_estimated_cost: { type: 'number' }
        }
      }
    });

    setWeekPlan(result);
    setLoading(false);
    if (onCartReady) onCartReady(result.shopping_items || [], result.total_estimated_cost || 0);
  };

  return (
    <Card className="p-5 rounded-2xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" /> Plan My Week
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">7-day meals + auto grocery cart in one click</p>
        </div>
        <Button size="sm" onClick={buildWeek} disabled={loading} className="rounded-xl shrink-0">
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CalendarDays className="w-3.5 h-3.5" />}
          <span className="ml-1.5">{loading ? 'Planning...' : 'Plan Week'}</span>
        </Button>
      </div>

      {weekPlan && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="overflow-x-auto -mx-1 px-1">
            <div className="grid grid-cols-7 gap-1 min-w-[420px]">
              {DAY_LABELS.map(d => (
                <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground pb-1">{d}</div>
              ))}
              {MEALS.map(meal => (
                (weekPlan.days || []).slice(0, 7).map((day, i) => (
                  <div key={`${meal}-${i}`} className="rounded-lg bg-secondary/40 p-1.5 text-[10px] text-center leading-tight min-h-[48px] flex items-center justify-center">
                    {day[meal] || '—'}
                  </div>
                ))
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div>
              <p className="text-sm font-semibold">{(weekPlan.shopping_items || []).length} items needed</p>
              <p className="text-xs text-muted-foreground">Est. ${weekPlan.total_estimated_cost?.toFixed(2)} for the week</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Cart loaded ↓
            </div>
          </div>
        </motion.div>
      )}
    </Card>
  );
}