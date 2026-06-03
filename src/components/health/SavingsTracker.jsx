import { Card } from '@/components/ui/card';
import { Leaf, DollarSign, Apple, Recycle } from 'lucide-react';

const stats = [
  { label: 'Items Saved', icon: Apple, key: 'items_saved' },
  { label: 'Money Saved', icon: DollarSign, key: 'money_saved', prefix: '$' },
  { label: 'Waste Reduced', icon: Recycle, key: 'waste_pct', suffix: '%' },
  { label: 'Sustainability', icon: Leaf, key: 'sustainability' },
];

export default function SavingsTracker({ data }) {
  return (
    <Card className="p-6 rounded-2xl">
      <h3 className="font-display text-lg font-bold mb-4">Food Waste Savings</h3>
      <div className="grid grid-cols-2 gap-4">
        {stats.map(({ label, icon: Icon, key, prefix, suffix }) => (
          <div key={key} className="p-4 rounded-xl bg-secondary/30">
            <Icon className="w-5 h-5 text-primary mb-2" />
            <p className="text-2xl font-bold">{prefix}{data?.[key] || 0}{suffix}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}