import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/lib/ThemeContext';
import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import { Loader2, Moon, Sun, Bell, Target, Check, User, ChevronRight, Trash2, BellRing, Activity, BookOpen, HelpCircle, Clock, Sparkles, LogOut } from 'lucide-react';
import { openSleepTutorial } from '@/lib/sleepTutorial';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import ScreenHeader from '@/components/ScreenHeader';
import GlassToggle from '@/components/ui/glass-toggle';

export default function Settings() {
  useAlarmChecker();
  const { theme, effectiveTheme, setTheme } = useTheme();
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const [savedField, setSavedField] = useState(null);
  const [name, setName] = useState('');
  const [notifications, setNotifications] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  useEffect(() => {
    if (user) {
      setName(user.full_name || '');
      setNotifications(user.notify_reminders !== false);
    }
  }, [user]);

  const updateNameMutation = useMutation({
    mutationFn: (newName) => base44.auth.updateMe({ full_name: newName }),
    onSuccess: () => {
      setSavedField('name');
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setTimeout(() => setSavedField(null), 2000);
    }
  });

  const updateNotificationsMutation = useMutation({
    mutationFn: (enabled) => base44.auth.updateMe({ notify_reminders: enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
    }
  });

  const deleteAccount = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const user = await base44.auth.me();
      const safeDelete = (fn) => fn.catch(() => {});
      await Promise.all([
        safeDelete(base44.entities.SleepLog.deleteMany({ created_by: user.email })),
        safeDelete(base44.entities.Nap.deleteMany({ created_by: user.email })),
        safeDelete(base44.entities.Alarm.deleteMany({ created_by: user.email })),
        safeDelete(base44.entities.SleepGoal.deleteMany({ created_by: user.email })),
      ]);
      await base44.auth.logout();
    } catch (err) {
      setDeleteError('Failed to delete account. Please try again.');
      setIsDeleting(false);
    }
  };

  const signOut = () => {
    setIsSigningOut(true);
    logout();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="You" title="Settings" showBack={false} />

      {/* Appearance */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">Appearance</p>
        <div className="glass-secondary rounded-2xl p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              {effectiveTheme === 'dark' ? <Moon className="w-5 h-5 text-indigo-400" strokeWidth={1.5} /> : <Sun className="w-5 h-5 text-amber-400" strokeWidth={1.5} />}
            </div>
            <div>
              <p className="text-snoozely-text font-light text-sm">Theme</p>
              <p className="text-snoozely-muted text-xs">
                {theme === 'auto' ? `Auto · ${effectiveTheme === 'dark' ? 'Dark now' : 'Light now'}` : theme === 'dark' ? 'Dark' : 'Light'}
              </p>
            </div>
          </div>
          <div className="segmented">
            {[
              { key: 'light', label: 'Light', icon: Sun },
              { key: 'dark', label: 'Dark', icon: Moon },
              { key: 'auto', label: 'Auto', icon: Clock },
            ].map(opt => {
              const Icon = opt.icon;
              const active = theme === opt.key;
              return (
                <button
                  key={opt.key}
                  onClick={() => setTheme(opt.key)}
                  className={`segment ${active ? 'segment-active' : ''}`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {opt.label}
                </button>
              );
            })}
          </div>
          {theme === 'auto' && (
            <p className="text-snoozely-muted text-xs mt-3">Follows your device's light or dark setting.</p>
          )}
        </div>
      </div>

      {/* Account */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">Account</p>
        <div className="glass-secondary rounded-2xl p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <User className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-muted text-xs">Name</p>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => name !== (user?.full_name || '') && updateNameMutation.mutate(name)}
                className="bg-transparent text-snoozely-text font-light text-sm outline-none w-full"
              />
            </div>
            {savedField === 'name' && <Check className="w-4 h-4 text-emerald-400" />}
          </div>
          <div className="h-px bg-snoozely-border" />
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-snoozely-muted/10">
              <Bell className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Sleep Reminders</p>
              <p className="text-snoozely-muted text-xs">Get notified before bedtime</p>
            </div>
            <GlassToggle
              checked={notifications}
              onChange={(v) => { setNotifications(v); updateNotificationsMutation.mutate(v); }}
              disabled={updateNotificationsMutation.isPending}
            />
          </div>
        </div>
        <div className="glass-secondary rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-snoozely-muted/10">
              <span className="text-snoozely-muted text-sm">@</span>
            </div>
            <div>
              <p className="text-snoozely-muted text-xs">Email</p>
              <p className="text-snoozely-text font-light text-sm">{user?.email}</p>
            </div>
          </div>
        </div>
        <button
          onClick={signOut}
          disabled={isSigningOut}
          className="glass-interactive w-full rounded-2xl p-4 flex items-center gap-3 text-left"
        >
          <div className="p-2 rounded-xl bg-snoozely-muted/10">
            {isSigningOut ? (
              <Loader2 className="w-5 h-5 text-snoozely-muted animate-spin" strokeWidth={1.5} />
            ) : (
              <LogOut className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
            )}
          </div>
          <div className="flex-1">
            <p className="text-snoozely-text font-light text-sm">Sign Out</p>
            <p className="text-snoozely-muted text-xs">Sign out of Nora on this device</p>
          </div>
          <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
        </button>
        <button
          onClick={() => setShowDeleteDialog(true)}
          className="glass-secondary w-full rounded-2xl border-red-500/25 p-4 flex items-center gap-3 hover:bg-red-500/5 transition-colors"
        >
          <div className="p-2 rounded-xl bg-red-500/10">
            <Trash2 className="w-5 h-5 text-red-400" strokeWidth={1.5} />
          </div>
          <div className="flex-1 text-left">
            <p className="text-red-400 font-light text-sm">Delete Account</p>
            <p className="text-snoozely-muted text-xs">Permanently remove your account and data</p>
          </div>
        </button>
      </div>

      {/* Preferences */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">Preferences</p>
        <Link to="/sleep-goals" className="block">
          <div className="glass-interactive rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <Target className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Sleep Goals</p>
              <p className="text-snoozely-muted text-xs">Set your ideal schedule</p>
            </div>
            <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
          </div>
        </Link>
        <Link to="/Alarm" className="block">
          <div className="glass-interactive rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <Bell className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Alarm Clock</p>
              <p className="text-snoozely-muted text-xs">Manage wake-up alarms</p>
            </div>
            <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
          </div>
        </Link>
      </div>

      {/* More */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">More</p>
        <Link to="/reminders" className="block">
          <div className="glass-interactive rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <BellRing className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Reminders</p>
              <p className="text-snoozely-muted text-xs">Bedtime & morning routine alerts</p>
            </div>
            <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
          </div>
        </Link>
        <Link to="/integrations" className="block">
          <div className="glass-interactive rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <Activity className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Integrations</p>
              <p className="text-snoozely-muted text-xs">Sync health & wearable data</p>
            </div>
            <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
          </div>
        </Link>
        <Link to="/resources" className="block">
          <div className="glass-interactive rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <BookOpen className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Sleep Resources</p>
              <p className="text-snoozely-muted text-xs">Articles & science-backed tips</p>
            </div>
            <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
          </div>
        </Link>
        <button
          onClick={openSleepTutorial}
          className="glass-interactive w-full rounded-2xl p-4 flex items-center gap-3 text-left"
        >
          <div className="p-2 rounded-xl bg-indigo-500/10">
            <Sparkles className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <p className="text-snoozely-text font-light text-sm">Sleep Tutorial</p>
            <p className="text-snoozely-muted text-xs">Replay the mic & logging guide</p>
          </div>
          <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
        </button>
        <Link to="/support" className="block">
          <div className="glass-interactive rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <HelpCircle className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Support Center</p>
              <p className="text-snoozely-muted text-xs">FAQs, guides & contact us</p>
            </div>
            <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
          </div>
        </Link>
      </div>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete Account?</DialogTitle>
            <DialogDescription>
              This will permanently delete your account and all sleep data associated with it. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <button
              onClick={() => setShowDeleteDialog(false)}
              className="btn-glass w-full py-3 rounded-xl font-medium text-sm"
            >
              Cancel
            </button>
            {deleteError && <p className="text-red-400 text-xs text-center">{deleteError}</p>}
            <button
              onClick={deleteAccount}
              disabled={isDeleting}
              className="btn-liquid btn-danger w-full py-3 rounded-xl text-white font-medium text-sm disabled:opacity-60"
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Delete My Account'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
