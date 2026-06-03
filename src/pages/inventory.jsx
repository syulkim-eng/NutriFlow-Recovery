import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trash2, Package, Clock, AlertTriangle, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const freshnessConfig = {
  fresh: { label: 'Fresh', color: 'bg-primary/10 text-primary', icon: Check },
  use_soon: { label: 'Use Soon', color: 'bg-accent/10 text-accent', icon: Clock },
  expiring: { label: 'Expiring', color: 'bg-destructive/10 text-destructive', icon: AlertTriangle },
  expired: { label: 'Expired', color: 'bg-destructive/20 text-destructive', icon: AlertTriangle },
};

export default function Inventory() {
  const [filter, setFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: items, isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => base44.entities.FoodInventory.list('-created_date', 100),
    initialData: [],
  });

  const filtered = items.filter(item => {
    if (filter !== 'all' && item.freshness_status !== filter) return false;
    if (locationFilter !== 'all' && item.location !== locationFilter) return false;
    return true;
  });

  const handleDelete = async (id) => {
    await base44.entities.FoodInventory.delete(id);
    queryClient.invalidateQueries({ queryKey: ['inventory'] });
  };

  const stats = {
    fresh: items.filter(i => i.freshness_status === 'fresh').length,
    use_soon: items.filter(i => i.freshness_status === 'use_soon').length,
    expiring: items.filter(i => i.freshness_status === 'expiring').length,
    expired: items.filter(i => i.freshness_status === 'expired').length,
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:py-10">
      <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">Your Pantry</h1>
      <p className="text-muted-foreground text-sm mb-6">{items.length} items tracked</p>

      <div className="grid grid-cols-4 gap-2 mb-6">
        {Object.entries(stats).map(([key, count]) => {
          const cfg = freshnessConfig[key];
          return (
            <button
              key={key}
              onClick={() => setFilter(filter === key ? 'all' : key)}
              className={cn(
                "p-3 rounded-xl text-center transition-all border-2",
                filter === key ? "border-primary bg-primary/5" : "border-transparent bg-secondary/50"
              )}
            >
              <p className="text-lg font-bold">{count}</p>
              <p className="text-[10px] font-medium text-muted-foreground capitalize">{cfg.label}</p>
            </button>
          );
        })}
      </div>

      <Tabs value={locationFilter} onValueChange={setLocationFilter} className="mb-4">
        <TabsList className="w-full bg-secondary/50 rounded-xl p-1">
          <TabsTrigger value="all" className="flex-1 rounded-lg text-xs">All</TabsTrigger>
          <TabsTrigger value="refrigerator" className="flex-1 rounded-lg text-xs">Fridge</TabsTrigger>
          <TabsTrigger value="freezer" className="flex-1 rounded-lg text-xs">Freezer</TabsTrigger>
          <TabsTrigger value="pantry" className="flex-1 rounded-lg text-xs">Pantry</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 rounded-2xl flex flex-col items-center text-center">
          <Package className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="font-semibold">No items found</p>
          <p className="text-sm text-muted-foreground mt-1">Scan your fridge to add items</p>
        </Card>
      ) : (
        <AnimatePresence>
          <div className="space-y-2">
            {filtered.map((item) => {
              const cfg = freshnessConfig[item.freshness_status] || freshnessConfig.fresh;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{item.quantity}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground capitalize">{item.location}</span>
                    </div>
                  </div>
                  <Badge className={cn("text-[10px] rounded-full border-0", cfg.color)}>
                    {item.days_until_expiry != null ? `${item.days_until_expiry}d` : cfg.label}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(item.id)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}