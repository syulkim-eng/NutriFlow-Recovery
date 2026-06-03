import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import BasicInfoStep from '@/components/onboarding/BasicInfoStep';
import GoalsStep from '@/components/onboarding/GoalsStep';
import CuisineStep from '@/components/onboarding/CuisineStep';

const steps = ['basics', 'goals', 'cuisine'];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    gender: '', age: '', height_cm: '', weight_kg: '',
    health_goals: [], health_conditions: [],
    preferred_cuisines: [], budget_preference: 'balanced'
  });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const updateData = (updates) => setData(prev => ({ ...prev, ...updates }));

  const canProceed = () => {
    if (step === 0) return data.age && data.gender && data.height_cm && data.weight_kg;
    if (step === 1) return (data.health_goals || []).length > 0;
    if (step === 2) return (data.preferred_cuisines || []).length > 0;
    return true;
  };

  const handleFinish = async () => {
    setSaving(true);
    const bmr = data.gender === 'male'
      ? 10 * data.weight_kg + 6.25 * data.height_cm - 5 * data.age + 5
      : 10 * data.weight_kg + 6.25 * data.height_cm - 5 * data.age - 161;
    const calorieTarget = Math.round(bmr * 1.5);
    const proteinTarget = Math.round(data.weight_kg * 1.6);
    const fiberTarget = data.gender === 'male' ? 38 : 25;

    await base44.entities.UserProfile.create({
      ...data,
      daily_calorie_target: calorieTarget,
      daily_protein_target: proteinTarget,
      daily_fiber_target: fiberTarget,
      onboarding_complete: true,
    });
    setSaving(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold">NutriFlow AI</h1>
          <p className="text-muted-foreground mt-1">Your AI nutrition concierge</p>
        </div>

        <Progress value={((step + 1) / steps.length) * 100} className="h-1.5 mb-8 rounded-full" />

        <div className="bg-card rounded-2xl p-6 shadow-sm border border-border">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {step === 0 && <BasicInfoStep data={data} onChange={updateData} />}
              {step === 1 && <GoalsStep data={data} onChange={updateData} />}
              {step === 2 && <CuisineStep data={data} onChange={updateData} />}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex justify-between mt-6">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => setStep(s => s - 1)} className="rounded-xl">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          ) : <div />}

          {step < steps.length - 1 ? (
            <Button
              onClick={() => setStep(s => s + 1)}
              disabled={!canProceed()}
              className="rounded-xl px-6"
            >
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleFinish}
              disabled={!canProceed() || saving}
              className="rounded-xl px-6 bg-primary"
            >
              {saving ? 'Setting up...' : 'Start My Journey'} <Sparkles className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}