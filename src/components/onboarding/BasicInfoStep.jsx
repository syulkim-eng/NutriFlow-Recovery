import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export default function BasicInfoStep({ data, onChange }) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-foreground">Tell us about yourself</h2>
        <p className="text-muted-foreground mt-2">We'll personalize everything based on your profile</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Age</Label>
          <Input
            type="number"
            placeholder="30"
            value={data.age || ''}
            onChange={(e) => onChange({ age: parseInt(e.target.value) || '' })}
            className="h-12 rounded-xl bg-secondary/50 border-0 focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-sm font-medium">Weight (kg)</Label>
          <Input
            type="number"
            placeholder="70"
            value={data.weight_kg || ''}
            onChange={(e) => onChange({ weight_kg: parseFloat(e.target.value) || '' })}
            className="h-12 rounded-xl bg-secondary/50 border-0 focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium">Height (cm)</Label>
        <Input
          type="number"
          placeholder="175"
          value={data.height_cm || ''}
          onChange={(e) => onChange({ height_cm: parseFloat(e.target.value) || '' })}
          className="h-12 rounded-xl bg-secondary/50 border-0 focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-medium">Gender</Label>
        <RadioGroup
          value={data.gender || ''}
          onValueChange={(val) => onChange({ gender: val })}
          className="flex gap-3"
        >
          {['male', 'female', 'other'].map((g) => (
            <label
              key={g}
              className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                data.gender === g
                  ? 'border-primary bg-primary/5'
                  : 'border-transparent bg-secondary/50 hover:bg-secondary'
              }`}
            >
              <RadioGroupItem value={g} className="sr-only" />
              <span className="capitalize font-medium">{g}</span>
            </label>
          ))}
        </RadioGroup>
      </div>
    </div>
  );
}