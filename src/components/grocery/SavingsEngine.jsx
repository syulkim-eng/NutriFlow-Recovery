import { Card } from '@/components/ui/card';
import { DollarSign, Leaf, TrendingDown, Package } from 'lucide-react';
import { motion } from 'framer-motion';

const STATS = [
  { key: 'money_saved',       label: 'Saved This Month',  icon: DollarSign, color: 'text-green-600',  bg: 'bg-green-50',    fmt: v => `$${v.toFixed(0)}` },
  { key: 'items_saved',       label: 'Items Rescued',     icon: Package,    color: 'text-blue-600',   bg: 'bg-blue-50',     fmt: v => v },
  { key: 'waste_pct',         label: 'Waste Reduced',     icon: Leaf,       color: 'text-primary',    bg: 'bg-primary/5',   fmt: v => `${v}%` },
  { key: 'comparison_saved',  label: 'Store vs Store',    icon: TrendingDown, color: 'text-accent',   bg: 'bg-accent/10',   fmt: v => `$${v.toFixed(0)}` },
];

export default function SavingsEngine({ savings }) {
  if (!savings) return null;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Card className="p-5 rounded-2xl">
        <h3 className="font-semibold mb-4">💰 Your Savings This Month</h3>
        <div className="grid grid-cols-2 gap-3">
          {STATS.map(({ key, label, icon: Icon, color, bg, fmt }) => (
            <div key={key} className={`p-3 rounded-xl ${bg} flex items-start gap-2`}>
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${color}`} />
              <div>
                <p className={`font-bold text-lg leading-tight ${color}`}>{fmt(savings[key] || 0)}</p>
                <p className="text-xs text-muted-foreground leading-tight">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}