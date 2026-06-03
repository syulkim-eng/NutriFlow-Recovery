import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, ShoppingCart, Sparkles, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

import RetailerComparison, { RETAILERS } from '@/components/grocery/RetailerComparison';
import DeliveryTracker from '@/components/grocery/DeliveryTracker';
import SavingsEngine from '@/components/grocery/SavingsEngine';
import WeeklyPlanBuilder from '@/components/grocery/WeeklyPlanBuilder';
import SupplementRecommendations from '@/components/grocery/SupplementRecommendations';

const PRIORITY_COLORS = {
  essential:   'bg-destructive/10 text-destructive',
  recommended: 'bg-accent/10 text-accent',
  optional:    'bg-secondary text-muted-foreground',
};

// Simulate retailer pricing from a base cart total
function generateRetailerQuotes(baseTotal, itemCount) {
  return [
    { id: 'amazon_fresh', estimated_cost: baseTotal * 1.08, delivery_label: 'Today',   delivery_hours: 6,  items_available: itemCount, total_items: itemCount },
    { id: 'whole_foods',  estimated_cost: baseTotal * 1.18, delivery_label: 'Today',   delivery_hours: 4,  items_available: itemCount, total_items: itemCount },
    { id: 'walmart',      estimated_cost: baseTotal * 0.95, delivery_label: 'Tomorrow',delivery_hours: 24, items_available: Math.floor(itemCount * 0.9), total_items: itemCount },
    { id: 'instacart',    estimated_cost: baseTotal * 1.01, delivery_label: '2 Hours', delivery_hours: 2,  items_available: itemCount, total_items: itemCount },
    { id: 'hmart',        estimated_cost: baseTotal * 0.90, delivery_label: 'Tomorrow',delivery_hours: 20, items_available: Math.floor(itemCount * 0.7), total_items: itemCount },
    { id: 'weee',         estimated_cost: baseTotal * 0.93, delivery_label: '2 Days',  delivery_hours: 48, items_available: Math.floor(itemCount * 0.8), total_items: itemCount },
  ];
}

const MOCK_SAVINGS = { money_saved: 42, items_saved: 6, waste_pct: 38, comparison_saved: 11.4 };

