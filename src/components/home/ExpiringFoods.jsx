import { AlertTriangle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function ExpiringFoods({ items }) {
  if (!items || items.length === 0) return null;

  const urgent = items.filter(i => i.days_until_expiry <= 1);
  const soon = items.filter(i => i.days_until_expiry > 1 && i.days_until_expiry <= 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="p-6 rounded-2xl border-border">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-accent" />
          <h3 className="font-display text-lg font-bold">Use First</h3>
        </div>

        {urgent.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-destructive uppercase tracking-wide mb-2">Use Today</p>
            <div className="space-y-2">
              {urgent.map((item, i) => (
                <FoodRow key={i} item={item} urgent />
              ))}
            </div>
          </div>
        )}

        {soon.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-accent uppercase tracking-wide mb-2">Use This Week</p>
            <div className="space-y-2">
              {soon.map((item, i) => (
                <FoodRow key={i} item={item} />
              ))}
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

function FoodRow({ item, urgent }) {
  return (
    <div className={cn(
      "flex items-center justify-between p-3 rounded-xl",
      urgent ? "bg-destructive/5" : "bg-accent/5"
    )}>
      <div>
        <p className="text-sm font-medium">{item.name}</p>
        <p className="text-xs text-muted-foreground">{item.quantity}</p>
      </div>
      <div className={cn(
        "flex items-center gap-1 text-xs font-medium",
        urgent ? "text-destructive" : "text-accent"
      )}>
        <Clock className="w-3 h-3" />
        {item.days_until_expiry <= 0 ? 'Expired' : item.days_until_expiry === 1 ? 'Tomorrow' : `${item.days_until_expiry} days`}
      </div>
    </div>
  );
}