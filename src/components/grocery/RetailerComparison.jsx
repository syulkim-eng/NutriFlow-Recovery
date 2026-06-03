import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Truck, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export const RETAILERS = [
  { id: 'amazon_fresh',  name: 'Amazon Fresh',    emoji: '📦', color: 'bg-orange-50 border-orange-200', best_quality: false },
  { id: 'whole_foods',   name: 'Whole Foods',     emoji: '🌿', color: 'bg-green-50 border-green-200',   best_quality: true  },
  { id: 'walmart',       name: 'Walmart Grocery', emoji: '🛒', color: 'bg-blue-50 border-blue-200',     best_quality: false },
  { id: 'instacart',     name: 'Instacart',       emoji: '🟢', color: 'bg-emerald-50 border-emerald-200', best_quality: false },
  { id: 'hmart',         name: 'H-Mart',          emoji: '🇰🇷', color: 'bg-red-50 border-red-200',      best_quality: false },
  { id: 'weee',          name: 'Weee!',           emoji: '🥬', color: 'bg-lime-50 border-lime-200',     best_quality: false },
];

export default function RetailerComparison({ retailers, onSelect, selectedId }) {
  if (!retailers || retailers.length === 0) return null;

  const cheapest = retailers.reduce((a, b) => a.estimated_cost < b.estimated_cost ? a : b);
  const fastest  = retailers.reduce((a, b) => (a.delivery_hours ?? 99) < (b.delivery_hours ?? 99) ? a : b);

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Choose Retailer</h3>
      {retailers.map((r, i) => {
        const meta = RETAILERS.find(m => m.id === r.id) || { name: r.name, emoji: '🛍️', color: 'bg-secondary border-border', best_quality: false };
        const isCheapest = r.id === cheapest.id;
        const isFastest  = r.id === fastest.id;
        const isSelected = selectedId === r.id;

        return (
          <motion.div key={r.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
            <Card
              onClick={() => onSelect(r)}
              className={cn(
                'p-4 rounded-2xl cursor-pointer border-2 transition-all select-none',
                meta.color,
                isSelected ? 'border-primary shadow-md ring-1 ring-primary/20' : 'hover:shadow-sm'
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{meta.emoji}</span>
                  <div>
                    <p className="font-semibold text-sm">{meta.name}</p>
                    <div className="flex flex-wrap items-center gap-1 mt-0.5">
                      {isCheapest && <Badge className="text-[10px] rounded-full bg-green-100 text-green-700 border-0 px-1.5 py-0">💰 Cheapest</Badge>}
                      {isFastest  && <Badge className="text-[10px] rounded-full bg-sky-100 text-sky-700 border-0 px-1.5 py-0">⚡ Fastest</Badge>}
                      {meta.best_quality && <Badge className="text-[10px] rounded-full bg-amber-100 text-amber-700 border-0 px-1.5 py-0">⭐ Best Quality</Badge>}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <p className="font-bold text-lg leading-tight">${r.estimated_cost?.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground flex items-center justify-end gap-1 mt-0.5">
                    <Truck className="w-3 h-3" />{r.delivery_label}
                  </p>
                </div>
              </div>
              {isSelected && (
                <div className="mt-3 pt-3 border-t border-primary/20 flex items-center justify-between">
                  <p className="text-xs text-primary font-medium">
                    {r.items_available} of {r.total_items} items available
                  </p>
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                </div>
              )}
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}