export default function Grocery() {
  const [building, setBuilding] = useState(false);
  const [showRetailers, setShowRetailers] = useState(false);
  const [selectedRetailer, setSelectedRetailer] = useState(null);
  const [retailerQuotes, setRetailerQuotes] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [showWeekly, setShowWeekly] = useState(false);
  const queryClient = useQueryClient();
  const today = format(new Date(), 'yyyy-MM-dd');

  const { data: lists }    = useQuery({ queryKey: ['groceryLists'],    queryFn: () => base44.entities.GroceryList.list('-created_date', 5), initialData: [] });
  const { data: profiles } = useQuery({ queryKey: ['userProfile'],     queryFn: () => base44.entities.UserProfile.list(),                   initialData: [] });
  const { data: inventory }= useQuery({ queryKey: ['inventory'],       queryFn: () => base44.entities.FoodInventory.list('-created_date', 100), initialData: [] });
  const { data: plans }    = useQuery({ queryKey: ['mealPlans', today],queryFn: () => base44.entities.MealPlan.filter({ date: today }),      initialData: [] });

  const profile    = profiles[0];
  const activeList = lists.find(l => l.status === 'active') || lists[0];

  const buildCart = async (overrideItems = null, overrideCost = null) => {
    setBuilding(true);
    setShowRetailers(false);
    setSelectedRetailer(null);

    let items, totalCost;

    if (overrideItems) {
      items = overrideItems.map(i => ({ ...i, checked: false }));
      totalCost = overrideCost || overrideItems.reduce((s, i) => s + (i.estimated_cost || 0), 0);
    } else {
      const inventoryNames = inventory.map(i => i.name).join(', ');
      const mealPlan = plans[0]?.meals?.map(m => m.name).join(', ') || 'No plan yet';

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate a smart grocery list for this user:
Goals: ${(profile?.health_goals || []).join(', ')}
Conditions: ${(profile?.health_conditions || []).join(', ')}
Budget: ${profile?.budget_preference || 'balanced'}
Current inventory (already have — do NOT suggest these): ${inventoryNames || 'Empty'}
Today's meal plan includes: ${mealPlan}
Nutrition targets: ${profile?.daily_calorie_target || 2000} cal, ${profile?.daily_protein_target || 60}g protein, ${profile?.daily_fiber_target || 25}g fiber

Rules:
- Do NOT suggest items already in inventory
- Prioritize items needed for today's meal plan
- Include items for nutrition gaps
- Mark each as: essential, recommended, or optional
- Estimate cost per item
- Group by: produce, protein, dairy, seafood, pantry, frozen, health_essentials`,
        response_json_schema: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name:           { type: 'string' },
                  category:       { type: 'string' },
                  quantity:       { type: 'string' },
                  priority:       { type: 'string' },
                  estimated_cost: { type: 'number' },
                  health_benefit: { type: 'string' },
                  checked:        { type: 'boolean' }
                }
              }
            },
            total_estimated_cost: { type: 'number' }
          }
        }
      });

      items = (result.items || []).map(i => ({ ...i, checked: false }));
      totalCost = result.total_estimated_cost || 0;
    }

    await base44.entities.GroceryList.create({
      name: `Smart Cart — ${format(new Date(), 'MMM d')}`,
      date: today,
      items,
      total_estimated_cost: totalCost,
      status: 'active',
    });

    queryClient.invalidateQueries({ queryKey: ['groceryLists'] });

    // Auto-generate retailer quotes
    const quotes = generateRetailerQuotes(totalCost, items.length);
    setRetailerQuotes(quotes);
    setShowRetailers(true);
    setBuilding(false);
  };

  const toggleItem = async (listId, items, index) => {
    const updated = [...items];
    updated[index] = { ...updated[index], checked: !updated[index].checked };
    await base44.entities.GroceryList.update(listId, { items: updated });
    queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
  };

  const deleteList = async (id) => {
    await base44.entities.GroceryList.delete(id);
    setShowRetailers(false);
    setSelectedRetailer(null);
    setActiveOrder(null);
    queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
  };

  const addSupplementToCart = async (supplement) => {
    if (!activeList) return;
    const newItem = {
      name: supplement.name,
      category: 'health_essentials',
      quantity: '1 bottle',
      priority: 'optional',
      estimated_cost: supplement.price,
      health_benefit: supplement.reason,
      checked: false,
    };
    const updated = [...(activeList.items || []), newItem];
    const newTotal = (activeList.total_estimated_cost || 0) + supplement.price;
    await base44.entities.GroceryList.update(activeList.id, { items: updated, total_estimated_cost: newTotal });
    queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
  };

  const handleCheckout = (retailer) => {
    setSelectedRetailer(retailer);
    const meta = RETAILERS.find(r => r.id === retailer.id);
    setActiveOrder({
      order_id: Math.random().toString(36).slice(2, 8).toUpperCase(),
      retailer_name: meta?.name || retailer.id,
      status: 'confirmed',
      eta: retailer.delivery_label === '2 Hours' ? 'In ~2 hours' : retailer.delivery_label,
      items: activeList?.items || [],
    });
    setShowRetailers(false);
  };

  const handleInventoryUpdate = async () => {
    if (!activeOrder?.items) return;
    const toAdd = activeOrder.items.filter(i => !i.checked);
    for (const item of toAdd) {
      await base44.entities.FoodInventory.create({
        name: item.name,
        category: item.category === 'health_essentials' ? 'pantry' : (item.category || 'pantry'),
        quantity: item.quantity || '1',
        location: 'pantry',
        freshness_status: 'fresh',
        days_until_expiry: 7,
        added_date: today,
      });
    }
    queryClient.invalidateQueries({ queryKey: ['inventory'] });
    setActiveOrder(null);
  };

  const groupedItems = (activeList?.items || []).reduce((acc, item) => {
    const cat = item.category || 'other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const checkedCount = (activeList?.items || []).filter(i => i.checked).length;
  const totalCount   = (activeList?.items || []).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:py-10 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Smart Grocery</h1>
          <p className="text-muted-foreground text-sm mt-1">From meal plan to doorstep delivery</p>
        </div>
        <Button onClick={() => buildCart()} disabled={building} className="rounded-xl gap-2">
          {building ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Build My Cart
        </Button>
      </div>

      {/* Weekly Plan Builder */}
      <div>
        <button
          onClick={() => setShowWeekly(v => !v)}
          className="flex items-center gap-2 text-sm font-semibold text-primary mb-3"
        >
          {showWeekly ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          Plan My Week (7-day auto cart)
        </button>
        <AnimatePresence>
          {showWeekly && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <WeeklyPlanBuilder
                profile={profile}
                inventory={inventory}
                onCartReady={(items, cost) => buildCart(items, cost)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Active Delivery */}
      {activeOrder && (
        <DeliveryTracker order={activeOrder} onInventoryUpdate={handleInventoryUpdate} />
      )}

      {/* Cart */}
      {!activeList && !building ? (
        <Card className="p-12 rounded-2xl flex flex-col items-center text-center">
          <ShoppingCart className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="font-semibold">No grocery list yet</p>
          <p className="text-sm text-muted-foreground mt-1">Click "Build My Cart" to auto-generate your shopping list</p>
        </Card>
      ) : activeList && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {/* Cart header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">{activeList.name}</h2>
              <p className="text-xs text-muted-foreground">
                {checkedCount}/{totalCount} items · Est. <span className="font-medium">${activeList.total_estimated_cost?.toFixed(2)}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!showRetailers && !activeOrder && (
                <Button
                  size="sm"
                  className="rounded-xl gap-1.5"
                  onClick={() => {
                    const quotes = generateRetailerQuotes(activeList.total_estimated_cost || 0, totalCount);
                    setRetailerQuotes(quotes);
                    setShowRetailers(true);
                  }}
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Checkout
                </Button>
              )}
              <Button variant="ghost" size="icon" onClick={() => deleteList(activeList.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Cart Items */}
          {Object.entries(groupedItems).map(([category, items]) => (
            <div key={category}>
              <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-2 capitalize">
                {category.replace(/_/g, ' ')}
              </h3>
              <div className="space-y-1.5">
                {items.map((item) => {
                  const globalIndex = (activeList.items || []).indexOf(item);
                  return (
                    <label
                      key={globalIndex}
                      className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border cursor-pointer hover:bg-secondary/30 transition-colors"
                    >
                      <Checkbox
                        checked={!!item.checked}
                        onCheckedChange={() => toggleItem(activeList.id, activeList.items, globalIndex)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm font-medium', item.checked && 'line-through text-muted-foreground')}>
                          {item.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.quantity}{item.health_benefit ? ` · ${item.health_benefit}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge className={cn('text-[10px] rounded-full border-0', PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.optional)}>
                          {item.priority}
                        </Badge>
                        {item.estimated_cost > 0 && (
                          <span className="text-xs text-muted-foreground">${item.estimated_cost?.toFixed(2)}</span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Retailer Comparison */}
      <AnimatePresence>
        {showRetailers && retailerQuotes.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <RetailerComparison
              retailers={retailerQuotes}
              selectedId={selectedRetailer?.id}
              onSelect={r => setSelectedRetailer(r)}
            />
            {selectedRetailer && (
              <Button
                className="w-full h-12 rounded-2xl text-base font-bold gap-2"
                onClick={() => handleCheckout(selectedRetailer)}
              >
                <ShoppingCart className="w-5 h-5" />
                Place Order with {RETAILERS.find(r => r.id === selectedRetailer.id)?.name || selectedRetailer.id}
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Supplement Recommendations */}
      {profile && (
        <SupplementRecommendations
          healthGoals={profile.health_goals || []}
          onAddToCart={addSupplementToCart}
        />
      )}

      {/* Savings Engine */}
      <SavingsEngine savings={MOCK_SAVINGS} />

    </div>
  );
}