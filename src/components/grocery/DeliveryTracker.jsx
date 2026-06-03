import { Card } from '@/components/ui/card';
import { CheckCircle2, Package, Truck, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const STEPS = [
  { key: 'confirmed',  label: 'Order Confirmed',  icon: CheckCircle2 },
  { key: 'preparing',  label: 'Preparing Order',  icon: Package },
  { key: 'out',        label: 'Out for Delivery', icon: Truck },
  { key: 'delivered',  label: 'Delivered',         icon: Home },
];

export default function DeliveryTracker({ order, onInventoryUpdate }) {
  if (!order) return null;
  const currentStep = STEPS.findIndex(s => s.key === order.status);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-5 rounded-2xl border-primary/20 bg-primary/5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold">Delivery Tracking</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{order.retailer_name} · #{order.order_id}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground">ETA</p>
            <p className="font-bold text-sm text-primary">{order.eta}</p>
          </div>
        </div>

        <div className="relative pl-9">
          <div className="absolute left-3.5 top-0 bottom-0 w-0.5 bg-border" />
          <div
            className="absolute left-3.5 top-0 w-0.5 bg-primary transition-all duration-700"
            style={{ height: `${Math.max(0, (currentStep / (STEPS.length - 1)) * 100)}%` }}
          />
          <div className="space-y-5">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const done = i <= currentStep;
              return (
                <div key={step.key} className="flex items-center gap-3 -ml-9">
                  <div className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center z-10 shrink-0 border-2 transition-all',
                    done ? 'bg-primary border-primary text-white' : 'bg-background border-border text-muted-foreground'
                  )}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <p className={cn('text-sm', done ? 'font-semibold' : 'text-muted-foreground')}>{step.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        {order.status === 'delivered' && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={onInventoryUpdate}
            className="mt-5 w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
          >
            ✓ Update Inventory Automatically
          </motion.button>
        )}
      </Card>
    </motion.div>
  );
}