import { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Camera, Upload, Loader2, Check, Package, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';

const locations = [
  { id: 'refrigerator', label: 'Refrigerator', emoji: '🧊' },
  { id: 'freezer', label: 'Freezer', emoji: '❄️' },
  { id: 'pantry', label: 'Pantry', emoji: '🗄️' },
];

export default function Scan() {
  const [location, setLocation] = useState('refrigerator');
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setResults(null);
    setSaved(false);

    const { file_url } = await base44.integrations.Core.UploadFile({ file });

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Analyze this ${location} image. Identify all visible food items. For each item, estimate the quantity, category, freshness status, and days until expiry.

Categories: produce, protein, dairy, seafood, pantry, frozen, beverages, condiments, grains, snacks
Freshness: fresh (>5 days), use_soon (3-5 days), expiring (1-2 days), expired (0 or less)

Be thorough - identify every visible food item.`,
      file_urls: [file_url],
      response_json_schema: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                category: { type: "string" },
                quantity: { type: "string" },
                freshness_status: { type: "string" },
                days_until_expiry: { type: "number" }
              }
            }
          }
        }
      }
    });

    setResults({ items: result.items || [], image_url: file_url });
    setScanning(false);
  };

  const handleSaveAll = async () => {
    if (!results?.items) return;
    setSaved(true);
    const today = new Date().toISOString().split('T')[0];
    const records = results.items.map(item => ({
      ...item,
      location,
      added_date: today,
      image_url: results.image_url,
    }));
    await base44.entities.FoodInventory.bulkCreate(records);
    queryClient.invalidateQueries({ queryKey: ['inventory'] });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:py-10">
      <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">Scan Your Food</h1>
      <p className="text-muted-foreground text-sm mb-6">Take a photo and AI will identify everything</p>

      <div className="flex gap-3 mb-6">
        {locations.map(({ id, label, emoji }) => (
          <button
            key={id}
            onClick={() => setLocation(id)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all text-sm font-medium",
              location === id
                ? "border-primary bg-primary/5 text-primary"
                : "border-transparent bg-secondary/50 hover:bg-secondary"
            )}
          >
            <span>{emoji}</span> {label}
          </button>
        ))}
      </div>

      {!results && !scanning && (
        <Card
          className="p-12 rounded-2xl border-dashed border-2 border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Camera className="w-8 h-8 text-primary" />
          </div>
          <p className="font-semibold mb-1">Take a photo or upload</p>
          <p className="text-sm text-muted-foreground">AI will detect all food items automatically</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileUpload}
          />
        </Card>
      )}

      {scanning && (
        <Card className="p-12 rounded-2xl flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="font-semibold">AI is scanning your {location}...</p>
          <p className="text-sm text-muted-foreground mt-1">Detecting ingredients and freshness</p>
        </Card>
      )}

      <AnimatePresence>
        {results && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {results.image_url && (
              <img src={results.image_url} className="w-full h-48 object-cover rounded-2xl mb-4" alt="Scanned" />
            )}

            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold">
                Found {results.items.length} items
              </h2>
              {!saved ? (
                <Button onClick={handleSaveAll} className="rounded-xl" size="sm">
                  <Check className="w-4 h-4 mr-1" /> Save All
                </Button>
              ) : (
                <span className="text-sm text-primary font-medium flex items-center gap-1">
                  <Check className="w-4 h-4" /> Saved
                </span>
              )}
            </div>

            <div className="space-y-2">
              {results.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-card border border-border">
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.quantity} · {item.category}</p>
                  </div>
                  <span className={cn(
                    "text-xs font-medium px-2 py-1 rounded-full",
                    item.freshness_status === 'fresh' && "bg-primary/10 text-primary",
                    item.freshness_status === 'use_soon' && "bg-accent/10 text-accent",
                    item.freshness_status === 'expiring' && "bg-destructive/10 text-destructive",
                    item.freshness_status === 'expired' && "bg-destructive/20 text-destructive",
                  )}>
                    {item.freshness_status?.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              className="w-full mt-4 rounded-xl"
              onClick={() => { setResults(null); setSaved(false); }}
            >
              <Camera className="w-4 h-4 mr-2" /> Scan Again
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}