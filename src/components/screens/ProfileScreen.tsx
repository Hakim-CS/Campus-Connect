import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { 
  Settings, Edit, MapPin, BookOpen, Target, Users, MessageCircle, Clock,
  Trophy, Bell, Eye, Shield, HelpCircle, LogOut, Save, X, Check
} from 'lucide-react';
import profileImage1 from '@/assets/profile-1.jpg';
import { useAuth } from '@/contexts/AuthContext';
import * as api from '@/lib/api';
import { cn } from '@/lib/utils';

export function ProfileScreen() {
  const { user, logout, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    age: '',
    university: '',
    degree: '',
    year: '',
    bio: '',
    location: '',
  });

  const [stats, setStats] = useState({
    studyPartners: 0,
    messagesSent: 0,
    studyHours: 0,
    goalsCompleted: 0,
  });

  // Fetch stats
  useEffect(() => {
    api.getStats().then(setStats).catch(console.error);
  }, []);

  // Populate edit form when entering edit mode
  const startEditing = () => {
    setEditForm({
      name: user?.name || '',
      age: user?.age ? String(user.age) : '',
      university: user?.university || '',
      degree: user?.degree || '',
      year: user?.year || '',
      bio: user?.bio || '',
      location: user?.location || '',
    });
    setIsEditing(true);
  };

  // Task 5: Form with multiple input types saves to DB via PUT /api/users/:id
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await api.updateUser(user.id, {
        name: editForm.name,
        age: editForm.age ? parseInt(editForm.age) : null,
        university: editForm.university || null,
        degree: editForm.degree || null,
        year: editForm.year || null,
        bio: editForm.bio || null,
        location: editForm.location || null,
      });
      await refreshUser();
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to save profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const statCards = [
    { label: 'Study Partners', value: stats.studyPartners, icon: Users },
    { label: 'Study Hours', value: stats.studyHours, icon: Clock },
    { label: 'Messages Sent', value: stats.messagesSent, icon: MessageCircle },
    { label: 'Goals Achieved', value: stats.goalsCompleted, icon: Trophy },
  ];

  const settingsGroups = [
    {
      title: 'Preferences',
      items: [
        { icon: Bell, label: 'Push Notifications', hasSwitch: true, enabled: true },
        { icon: Eye, label: 'Profile Visibility', hasSwitch: true, enabled: true },
        { icon: MapPin, label: 'Show Location', hasSwitch: true, enabled: false },
      ]
    },
    {
      title: 'Account',
      items: [
        { icon: Shield, label: 'Privacy & Safety', hasSwitch: false },
        { icon: HelpCircle, label: 'Help & Support', hasSwitch: false },
        { icon: Settings, label: 'Account Settings', hasSwitch: false },
      ]
    }
  ];

  const handleLogout = async () => {
    try { await logout(); } catch (err) { console.error('Logout failed:', err); }
  };

  return (
    <div className="flex flex-col bg-background">
      {/* Header Banner */}
      <div className="relative">
        <div className="h-28 sm:h-32 bg-gradient-primary" />
        <div className="absolute -bottom-12 left-4 sm:left-6">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-background overflow-hidden bg-card shadow-elevated">
            <img src={profileImage1} alt={user?.name || 'Profile'} className="w-full h-full object-cover" />
          </div>
        </div>
        <Button 
          variant="outline" 
          size="icon"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-background/80 backdrop-blur-sm w-9 h-9"
        >
          <Settings size={16} />
        </Button>
      </div>

      {/* Profile Content */}
      <div className="pt-14 sm:pt-16 px-4 sm:px-6">
        {/* ─── Edit Mode Form (Task 5) ──────────────────────── */}
        {isEditing ? (
          <Card className="p-4 sm:p-5 mb-6 border-2 border-primary/30 bg-gradient-card animate-fade-in">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Edit className="w-4 h-4 text-primary" />
              Edit Profile
            </h3>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* text input */}
              <div>
                <label htmlFor="edit-name" className="text-sm font-medium text-foreground mb-1.5 block">Name *</label>
                <Input id="edit-name" type="text" value={editForm.name} onChange={(e) => setEditForm(p => ({ ...p, name: e.target.value }))} required className="bg-background border-border" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {/* number input */}
                <div>
                  <label htmlFor="edit-age" className="text-sm font-medium text-foreground mb-1.5 block">Age</label>
                  <Input id="edit-age" type="number" min="15" max="99" value={editForm.age} onChange={(e) => setEditForm(p => ({ ...p, age: e.target.value }))} className="bg-background border-border" />
                </div>
                {/* text input */}
                <div>
                  <label htmlFor="edit-year" className="text-sm font-medium text-foreground mb-1.5 block">Year</label>
                  <Input id="edit-year" type="text" placeholder="Junior" value={editForm.year} onChange={(e) => setEditForm(p => ({ ...p, year: e.target.value }))} className="bg-background border-border" />
                </div>
              </div>
              {/* text input */}
              <div>
                <label htmlFor="edit-uni" className="text-sm font-medium text-foreground mb-1.5 block">University</label>
                <Input id="edit-uni" type="text" value={editForm.university} onChange={(e) => setEditForm(p => ({ ...p, university: e.target.value }))} className="bg-background border-border" />
              </div>
              <div>
                <label htmlFor="edit-degree" className="text-sm font-medium text-foreground mb-1.5 block">Degree</label>
                <Input id="edit-degree" type="text" value={editForm.degree} onChange={(e) => setEditForm(p => ({ ...p, degree: e.target.value }))} className="bg-background border-border" />
              </div>
              <div>
                <label htmlFor="edit-location" className="text-sm font-medium text-foreground mb-1.5 block">Location</label>
                <Input id="edit-location" type="text" placeholder="Palo Alto, CA" value={editForm.location} onChange={(e) => setEditForm(p => ({ ...p, location: e.target.value }))} className="bg-background border-border" />
              </div>
              {/* textarea-like input */}
              <div>
                <label htmlFor="edit-bio" className="text-sm font-medium text-foreground mb-1.5 block">Bio</label>
                <textarea
                  id="edit-bio"
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm(p => ({ ...p, bio: e.target.value }))}
                  placeholder="Tell others about yourself..."
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <Button type="submit" disabled={saving || !editForm.name.trim()} className="flex-1 bg-gradient-primary text-primary-foreground btn-modern">
                  {saving ? (
                    <div className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</div>
                  ) : (
                    <div className="flex items-center gap-2"><Save className="w-4 h-4" /> Save Changes</div>
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          /* ─── Display Mode ──────────────────────────────────── */
          <>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-foreground truncate">{user?.name || 'Student'}</h1>
                <p className="text-sm text-muted-foreground">{user?.age || '?'} • {user?.year || 'Student'}</p>
                {user?.location && (
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin size={13} className="text-muted-foreground flex-shrink-0" />
                    <span className="text-xs sm:text-sm text-muted-foreground truncate">{user.location}</span>
                  </div>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={startEditing} className="flex-shrink-0">
                <Edit size={14} className="mr-1.5" />
                Edit
              </Button>
            </div>

            {/* University */}
            <Card className="p-3 sm:p-4 mb-4 bg-gradient-card border border-border">
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" />
                <span className="font-medium text-foreground text-sm sm:text-base truncate">{user?.university || 'University not set'}</span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground ml-6 sm:ml-7">{user?.degree || 'Degree not set'}</p>
            </Card>

            {/* Bio */}
            <div className="mb-5">
              <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1.5">About</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {user?.bio || 'No bio set yet. Tap Edit to add one!'}
              </p>
            </div>
          </>
        )}

        {/* Stats */}
        <div className="mb-5">
          <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3">Activity</h3>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="p-3 sm:p-4 bg-gradient-card border border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xl sm:text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                    <Icon className="w-5 h-5 text-primary flex-shrink-0" />
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Interests */}
        <div className="mb-5">
          <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Interests</h3>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {(user?.interests || []).length > 0 ? (
              user!.interests!.map((interest, index) => (
                <Badge key={index} variant="secondary" className="text-xs sm:text-sm bg-primary/10 border border-primary/20 text-primary">
                  {interest}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No interests added yet</p>
            )}
          </div>
        </div>

        {/* Study Goals */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <h3 className="text-base sm:text-lg font-semibold text-foreground">Study Goals</h3>
          </div>
          <div className="space-y-1.5">
            {(user?.study_goals || []).length > 0 ? (
              user!.study_goals!.map((goal, index) => (
                <div key={index} className="flex items-center gap-3 p-2.5 sm:p-3 rounded-lg bg-card border border-border">
                  <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                  <span className="text-sm text-foreground">{goal}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground p-3">No study goals set yet</p>
            )}
          </div>
        </div>

        {/* Settings */}
        <div className="mb-6">
          <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3">Settings</h3>
          <div className="space-y-5">
            {settingsGroups.map((group, groupIndex) => (
              <div key={groupIndex}>
                <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">{group.title}</h4>
                <Card className="divide-y divide-border bg-card border border-border">
                  {group.items.map((item, itemIndex) => {
                    const Icon = item.icon;
                    return (
                      <div key={itemIndex} className="flex items-center justify-between p-3 sm:p-4">
                        <div className="flex items-center gap-3">
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                          <span className="text-sm sm:text-base text-foreground">{item.label}</span>
                        </div>
                        {item.hasSwitch ? (
                          <Switch defaultChecked={item.enabled} />
                        ) : (
                          <span className="text-muted-foreground text-sm">›</span>
                        )}
                      </div>
                    );
                  })}
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* Logout */}
        <div className="pb-8">
          <Button variant="destructive" className="w-full" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}