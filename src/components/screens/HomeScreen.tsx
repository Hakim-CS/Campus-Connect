import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ThemeSwitch } from '@/components/ui/theme-switch';
import {
  Users, MessageCircle, Clock, TrendingUp, Target, BookOpen,
  Sparkles, Zap, Plus, Pencil, Trash2, Check, X, Save
} from 'lucide-react';
import heroStudents from '@/assets/hero-students.jpg';
import fotoStudents from '@/assets/foto-students.jpg';
import collage from '@/assets/collage.png';
import collage1 from '@/assets/collage_1.jpg';
import collage2 from '@/assets/collage_2.jpg';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import * as api from '@/lib/api';

export function HomeScreen() {
  const { user } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // API state
  const [stats, setStats] = useState({ studyPartners: 0, messagesSent: 0, studyHours: 0, goalsCompleted: 0 });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [studyGoals, setStudyGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ─── Task 5: CRUD State ────────────────────────────────────
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
  const [goalForm, setGoalForm] = useState({
    subject: '',
    progress: 0,
    deadline: '',
    emoji: '📚',
  });
  const [formLoading, setFormLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  // Fetch data from API
  const fetchData = async () => {
    try {
      const [statsData, activityData, goalsData] = await Promise.all([
        api.getStats(),
        api.getActivity(),
        api.getGoals(),
      ]);
      setStats(statsData);
      setRecentActivity(activityData);
      setStudyGoals(goalsData);
    } catch (err) {
      console.error('Failed to load home data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ─── Task 5: CRUD Handlers ─────────────────────────────────

  const resetGoalForm = () => {
    setGoalForm({ subject: '', progress: 0, deadline: '', emoji: '📚' });
    setShowGoalForm(false);
    setEditingGoalId(null);
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalForm.subject.trim()) return;
    setFormLoading(true);
    try {
      await api.createGoal({
        subject: goalForm.subject,
        progress: goalForm.progress,
        deadline: goalForm.deadline || undefined,
        emoji: goalForm.emoji,
      });
      resetGoalForm();
      fetchData(); // Refresh data
    } catch (err) {
      console.error('Failed to create goal:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditGoal = (goal: any) => {
    setEditingGoalId(goal.id);
    setGoalForm({
      subject: goal.subject,
      progress: goal.progress,
      deadline: goal.deadline || '',
      emoji: goal.emoji || '📚',
    });
    setShowGoalForm(true);
  };

  const handleUpdateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoalId || !goalForm.subject.trim()) return;
    setFormLoading(true);
    try {
      await api.updateGoal(editingGoalId, {
        subject: goalForm.subject,
        progress: goalForm.progress,
        deadline: goalForm.deadline || null,
        emoji: goalForm.emoji,
      });
      resetGoalForm();
      fetchData();
    } catch (err) {
      console.error('Failed to update goal:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteGoal = async (id: number) => {
    try {
      await api.deleteGoal(id);
      setDeleteConfirm(null);
      fetchData();
    } catch (err) {
      console.error('Failed to delete goal:', err);
    }
  };

  // ─── Hero Carousel ─────────────────────────────────────────

  const heroImages = [
    {
      src: heroStudents,
      title: "Join Study Groups",
      subtitle: "Find your perfect study partners and level up together!",
      badge: "🔥 Trending",
      icon: <Zap className="w-5 h-5 text-yellow-400" />
    },
    {
      src: fotoStudents,
      title: "Study Together",
      subtitle: "Collaborative learning that makes studying fun and effective!",
      badge: "✨ Popular",
      icon: <Sparkles className="w-5 h-5 text-blue-400" />
    },
    {
      src: collage,
      title: "Campus Life",
      subtitle: "Experience the vibrant student community and make memories!",
      badge: "📸 Moments",
      icon: <Target className="w-5 h-5 text-green-400" />
    },
    {
      src: collage1,
      title: "Study Success",
      subtitle: "Achieve your academic goals with peer support and motivation!",
      badge: "🎯 Goals",
      icon: <BookOpen className="w-5 h-5 text-purple-400" />
    },
    {
      src: collage2,
      title: "Connect & Learn",
      subtitle: "Build lasting friendships while excelling in your studies!",
      badge: "🤝 Friends",
      icon: <Users className="w-5 h-5 text-cyan-400" />
    }
  ];

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [heroImages.length, isPaused]);

  const statCards = [
    { label: 'Study Partners', value: String(stats.studyPartners), icon: Users, color: 'text-primary' },
    { label: 'Messages', value: String(stats.messagesSent), icon: MessageCircle, color: 'text-success' },
    { label: 'Study Hours', value: `${stats.studyHours}h`, icon: Clock, color: 'text-warning' },
    { label: 'Goals Done', value: String(stats.goalsCompleted), icon: Target, color: 'text-primary' },
  ];

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin} min ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHr / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const emojiOptions = ['📚', '🤖', '🗄️', '📱', '💻', '🧪', '🎨', '📊', '🧠', '🔬'];

  return (
    <div className="flex flex-col min-h-screen">
      {/* ─── Header ─────────────────────────────────────────── */}
      <div className="p-4 sm:p-6 bg-gradient-subtle relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-primary opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-primary opacity-5 rounded-full blur-2xl"></div>
        
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2 truncate">
              {getGreeting()}, {user?.name?.split(' ')[0] || 'Student'}!
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary animate-pulse flex-shrink-0" />
            </h1>
            <p className="text-sm text-muted-foreground">Ready to connect and learn today?</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <ThemeSwitch />
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-primary flex items-center justify-center shadow-glow">
              <span className="text-primary-foreground font-bold text-sm sm:text-base">{user?.name?.charAt(0) || 'S'}</span>
            </div>
          </div>
        </div>
        
        {/* Hero Carousel */}
        <div 
          className="relative rounded-2xl overflow-hidden mb-2 group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="relative h-48 sm:h-64 md:h-80">
            {heroImages.map((image, index) => (
              <div
                key={index}
                className={cn(
                  "absolute inset-0 transition-all duration-1000 ease-in-out",
                  index === currentSlide
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-105"
                )}
              >
                <img src={image.src} alt={image.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end">
                  <div className="p-4 sm:p-6 text-white">
                    <h3 className="font-semibold text-lg sm:text-xl flex items-center gap-2 mb-1">
                      {image.title} {image.icon}
                    </h3>
                    <p className="text-sm sm:text-base opacity-90">{image.subtitle}</p>
                  </div>
                </div>
                <div className="absolute top-3 right-3 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1">
                  <span className="text-white text-xs sm:text-sm font-medium">{image.badge}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Nav Arrows (desktop) */}
          <button
            onClick={() => setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full p-2 text-white transition-all opacity-0 group-hover:opacity-100 hidden sm:block"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => setCurrentSlide((prev) => (prev + 1) % heroImages.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full p-2 text-white transition-all opacity-0 group-hover:opacity-100 hidden sm:block"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Indicators */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-1.5">
            {heroImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  index === currentSlide ? "bg-white w-6" : "bg-white/50 w-1.5"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ─── Stats Grid ─────────────────────────────────────── */}
      <div className="px-4 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-semibold mb-3 text-foreground flex items-center gap-2">
          Your Progress <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="p-3 sm:p-4 bg-gradient-card border border-border card-hover">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-foreground">{loading ? '…' : stat.value}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                  <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10">
                    <Icon className={cn("w-4 h-4 sm:w-5 sm:h-5", stat.color)} />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════
          Task 5: Study Goals Dashboard (CRUD)
          - Form with 3+ input types (text, number/range, select, date-like text)
          - Create, Read, Update, Delete
         ═══════════════════════════════════════════════════════ */}
      <div className="px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-lg font-semibold text-foreground flex items-center gap-2">
            Study Goals <Target className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          </h2>
          <Button
            size="sm"
            onClick={() => { resetGoalForm(); setShowGoalForm(true); }}
            className="bg-gradient-primary text-primary-foreground btn-modern gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Goal</span>
          </Button>
        </div>

        {/* ── Goal Form (Create/Edit) ── */}
        {showGoalForm && (
          <Card className="p-4 sm:p-5 mb-4 border-2 border-primary/30 bg-gradient-card animate-fade-in">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              {editingGoalId ? <Pencil className="w-4 h-4 text-primary" /> : <Plus className="w-4 h-4 text-primary" />}
              {editingGoalId ? 'Edit Study Goal' : 'Create New Study Goal'}
            </h3>
            <form onSubmit={editingGoalId ? handleUpdateGoal : handleCreateGoal} className="space-y-4">
              {/* Input Type: text — Subject name */}
              <div>
                <label htmlFor="goal-subject" className="text-sm font-medium text-foreground mb-1.5 block">
                  Subject *
                </label>
                <Input
                  id="goal-subject"
                  type="text"
                  placeholder="e.g., Machine Learning, Database Design..."
                  value={goalForm.subject}
                  onChange={(e) => setGoalForm(prev => ({ ...prev, subject: e.target.value }))}
                  required
                  className="bg-background border-border"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Input Type: range (number) — Progress slider */}
                <div>
                  <label htmlFor="goal-progress" className="text-sm font-medium text-foreground mb-1.5 block">
                    Progress: <span className="text-primary font-bold">{goalForm.progress}%</span>
                  </label>
                  <input
                    id="goal-progress"
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={goalForm.progress}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, progress: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-secondary rounded-full appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                {/* Input Type: text (deadline) — Deadline */}
                <div>
                  <label htmlFor="goal-deadline" className="text-sm font-medium text-foreground mb-1.5 block">
                    Deadline
                  </label>
                  <Input
                    id="goal-deadline"
                    type="text"
                    placeholder="e.g., 3 days, 1 week..."
                    value={goalForm.deadline}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, deadline: e.target.value }))}
                    className="bg-background border-border"
                  />
                </div>
              </div>

              {/* Input Type: radio-like selection — Emoji picker */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Icon
                </label>
                <div className="flex flex-wrap gap-2">
                  {emojiOptions.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setGoalForm(prev => ({ ...prev, emoji: em }))}
                      className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center text-lg transition-all border-2",
                        goalForm.emoji === em
                          ? "border-primary bg-primary/10 scale-110"
                          : "border-border bg-card hover:border-primary/40 hover:scale-105"
                      )}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-2 pt-2">
                <Button
                  type="submit"
                  disabled={formLoading || !goalForm.subject.trim()}
                  className="flex-1 bg-gradient-primary text-primary-foreground btn-modern"
                >
                  {formLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Save className="w-4 h-4" />
                      {editingGoalId ? 'Update Goal' : 'Create Goal'}
                    </div>
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={resetGoalForm}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* ── Goals List (Dashboard) ── */}
        <div className="space-y-2.5">
          {loading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Loading goals...</p>
            </div>
          ) : studyGoals.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-2 border-border">
              <Target className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-2">No study goals yet</p>
              <p className="text-xs text-muted-foreground mb-4">Create your first goal to start tracking!</p>
              <Button size="sm" onClick={() => setShowGoalForm(true)} className="bg-gradient-primary text-primary-foreground">
                <Plus className="w-4 h-4 mr-1" /> Create Goal
              </Button>
            </Card>
          ) : (
            studyGoals.map((goal: any) => (
              <Card key={goal.id} className="p-3 sm:p-4 bg-gradient-card border border-border card-hover group">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-foreground flex items-center gap-2 text-sm sm:text-base">
                    <span className="text-lg">{goal.emoji || '📚'}</span>
                    {goal.subject}
                  </h3>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {deleteConfirm === goal.id ? (
                      <>
                        <Button
                          size="icon"
                          variant="destructive"
                          className="w-7 h-7"
                          onClick={() => handleDeleteGoal(goal.id)}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="outline"
                          className="w-7 h-7"
                          onClick={() => setDeleteConfirm(null)}
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-7 h-7 text-muted-foreground hover:text-primary"
                          onClick={() => handleEditGoal(goal)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-7 h-7 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteConfirm(goal.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-secondary rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-2.5 rounded-full transition-all duration-1000 ease-out gradient-animate"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                  <span className="text-xs sm:text-sm text-muted-foreground font-bold min-w-[2.5rem] text-right">
                    {goal.progress}%
                  </span>
                </div>
                {goal.deadline && (
                  <div className="mt-2">
                    <Badge variant="outline" className="text-xs bg-primary/5 border-primary/20">
                      ⏰ {goal.deadline}
                    </Badge>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>

      {/* ─── Recent Activity ────────────────────────────────── */}
      <div className="px-4 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-semibold mb-3 text-foreground flex items-center gap-2">
          Recent Activity
          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
        </h2>
        <div className="space-y-2">
          {loading ? (
            <div className="text-center py-6 text-sm text-muted-foreground">Loading...</div>
          ) : recentActivity.length === 0 ? (
            <p className="text-center py-6 text-sm text-muted-foreground">No recent activity</p>
          ) : (
            recentActivity.slice(0, 5).map((activity: any, index: number) => (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-xl bg-card border border-border card-hover">
                <div className="text-base float-gentle flex-shrink-0" style={{ animationDelay: `${index * 0.5}s` }}>
                  {activity.emoji || '📌'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground font-medium">{activity.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatTimeAgo(activity.created_at)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ─── Quick Actions ──────────────────────────────────── */}
      <div className="px-4 sm:px-6 py-4 mb-6">
        <h2 className="text-base sm:text-lg font-semibold mb-3 text-foreground">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="h-16 sm:h-20 flex-col bg-gradient-primary text-primary-foreground border-0 btn-modern shadow-glow"
          >
            <Users className="w-5 h-5 sm:w-6 sm:h-6 mb-1.5" />
            <span className="text-xs sm:text-sm font-semibold">Find Partners</span>
          </Button>
          <Button
            variant="outline"
            className="h-16 sm:h-20 flex-col bg-gradient-card border-primary/20 btn-modern"
          >
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 mb-1.5 text-primary" />
            <span className="text-xs sm:text-sm font-semibold">Start Session</span>
          </Button>
        </div>
      </div>
    </div>
  );
}