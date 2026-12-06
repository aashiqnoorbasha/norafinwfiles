import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Check, Watch, Heart, Smartphone, Moon, Activity, Bluetooth, ChevronRight } from 'lucide-react';
import ScreenHeader from '@/components/ScreenHeader';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';

const integrations = [
  {
    id: 'apple_health',
    name: 'Apple Health',
    description: 'Sync sleep, heart rate, and activity data from your iPhone',
    icon: Heart,
    color: 'rose'
  },
  {
    id: 'google_fit',
    name: 'Google Fit',
    description: 'Connect sleep and wellness data from Google Fit',
    icon: Smartphone,
    color: 'emerald'
  },
  {
    id: 'fitbit',
    name: 'Fitbit',
    description: 'Sync sleep stages, heart rate, and SpO2 from your Fitbit device',
    icon: Watch,
    color: 'sky'
  },
  {
    id: 'garmin',
    name: 'Garmin',
    description: 'Import sleep scores and body battery from Garmin wearables',
    icon: Activity,
    color: 'indigo'
  },
  {
    id: 'oura',
    name: 'Oura Ring',
    description: 'Sync readiness, sleep score, and temperature data',
    icon: Moon,
    color: 'amber'
  }
];

const colorClasses = {
  rose: 'bg-rose-500/10 text-rose-400',
  emerald: 'bg-emerald-500/10 text-emerald-400',
  sky: 'bg-sky-500/10 text-sky-400',
  indigo: 'bg-indigo-500/10 text-indigo-400',
  amber: 'bg-amber-500/10 text-amber-400'
};

export default function Integrations() {
  useAlarmChecker();
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState([]);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  useEffect(() => {
    if (user?.integrations) {
      setConnected(user.integrations);
    }
  }, [user]);

  const toggleMutation = useMutation({
    mutationFn: async (integId) => {
      const isConn = connected.includes(integId);
      const updated = isConn
        ? connected.filter(id => id !== integId)
        : [...connected, integId];
      return base44.auth.updateMe({ integrations: updated });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
    }
  });

  const handleToggle = (integId) => {
    setConnected(prev =>
      prev.includes(integId)
        ? prev.filter(id => id !== integId)
        : [...prev, integId]
    );
    toggleMutation.mutate(integId);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Connect" title="Integrations" />

      <div className="glass-subtle flex items-start gap-3 rounded-2xl border-indigo-500/15 p-4">
        <Bluetooth className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
        <p className="text-snoozely-muted text-xs leading-relaxed">
          Connect your favorite health apps and wearable devices to sync sleep data automatically and get a more holistic view of your rest.
        </p>
      </div>

      {/* Connected count */}
      <div className="glass-elevated flex items-center justify-between rounded-2xl p-4">
        <div>
          <p className="text-snoozely-text font-light text-sm">Active Connections</p>
          <p className="text-snoozely-muted text-xs">{connected.length} of {integrations.length} services connected</p>
        </div>
        <div className="text-2xl font-extralight text-indigo-400">{connected.length}</div>
      </div>

      {/* Integration Cards */}
      <div className="space-y-3">
        {integrations.map(integ => {
          const Icon = integ.icon;
          const isConn = connected.includes(integ.id);
          return (
            <div
              key={integ.id}
              className="glass-secondary rounded-2xl p-4"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${colorClasses[integ.color]} flex-shrink-0`}>
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-snoozely-text font-light text-sm">{integ.name}</p>
                    {isConn && (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                        <Check className="w-3 h-3" /> Connected
                      </span>
                    )}
                  </div>
                  <p className="text-snoozely-muted text-xs leading-relaxed">{integ.description}</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(integ.id)}
                disabled={toggleMutation.isPending}
                className={`w-full mt-3 py-2.5 rounded-xl text-sm font-medium ${
                  isConn
                    ? 'btn-glass text-snoozely-muted hover:text-red-400'
                    : 'btn-liquid'
                }`}
              >
                {isConn ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Coming Soon */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">Coming Soon</p>
        <div className="rounded-2xl border border-dashed border-snoozely-border/70 bg-snoozely-card/30 p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-snoozely-muted/10">
            <Watch className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <p className="text-snoozely-muted font-light text-sm">Whoop, Withings & More</p>
            <p className="text-snoozely-muted text-xs">Additional integrations are on the way</p>
          </div>
          <ChevronRight className="w-4 h-4 text-snoozely-muted/40" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}
