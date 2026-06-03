import { cn } from '@/lib/utils';
import { Target, Dumbbell, Heart, Zap, Sparkles } from 'lucide-react';

const goals = [
  { id: 'weight_loss', label: 'Weight Loss', icon: Target, color: 'text-red-500' },
  { id: 'muscle_gain', label: 'Muscle Gain', icon: Dumbbell, color: 'text-blue-500' },
  { id: 'healthy_aging', label: 'Healthy Aging', icon: Heart, color: 'text-pink-500' },
  { id: 'better_energy', label: 'Better Energy', icon: Zap, color: 'text-amber-500' },
  { id: 'general_wellness', label: 'General Wellness', icon: Sparkles, color: 'text-primary' },
];

const conditions = [
  'High Cholesterol', 'High Blood Pressure', 'Diabetes', 'Prediabetes',
  'Ulcerative Colitis', 'IBS', 'Heart Health', 'None'
];

export default function GoalsStep({ data, onChange }) {
  const toggleGoal = (id) => {
    const current = data.health_goals || [];
    onChange({
      health_goals: current.includes(id) ? current.filter(g => g !== id) : [...current, id]
    });
  };

  const toggleCondition = (c) => {
    const current = data.health_conditions || [];
    if (c === 'None') {
      onChange({ health_conditions: ['None'] });
      return;
    }
    const filtered = current.filter(x => x !== 'None');
    onChange({
      health_conditions: filtered.includes(c) ? filtered.filter(x => x !== c) : [...filtered, c]
    });
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-display font-bold">Your health goals</h2>
        <p className="text-muted-foreground mt-2">Select all that apply</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {goals.map(({ id, label, icon: Icon, color }) => {
          const selected = (data.health_goals || []).includes(id);
          return (
            <button
              key={id}
              onClick={() => toggleGoal(id)}
              className={cn(
                "flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left",
                selected
                  ? "border-primary bg-primary/5"
                  : "border-transparent bg-secondary/50 hover:bg-secondary"
              )}
            >
              <Icon className={cn("w-5 h-5", color)} />
              <span className="font-medium text-sm">{label}</span>
            </button>
          );
        })}
      </div>

      <div>
        <h3 className="font-semibold mb-3">Health Conditions</h3>
        <div className="flex flex-wrap gap-2">
          {conditions.map((c) => {
            const selected = (data.health_conditions || []).includes(c);
            return (
              <button
                key={c}
                onClick={() => toggleCondition(c)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/50 text-foreground hover:bg-secondary"
                )}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}