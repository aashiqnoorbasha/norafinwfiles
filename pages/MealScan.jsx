import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format, subDays } from 'date-fns';
import { base44 } from '@/api/base44Client';
import ScreenHeader from '@/components/ScreenHeader';
import ScanCapture from '@/components/vision/ScanCapture';
import ScanPreview from '@/components/vision/ScanPreview';
import ScanProgress from '@/components/vision/ScanProgress';
import ScanResults from '@/components/vision/ScanResults';
import { MEALS, todayKey } from '@/lib/health';
import {
  VISION_MODEL,
  createSignedUrl,
  estimateNutrition,
  identifyFoods,
  mealForTime,
  sumItems,
  toSavedItem,
  uploadMealPhoto,
  visionErrorMessage,
} from '@/lib/vision';

export default function MealScan() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cameraRef = useRef(null);
  const libraryRef = useRef(null);

  const [phase, setPhase] = useState('capture');
  const [step, setStep] = useState(0);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [photoUri, setPhotoUri] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [items, setItems] = useState([]);
  const [meal, setMeal] = useState(mealForTime());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [recalculating, setRecalculating] = useState(false);

  const today = todayKey();
  const since = format(subDays(new Date(), 7), 'yyyy-MM-dd');
  const { data: recentEntries = [] } = useQuery({
    queryKey: ['foodEntries', 'vision-context', since],
    queryFn: () => base44.entities.FoodEntry.filter({ date: { $gte: since } }),
  });

  const mealLabel = MEALS.find((option) => option.key === meal)?.label || 'Meal';

  const pick = (event) => {
    const chosen = event.target.files?.[0];
    event.target.value = '';
    if (!chosen) return;
    if (!chosen.type.startsWith('image/')) {
      setError('Choose a photo of your meal.');
      return;
    }
    if (chosen.size > 12 * 1024 * 1024) {
      setError('That photo is too large. Use one under 12 MB.');
      return;
    }
    setError('');
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
    setPhase('preview');
  };

  const analyze = async () => {
    if (!file) return;
    setError('');
    setStep(0);
    setPhase('analyzing');
    try {
      const uri = await uploadMealPhoto(file);
      setPhotoUri(uri);
      setStep(1);
      const signed = await createSignedUrl(uri, 900);
      const found = await identifyFoods(signed, mealLabel);
      if (!found.items.length) {
        throw new Error('Nora could not find food in this photo. Try again with the whole plate in frame.');
      }
      setStep(2);
      const estimated = await estimateNutrition(found.items);
      setAnalysis({
        summary: found.summary,
        uncertainty: [found.uncertainty, estimated.uncertainty].filter(Boolean).join(' '),
      });
      setItems(estimated.items);
      setPhase('review');
    } catch (err) {
      setError(visionErrorMessage(err));
      setPhase('preview');
    }
  };

  const updateItem = (key, patch) =>
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...patch } : item)));

  const removeItem = (key) => setItems((current) => current.filter((item) => item.key !== key));

  const addItem = () =>
    setItems((current) => [
      ...current,
      {
        key: `manual-${Date.now()}`,
        name: '',
        serving: '',
        preparation: '',
        category: '',
        ingredients: [],
        confidence: 'medium',
        multiplier: 1,
        calories: 0,
        protein_g: 0,
        carbs_g: 0,
        fat_g: 0,
        fiber_g: 0,
        sugar_g: 0,
        sodium_mg: 0,
        basis: '',
      },
    ]);

  const recalculate = async () => {
    setRecalculating(true);
    setError('');
    try {
      const estimated = await estimateNutrition(items);
      setItems(estimated.items);
    } catch (err) {
      setError(visionErrorMessage(err));
    } finally {
      setRecalculating(false);
    }
  };

  const qnaContext = useMemo(() => {
    const named = items.filter((item) => item.name.trim());
    if (!named.length) return 'No meal analysis is available yet.';
    const totals = sumItems(named);
    const list = named
      .map(
        (item) =>
          `- ${item.name}${item.serving ? ` (${item.serving})` : ''}: ${Math.round(item.calories)} kcal, ${Math.round(
            item.protein_g
          )} g protein, ${Math.round(item.carbs_g)} g carbs, ${Math.round(item.fat_g)} g fat, confidence ${item.confidence}`
      )
      .join('\n');
    const loggedDays = new Set(recentEntries.map((entry) => entry.date)).size;
    const average = loggedDays
      ? Math.round(recentEntries.reduce((sum, entry) => sum + (Number(entry.calories) || 0), 0) / loggedDays)
      : 0;

    return `Meal: ${mealLabel}\n${list}\nTotals: ${Math.round(totals.calories)} kcal, ${Math.round(
      totals.protein_g
    )} g protein, ${Math.round(totals.carbs_g)} g carbs, ${Math.round(totals.fat_g)} g fat, ${Math.round(
      totals.fiber_g
    )} g fiber.\nWhat the photo cannot show: ${analysis?.uncertainty || 'hidden oils, sauces and exact weights.'}\nHistory: ${
      loggedDays
        ? `the user logged food on ${loggedDays} of the last 7 days, averaging ${average} kcal on logged days. These logs may be incomplete.`
        : 'no food logged in the last 7 days.'
    }`;
  }, [items, mealLabel, analysis, recentEntries]);

  const save = async () => {
    const clean = items.filter((item) => item.name.trim());
    if (!clean.length) {
      setError('Add at least one food item before saving.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const totals = sumItems(clean);
      const saved = clean.map(toSavedItem);
      const scan = await base44.entities.MealScan.create({
        date: today,
        meal,
        photo_uri: photoUri,
        summary: analysis?.summary || '',
        uncertainty: analysis?.uncertainty || '',
        items: saved,
        item_count: saved.length,
        calories: Math.round(totals.calories),
        protein_g: Math.round(totals.protein_g),
        carbs_g: Math.round(totals.carbs_g),
        fat_g: Math.round(totals.fat_g),
        fiber_g: Math.round(totals.fiber_g),
        model: VISION_MODEL,
      });

      const entries = await base44.entities.FoodEntry.bulkCreate(
        saved.map((item) => ({
          date: today,
          meal,
          name: item.name,
          calories: item.calories,
          protein_g: item.protein_g,
          carbs_g: item.carbs_g,
          fat_g: item.fat_g,
          fiber_g: item.fiber_g,
          sugar_g: item.sugar_g,
          sodium_mg: item.sodium_mg,
          serving: item.serving,
          source: 'vision',
          confidence: item.confidence,
          scan_id: scan.id,
        }))
      );

      await base44.entities.MealScan.update(scan.id, {
        entry_ids: Array.isArray(entries) ? entries.map((entry) => entry.id) : [],
      });

      queryClient.invalidateQueries({ queryKey: ['foodEntries'] });
      queryClient.invalidateQueries({ queryKey: ['mealScans'] });
      navigate(`/meal-scans/${scan.id}`);
    } catch (err) {
      setError(err?.message || 'Could not save this meal.');
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 pb-4 animate-fade-in">
      <ScreenHeader
        eyebrow="Nora Health"
        title="Scan a meal"
        subtitle="Nora Vision"
        onBack={() => navigate('/food')}
      />

      <div className="flex justify-end -mt-1">
        <Link to="/meal-scans" className="text-[11px] text-indigo-400 font-medium">
          Meal history
        </Link>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={pick}
      />
      <input ref={libraryRef} type="file" accept="image/*" className="hidden" onChange={pick} />

      {phase === 'capture' && (
        <ScanCapture
          onCamera={() => cameraRef.current?.click()}
          onLibrary={() => libraryRef.current?.click()}
        />
      )}

      {phase === 'preview' && (
        <>
          <ScanPreview
            src={preview}
            onRetake={() => cameraRef.current?.click()}
            onReplace={() => libraryRef.current?.click()}
            onAnalyze={analyze}
          />
          {error && <p className="text-xs text-red-400 text-center">{error}</p>}
        </>
      )}

      {phase === 'analyzing' && <ScanProgress step={step} src={preview} />}

      {phase === 'review' && analysis && (
        <ScanResults
          photoSrc={preview}
          summary={analysis.summary}
          uncertainty={analysis.uncertainty}
          items={items}
          meal={meal}
          onMealChange={setMeal}
          onItemChange={updateItem}
          onRemoveItem={removeItem}
          onAddItem={addItem}
          onRecalculate={recalculate}
          recalculating={recalculating}
          onSave={save}
          saving={saving}
          error={error}
          qnaContext={qnaContext}
        />
      )}
    </div>
  );
}
