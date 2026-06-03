import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useNavigate, Link } from 'react-router-dom';
import {
  User, LogOut, Users, Pencil, Save, X,
  Target, Heart, UtensilsCrossed, Banknote
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function Profile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [familyDialog, setFamilyDialog] = useState(false);
  const [familyName, setFamilyName] = useState('');
  const [familyRelation, setFamilyRelation] = useState('child');

  const { data: profiles } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
    initialData: [],
  });

  const { data: family } = useQuery({
    queryKey: ['familyMembers'],
    queryFn: () => base44.entities.FamilyMember.list(),
    initialData: [],
  });

  const profile = profiles[0];

  const handleSave = async () => {
    if (profile) {
      await base44.entities.UserProfile.update(profile.id, editData);
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    }
    setEditing(false);
  };

  const addFamilyMember = async () => {
    if (!familyName) return;
    await base44.entities.FamilyMember.create({ name: familyName, relationship: familyRelation });
    queryClient.invalidateQueries({ queryKey: ['familyMembers'] });
    setFamilyName('');
    setFamilyDialog(false);
  };

  const removeFamilyMember = async (id) => {
    await base44.entities.FamilyMember.delete(id);
    queryClient.invalidateQueries({ queryKey: ['familyMembers'] });
  };

  const handleLogout = () => {
    base44.auth.logout('/login');
  };

  if (!profile) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:py-10">
      <h1 className="font-display text-2xl md:text-3xl font-bold mb-6">Profile</h1>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-6 rounded-2xl mb-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <User className="w-7 h-7 text-primary" />
              </div>
              <div>
                <p className="font-bold text-lg">{profile.gender === 'male' ? '♂' : profile.gender === 'female' ? '♀' : '⚧'} {profile.age} years old</p>
                <p className="text-sm text-muted-foreground">{profile.height_cm}cm · {profile.weight_kg}kg</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { setEditing(!editing); setEditData(profile); }}
              className="rounded-xl"
            >
              {editing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
            </Button>
          </div>

          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs">Age</Label>
                  <Input
                    type="number"
                    value={editData.age || ''}
                    onChange={(e) => setEditData({ ...editData, age: parseInt(e.target.value) })}
                    className="h-10 rounded-lg"
                  />
                </div>
                <div>
                  <Label className="text-xs">Height (cm)</Label>
                  <Input
                    type="number"
                    value={editData.height_cm || ''}
                    onChange={(e) => setEditData({ ...editData, height_cm: parseFloat(e.target.value) })}
                    className="h-10 rounded-lg"
                  />
                </div>
                <div>
                  <Label className="text-xs">Weight (kg)</Label>
                  <Input
                    type="number"
                    value={editData.weight_kg || ''}
                    onChange={(e) => setEditData({ ...editData, weight_kg: parseFloat(e.target.value) })}
                    className="h-10 rounded-lg"
                  />
                </div>
              </div>
              <Button onClick={handleSave} className="w-full rounded-xl" size="sm">
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Goals:</span>
                <div className="flex flex-wrap gap-1">
                  {(profile.health_goals || []).map((g, i) => (
                    <Badge key={i} variant="secondary" className="text-[10px] rounded-full capitalize">{g.replace('_', ' ')}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-500" />
                <span className="text-sm font-medium">Conditions:</span>
                <div className="flex flex-wrap gap-1">
                  {(profile.health_conditions || []).map((c, i) => (
                    <Badge key={i} variant="secondary" className="text-[10px] rounded-full">{c}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium">Cuisines:</span>
                <div className="flex flex-wrap gap-1">
                  {(profile.preferred_cuisines || []).map((c, i) => (
                    <Badge key={i} variant="secondary" className="text-[10px] rounded-full capitalize">{c}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Banknote className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Budget:</span>
                <Badge variant="secondary" className="text-[10px] rounded-full capitalize">{profile.budget_preference}</Badge>
              </div>
              <div className="pt-2 border-t border-border grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold">{profile.daily_calorie_target}</p>
                  <p className="text-[10px] text-muted-foreground">Cal Target</p>
                </div>
                <div>
                  <p className="text-lg font-bold">{profile.daily_protein_target}g</p>
                  <p className="text-[10px] text-muted-foreground">Protein</p>
                </div>
                <div>
                  <p className="text-lg font-bold">{profile.daily_fiber_target}g</p>
                  <p className="text-[10px] text-muted-foreground">Fiber</p>
                </div>
              </div>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Family Mode */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="p-6 rounded-2xl mb-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="font-display text-lg font-bold">Family</h3>
            </div>
            <Dialog open={familyDialog} onOpenChange={setFamilyDialog}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="rounded-xl text-xs">+ Add</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Family Member</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 pt-2">
                  <div>
                    <Label>Name</Label>
                    <Input value={familyName} onChange={(e) => setFamilyName(e.target.value)} placeholder="Name" className="mt-1" />
                  </div>
                  <div>
                    <Label>Relationship</Label>
                    <div className="flex gap-2 mt-1 flex-wrap">
                      {['father', 'mother', 'child', 'partner', 'other'].map(r => (
                        <button
                          key={r}
                          onClick={() => setFamilyRelation(r)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${familyRelation === r ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button onClick={addFamilyMember} className="w-full rounded-xl">Add Member</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {family.length === 0 ? (
            <p className="text-sm text-muted-foreground">Add family members for personalized family meal plans.</p>
          ) : (
            <div className="space-y-2">
              {family.map((m) => (
                <div key={m.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      {m.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{m.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{m.relationship}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeFamilyMember(m.id)}>
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

      <Button
        variant="outline"
        className="w-full rounded-xl text-destructive hover:text-destructive hover:bg-destructive/5"
        onClick={handleLogout}
      >
        <LogOut className="w-4 h-4 mr-2" /> Sign Out
      </Button>
    </div>
  );
}