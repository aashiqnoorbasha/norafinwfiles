import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Loader2, Plus } from 'lucide-react';
import { format, isToday, parseISO } from 'date-fns';
import { base44 } from '@/api/base44Client';
import ScreenHeader from '@/components/ScreenHeader';
import DayNav from '@/components/food/DayNav';
import NutritionSummary from '@/components/food/NutritionSummary';
import MealSection from '@/components/food/MealSection';
import FoodEntrySheet from '@/components/food/FoodEntrySheet';
import PullToRefresh from '@/components/PullToRefresh';
import { MEALS, entriesForMeal, todayKey } from '@/lib/health';

export default function Food() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(todayKey());
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [defaultMeal, setDefaultMeal] = useState('breakfast');

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['foodEntries', 'day', date],
    queryFn: () => base44.entities.FoodEntry.filter({ date }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['foodEntries'] });

  const openNew = (meal) => {
    setEditing(null);
    setDefaultMeal(meal);
    setSheetOpen(true);
  };

  const openEdit = (entry) => {
    setEditing(entry);
    setDefaultMeal(entry.meal);
    setSheetOpen(true);
  };

  const saveEntry = async (payload) => {
    if (editing) {
      await base44.entities.FoodEntry.update(editing.id, payload);
    } else {
      await base44.entities.FoodEntry.create({ ...payload, date });
    }
    await invalidate();
  };

  const deleteEntry = async (id) => {
    await base44.entities.FoodEntry.delete(id);
    await invalidate();
  };

  const nextMeal = MEALS.find((meal) => entriesForMeal(entries, meal.key).length === 0)?.key || 'snack';
  const dateLabel = isToday(parseISO(date)) ? 'Today' : format(parseISO(date), 'EEEE, d MMMM');

  return (
    <PullToRefresh onRefresh={() => queryClient.invalidateQueries({ queryKey: ['foodEntries'] })}>
    <div className="space-y-5 pb-4 animate-fade-in">
      <ScreenHeader eyebrow="Nora Health" title="Food" onBack={() => navigate('/health')} />

      <DayNav date={date} onChange={setDate} />

      {date !== todayKey() && (
        <button
          onClick={() => setDate(todayKey())}
          className="mx-auto block min-h-11 py-3 text-sm text-indigo-400 font-medium"
        >
          Back to today
        </button>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
        </div>
      ) : (
        <>
          <NutritionSummary entries={entries} />

          <div className="space-y-3">
            {MEALS.map((meal) => (
              <MealSection
                key={meal.key}
                meal={meal}
                entries={entriesForMeal(entries, meal.key)}
                onAdd={openNew}
                onEdit={openEdit}
                onDelete={deleteEntry}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => navigate('/meal-scan')}
              className="btn-liquid py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" strokeWidth={2} />
              Scan meal
            </button>
            <button
              onClick={() => openNew(nextMeal)}
              className="btn-glass py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              Add food
            </button>
          </div>

          <button
            onClick={() => navigate('/meal-scans')}
            className="mx-auto block min-h-11 py-3 text-sm text-indigo-400 font-medium"
          >
            Meal history
          </button>
        </>
      )}

      <FoodEntrySheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        entry={editing}
        defaultMeal={defaultMeal}
        dateLabel={dateLabel}
        onSave={saveEntry}
      />
    </div>
    </PullToRefresh>
  );
}
