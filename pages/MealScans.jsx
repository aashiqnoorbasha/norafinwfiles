import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Camera, ChevronRight, Loader2, Search } from 'lucide-react';
import { format, isToday, parseISO } from 'date-fns';
import { base44 } from '@/api/base44Client';
import ScreenHeader from '@/components/ScreenHeader';
import ScanPhoto from '@/components/vision/ScanPhoto';
import { MEALS, formatNumber } from '@/lib/health';
import { BotanicalSprig } from '@/components/botanical/Botanical';

const mealLabel = (key) => MEALS.find((meal) => meal.key === key)?.label || 'Meal';

export default function MealScans() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const { data: scans = [], isLoading } = useQuery({
    queryKey: ['mealScans'],
    queryFn: () => base44.entities.MealScan.list('-created_date', 40),
  });

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return scans;
    return scans.filter((scan) => {
      const haystack = [scan.summary, ...(scan.items || []).map((item) => item.name)].join(' ').toLowerCase();
      return haystack.includes(needle);
    });
  }, [scans, query]);

  // Only the newest few rows load a thumbnail, so opening history stays cheap.
  const photoIds = useMemo(() => new Set(filtered.slice(0, 6).map((scan) => scan.id)), [filtered]);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((scan) => {
      const key = scan.date || 'Unknown';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(scan);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const dayLabel = (date) => {
    if (!date || date === 'Unknown') return 'Earlier';
    const parsed = parseISO(date);
    return isToday(parsed) ? 'Today' : format(parsed, 'EEEE, d MMMM');
  };

  return (
    <div className="space-y-4 pb-4 animate-fade-in">
      <ScreenHeader eyebrow="Nora Vision" title="Meal history" onBack={() => navigate('/food')} />

      <Link
        to="/meal-scan"
        className="btn-liquid w-full py-3 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
      >
        <Camera className="w-4 h-4" strokeWidth={2} />
        Scan a meal
      </Link>

      {scans.length > 0 && (
        <div className="flex items-center gap-2 field px-3 py-2">
          <Search className="w-4 h-4 text-snoozely-muted flex-none" strokeWidth={1.8} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search meals and foods"
            className="w-full bg-transparent text-sm text-snoozely-text outline-none placeholder:text-snoozely-muted"
          />
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <section className="glass-subtle rounded-3xl p-6 text-center">
          <BotanicalSprig className="mx-auto mb-4 h-7 w-20 text-olive/55" />
          <div className="mx-auto grid place-items-center w-12 h-12 rounded-2xl bg-snoozely-muted/10 text-snoozely-muted">
            <Camera className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-sm text-snoozely-text font-light">
            {scans.length ? 'No meals match that search' : 'No scanned meals yet'}
          </p>
          <p className="mt-1 text-[11px] text-snoozely-muted font-light leading-relaxed">
            {scans.length
              ? 'Try another food name.'
              : 'Photograph a meal and Nora will estimate what is on the plate.'}
          </p>
        </section>
      ) : (
        <div className="space-y-5">
          {grouped.map(([date, dayScans]) => (
            <section key={date}>
              <p className="px-1 text-[10px] uppercase tracking-[0.16em] text-snoozely-muted">{dayLabel(date)}</p>
              <ul className="mt-2 space-y-2">
                {dayScans.map((scan) => {
                  const names = (scan.items || []).map((item) => item.name).filter(Boolean);
                  return (
                    <li key={scan.id}>
                      <Link
                        to={`/meal-scans/${scan.id}`}
                        className="glass-interactive flex items-center gap-3 rounded-2xl p-2.5"
                      >
                        <ScanPhoto
                          uri={photoIds.has(scan.id) ? scan.photo_uri : ''}
                          alt={scan.summary || 'Meal photo'}
                          className="w-14 h-14 rounded-xl flex-none"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-snoozely-text font-light truncate">
                            {mealLabel(scan.meal)} · {formatNumber(scan.calories)} kcal
                          </p>
                          <p className="text-[11px] text-snoozely-muted truncate">
                            {names.slice(0, 2).join(', ')}
                            {names.length > 2 ? ` +${names.length - 2}` : ''}
                          </p>
                          <p className="text-[10px] text-snoozely-muted mt-0.5">
                            {scan.item_count || names.length} item{(scan.item_count || names.length) === 1 ? '' : 's'}
                            {scan.created_date ? ` · ${format(parseISO(scan.created_date), 'h:mm a')}` : ''}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-snoozely-muted flex-none" strokeWidth={1.8} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
