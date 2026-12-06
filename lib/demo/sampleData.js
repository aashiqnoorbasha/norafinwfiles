import { format, subDays } from 'date-fns';

const dateKey = (offset = 0) => format(subDays(new Date(), offset), 'yyyy-MM-dd');

const stamp = (offset = 0) =>
  new Date(Date.now() - offset * 24 * 60 * 60 * 1000).toISOString();

const clock = (minutes) => {
  const wrapped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}`;
};

const BEDTIMES = [22 * 60 + 50, 23 * 60 + 10, 23 * 60 + 35, 22 * 60 + 40, 23 * 60 + 25, 23 * 60 + 5, 22 * 60 + 55];
const WAKE_TIMES = [7 * 60 + 40, 7 * 60 + 5, 7 * 60 + 55, 7 * 60 + 15, 7 * 60 + 30, 7 * 60 + 20, 7 * 60 + 50];
const QUALITIES = [4, 3, 5, 4, 3, 5, 4];
const MOODS = ['calm', 'groggy', 'refreshed', 'rested', 'tired', 'calm', 'refreshed'];
const FACTORS = [
  [],
  ['Screen Time'],
  ['Exercise'],
  ['Caffeine'],
  ['Stress', 'Screen Time'],
  [],
  ['Exercise'],
];

export function buildSampleData() {
  const sleepLogs = Array.from({ length: 30 }, (_, i) => {
    const bedtime = BEDTIMES[i % 7];
    const wake = WAKE_TIMES[i % 7];
    const duration = ((wake - bedtime + 1440) % 1440) / 60;
    return {
      id: `sleeplog-${i + 1}`,
      created_date: stamp(i),
      updated_date: stamp(i),
      created_by_id: 'demo-user',
      date: dateKey(i),
      bedtime: clock(bedtime),
      fell_asleep_time: clock(bedtime + 12),
      wake_time: clock(wake),
      quality: QUALITIES[i % 7],
      duration_hours: Number(duration.toFixed(2)),
      mood: MOODS[i % 7],
      factors: FACTORS[i % 7],
      notes: '',
    };
  });

  const naps = [
    { date: dateKey(1), start_time: '14:10', end_time: '14:50', quality: 4, description: 'After a long walk' },
    { date: dateKey(3), start_time: '13:30', end_time: '14:05', quality: 3, description: '' },
    { date: dateKey(6), start_time: '15:00', end_time: '15:30', quality: 4, description: 'Sunday afternoon' },
    { date: dateKey(9), start_time: '12:45', end_time: '13:20', quality: 3, description: '' },
  ].map((nap, i) => ({
    id: `nap-${i + 1}`,
    created_date: stamp(i + 1),
    updated_date: stamp(i + 1),
    created_by_id: 'demo-user',
    duration_minutes: Number(nap.end_time.slice(0, 2)) * 60 + Number(nap.end_time.slice(3)) -
      (Number(nap.start_time.slice(0, 2)) * 60 + Number(nap.start_time.slice(3))),
    ...nap,
  }));

  const stepLogs = Array.from({ length: 14 }, (_, i) => ({
    id: `steplog-${i + 1}`,
    created_date: stamp(i),
    updated_date: stamp(i),
    created_by_id: 'demo-user',
    date: dateKey(i),
    steps: 5900 + ((i * 937) % 5300),
    source: 'manual',
    notes: '',
  }));

  const waterLogs = [
    { amount_ml: 400, notes: 'On waking' },
    { amount_ml: 500, notes: 'Mid-morning' },
    { amount_ml: 350, notes: 'With lunch' },
  ].map((log, i) => ({
    id: `waterlog-${i + 1}`,
    created_date: stamp(0),
    updated_date: stamp(0),
    created_by_id: 'demo-user',
    date: dateKey(0),
    source: 'manual',
    ...log,
  }));

  const foodEntries = [
    {
      date: dateKey(0), meal: 'breakfast', name: 'Greek yogurt with berries', serving: '1 bowl, 250 g',
      calories: 310, protein_g: 22, carbs_g: 34, fat_g: 9, fiber_g: 5, sugar_g: 18, sodium_mg: 90,
      source: 'manual', confidence: 'high', notes: '',
    },
    {
      date: dateKey(0), meal: 'lunch', name: 'Chicken and grain bowl', serving: '1 bowl, 420 g',
      calories: 620, protein_g: 42, carbs_g: 58, fat_g: 22, fiber_g: 9, sugar_g: 7, sodium_mg: 640,
      source: 'vision', confidence: 'medium', notes: 'From a café near the office',
    },
    {
      date: dateKey(0), meal: 'snack', name: 'Almonds', serving: 'a small handful, 30 g',
      calories: 180, protein_g: 6, carbs_g: 6, fat_g: 16, fiber_g: 3, sugar_g: 1, sodium_mg: 1,
      source: 'manual', confidence: 'high', notes: '',
    },
    {
      date: dateKey(1), meal: 'dinner', name: 'Roasted salmon with greens', serving: '1 plate, 380 g',
      calories: 540, protein_g: 38, carbs_g: 24, fat_g: 30, fiber_g: 7, sugar_g: 6, sodium_mg: 480,
      source: 'vision', confidence: 'high', notes: '',
    },
    {
      date: dateKey(1), meal: 'breakfast', name: 'Oatmeal with banana', serving: '1 bowl, 320 g',
      calories: 380, protein_g: 12, carbs_g: 62, fat_g: 8, fiber_g: 9, sugar_g: 21, sodium_mg: 60,
      source: 'manual', confidence: 'high', notes: '',
    },
  ].map((entry, i) => ({
    id: `foodentry-${i + 1}`,
    created_date: stamp(i),
    updated_date: stamp(i),
    created_by_id: 'demo-user',
    ...entry,
  }));

  const mealScans = [
    {
      date: dateKey(0),
      meal: 'lunch',
      photo_uri: 'demo://meal-lunch',
      summary: 'A grain bowl with grilled chicken, roasted vegetables and a yogurt dressing.',
      uncertainty: 'The dressing and cooking oil are hard to measure from a photo.',
      items: [
        { name: 'Grilled chicken', serving: 'about 1 cup, roughly 150 g', multiplier: 1, preparation: 'grilled', ingredients: ['chicken breast'], confidence: 'high', calories: 250, protein_g: 38, carbs_g: 0, fat_g: 9, fiber_g: 0, sugar_g: 0, sodium_mg: 320 },
        { name: 'Mixed grains', serving: 'about 1 cup, roughly 180 g', multiplier: 1, preparation: 'cooked', ingredients: ['quinoa', 'rice'], confidence: 'high', calories: 220, protein_g: 7, carbs_g: 42, fat_g: 3, fiber_g: 5, sugar_g: 1, sodium_mg: 30 },
        { name: 'Roasted vegetables', serving: 'about 1 cup, roughly 120 g', multiplier: 1, preparation: 'roasted', ingredients: ['courgette', 'pepper'], confidence: 'medium', calories: 110, protein_g: 3, carbs_g: 12, fat_g: 6, fiber_g: 4, sugar_g: 5, sodium_mg: 60 },
        { name: 'Yogurt dressing', serving: '2 tbsp, roughly 30 g', multiplier: 1, preparation: '', ingredients: ['yogurt', 'herbs'], confidence: 'low', calories: 60, protein_g: 2, carbs_g: 3, fat_g: 4, fiber_g: 0, sugar_g: 2, sodium_mg: 120 },
      ],
      item_count: 4,
      calories: 640,
      protein_g: 50,
      carbs_g: 57,
      fat_g: 22,
      fiber_g: 9,
      model: 'nora-vision',
      entry_ids: ['foodentry-2'],
    },
    {
      date: dateKey(1),
      meal: 'dinner',
      photo_uri: 'demo://meal-dinner',
      summary: 'Roasted salmon fillet with a side of leafy greens and lemon.',
      uncertainty: 'The amount of oil used for roasting cannot be seen.',
      items: [
        { name: 'Roasted salmon', serving: '1 fillet, roughly 150 g', multiplier: 1, preparation: 'roasted', ingredients: ['salmon'], confidence: 'high', calories: 330, protein_g: 34, carbs_g: 0, fat_g: 21, fiber_g: 0, sugar_g: 0, sodium_mg: 220 },
        { name: 'Leafy greens', serving: 'a large handful, roughly 90 g', multiplier: 1, preparation: 'sautéed', ingredients: ['spinach', 'kale'], confidence: 'high', calories: 90, protein_g: 4, carbs_g: 8, fat_g: 5, fiber_g: 4, sugar_g: 2, sodium_mg: 80 },
        { name: 'Lemon wedge', serving: '1 wedge', multiplier: 1, preparation: 'raw', ingredients: ['lemon'], confidence: 'high', calories: 5, protein_g: 0, carbs_g: 2, fat_g: 0, fiber_g: 0, sugar_g: 1, sodium_mg: 0 },
      ],
      item_count: 3,
      calories: 425,
      protein_g: 38,
      carbs_g: 10,
      fat_g: 26,
      fiber_g: 4,
      model: 'nora-vision',
      entry_ids: ['foodentry-4'],
    },
  ].map((scan, i) => ({
    id: `mealscan-${i + 1}`,
    created_date: stamp(i),
    updated_date: stamp(i),
    created_by_id: 'demo-user',
    ...scan,
  }));

  const healthProfile = {
    id: 'healthprofile-1',
    created_date: stamp(20),
    updated_date: stamp(0),
    created_by_id: 'demo-user',
    onboarded: true,
    daily_step_goal: 8500,
    calorie_goal: 2100,
    protein_goal_g: 130,
    carbs_goal_g: 240,
    fat_goal_g: 68,
    water_goal_ml: 2000,
    notes: '',
  };

  const sleepGoal = {
    id: 'sleepgoal-1',
    created_date: stamp(24),
    updated_date: stamp(0),
    created_by_id: 'demo-user',
    target_bedtime: '23:00',
    target_wake_time: '07:00',
    ideal_duration_hours: 8,
    enable_reminders: true,
    description: 'A steady bedtime, most nights.',
  };

  const mindfulnessSessions = [
    { date: dateKey(0), start_time: '07:40', duration_minutes: 10, activity: 'meditation', notes: 'Morning quiet' },
    { date: dateKey(2), start_time: '21:10', duration_minutes: 15, activity: 'guided_relaxation', notes: '' },
    { date: dateKey(4), start_time: '13:00', duration_minutes: 5, activity: 'mindful_breathing', notes: 'Between meetings' },
  ].map((session, i) => ({
    id: `mindfulness-${i + 1}`,
    created_date: stamp(i),
    updated_date: stamp(i),
    created_by_id: 'demo-user',
    ...session,
  }));

  const recoveryBreaks = [
    { date: dateKey(0), start_time: '11:20', duration_minutes: 10, break_type: 'screen', notes: 'Stepped outside without my phone' },
    { date: dateKey(1), start_time: '16:00', duration_minutes: 15, break_type: 'stretching', notes: '' },
    { date: dateKey(3), start_time: '18:30', duration_minutes: 20, break_type: 'outdoor', notes: 'Walk around the block' },
  ].map((entry, i) => ({
    id: `recoverybreak-${i + 1}`,
    created_date: stamp(i),
    updated_date: stamp(i),
    created_by_id: 'demo-user',
    ...entry,
  }));

  const alarms = [
    {
      id: 'alarm-1',
      created_date: stamp(12),
      updated_date: stamp(0),
      created_by_id: 'demo-user',
      alarm_time: '07:00',
      is_active: false,
      description: 'Weekday wake-up',
    },
  ];

  return { sleepLogs, naps, stepLogs, waterLogs, foodEntries, mealScans, healthProfile, sleepGoal, alarms, mindfulnessSessions, recoveryBreaks };
}
