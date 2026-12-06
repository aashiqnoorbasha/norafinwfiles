import { base44 } from '@/api/base44Client';

// Nora Vision keeps three operations separate: image analysis (this model),
// nutrition estimation (replaceable with a nutrition database later) and
// deterministic maths done locally in scaleValues/sumItems.
export const VISION_MODEL = 'claude_sonnet_4_6';

const CONFIDENCE = {
  high: { label: 'Likely', text: 'text-emerald-400', chip: 'bg-emerald-400/10' },
  medium: { label: 'Maybe', text: 'text-amber-400', chip: 'bg-amber-400/10' },
  low: { label: 'Unsure', text: 'text-red-400', chip: 'bg-red-400/10' },
};

export function confidenceMeta(value) {
  return CONFIDENCE[value] || CONFIDENCE.medium;
}

export function normalizeConfidence(value) {
  const key = String(value || '').toLowerCase();
  return CONFIDENCE[key] ? key : 'medium';
}

export function mealForTime(date = new Date()) {
  const hour = date.getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 21) return 'dinner';
  return 'snack';
}

const num = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
};

const IDENTIFY_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string', description: 'One short sentence describing the meal' },
    uncertainty: { type: 'string', description: 'One short sentence about what the photo cannot tell' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'A single visible food item' },
          ingredients: { type: 'array', items: { type: 'string' } },
          category: { type: 'string' },
          preparation: { type: 'string', description: 'Visible cooking method, empty if unclear' },
          portion: { type: 'string', description: 'Everyday portion description with an approximate weight' },
          grams: { type: 'number', description: 'Approximate weight in grams for that portion' },
          confidence: { type: 'string', description: 'high, medium or low' }
        },
        required: ['name', 'portion', 'confidence']
      }
    }
  },
  required: ['summary', 'uncertainty', 'items']
};

const NUTRITION_SCHEMA = {
  type: 'object',
  properties: {
    uncertainty: { type: 'string', description: 'The biggest source of error, one short sentence' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          calories: { type: 'number' },
          protein_g: { type: 'number' },
          carbs_g: { type: 'number' },
          fat_g: { type: 'number' },
          fiber_g: { type: 'number' },
          sugar_g: { type: 'number' },
          sodium_mg: { type: 'number' },
          basis: { type: 'string', description: 'What the estimate is based on, max 12 words' }
        },
        required: ['name', 'calories']
      }
    }
  },
  required: ['items']
};

function identifyPrompt(mealLabel) {
  return `You are Nora Vision, the meal recognition layer of a personal health app. The user photographed a meal they are logging as ${mealLabel.toLowerCase()}. List the food items you can actually see in the photo.

Rules:
- Split the meal into separate food items (for example grilled chicken, white rice, broccoli, sauce) instead of treating the plate as one dish.
- Only name foods that are visible. Never invent hidden ingredients, cooking oils, dressings or sides you cannot see.
- If there is no food in the photo, return an empty items array and explain why in summary.
- portion: describe the visible amount in everyday terms plus an approximate weight, e.g. "about 1 cup, roughly 150 g". Never claim precision.
- grams: your rough estimate for that portion, or 0 if you cannot tell.
- confidence: high when food and portion are clear, medium when the food is recognisable but portion or preparation is unclear, low when the item is ambiguous or partly hidden.
- preparation: only a visible cooking method (grilled, fried, steamed, raw, baked). Leave empty if unclear.
- ingredients: up to 6 visible components of that item.
- summary: one short sentence about the meal. uncertainty: one short sentence about what the photo cannot show (hidden oil, sauces, exact weight). Never mention calories or nutrients in this step.
Return JSON only.`;
}

function nutritionPrompt(items) {
  const list = items
    .map((item, index) => `${index + 1}. ${item.name}${item.serving ? ` — ${item.serving}` : ''}${item.preparation ? ` (${item.preparation})` : ''}`)
    .join('\n');

  return `You are the nutrition estimation layer of a health app. Estimate the nutrients for each item below, for the portion described (not per 100 g).

Items:
${list}

Rules:
- Return exactly one entry per item, in the same order, repeating the name exactly as written.
- Use typical composition values for that food and preparation. Keep values internally consistent: protein x 4 + carbs x 4 + fat x 9 should be close to the calories.
- fiber_g, sugar_g and sodium_mg: give a best estimate, or 0 when you truly have no basis. Never invent a precise micronutrient value.
- basis: at most 12 words on what the estimate is based on, e.g. "typical grilled chicken breast, 150 g".
- uncertainty: one sentence about the biggest source of error for this meal.
Return JSON only.`;
}

export function visionErrorMessage(error) {
  const message = String(error?.message || '');
  if (/limit of integrations|integration credit|reached the limit/i.test(message)) {
    return 'Nora Vision is unavailable right now because the monthly AI analysis limit has been reached. You can still add food manually.';
  }
  if (/could not be loaded|unsupported image|invalid image/i.test(message)) {
    return 'That photo could not be read. Try a JPG or PNG photo of the plate.';
  }
  return message || 'Nora could not read this photo. Try another one.';
}

export async function uploadMealPhoto(file) {
  const result = await base44.integrations.Core.UploadPrivateFile({ file });
  if (!result?.file_uri) throw new Error('The photo could not be uploaded. Try again.');
  return result.file_uri;
}

// Signed photo links are reused for an hour so revisiting a screen does not
// spend another integration call per photo.
const signedCache = new Map();

export async function createSignedUrl(fileUri, expiresIn = 3600) {
  const key = `${fileUri}:${expiresIn}`;
  const cached = signedCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.url;

  const result = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri, expires_in: expiresIn });
  if (!result?.signed_url) throw new Error('The photo could not be opened.');

  signedCache.set(key, {
    url: result.signed_url,
    expiresAt: Date.now() + Math.max(30, expiresIn - 120) * 1000,
  });
  return result.signed_url;
}

export async function identifyFoods(imageUrl, mealLabel) {
  const result = await base44.integrations.Core.InvokeLLM({
    prompt: identifyPrompt(mealLabel),
    file_urls: [imageUrl],
    response_json_schema: IDENTIFY_SCHEMA,
    model: VISION_MODEL
  });

  const rawItems = Array.isArray(result?.items) ? result.items : [];
  const items = rawItems
    .filter((item) => item?.name)
    .map((item, index) => ({
      key: `vision-${Date.now()}-${index}`,
      name: String(item.name).trim(),
      serving: item.portion || (item.grams ? `about ${Math.round(item.grams)} g` : ''),
      preparation: item.preparation || '',
      category: item.category || '',
      ingredients: Array.isArray(item.ingredients) ? item.ingredients.slice(0, 6).map(String) : [],
      confidence: normalizeConfidence(item.confidence),
      multiplier: 1,
      calories: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      fiber_g: 0,
      sugar_g: 0,
      sodium_mg: 0,
      basis: ''
    }));

  return {
    summary: result?.summary || '',
    uncertainty: result?.uncertainty || '',
    items
  };
}

export async function estimateNutrition(items) {
  if (!items.length) return { items, uncertainty: '' };

  const result = await base44.integrations.Core.InvokeLLM({
    prompt: nutritionPrompt(items),
    response_json_schema: NUTRITION_SCHEMA,
    model: VISION_MODEL
  });

  const rows = Array.isArray(result?.items) ? result.items : [];

  const merged = items.map((item, index) => {
    const row = rows[index] || {};
    return {
      ...item,
      calories: num(row.calories),
      protein_g: num(row.protein_g),
      carbs_g: num(row.carbs_g),
      fat_g: num(row.fat_g),
      fiber_g: num(row.fiber_g),
      sugar_g: num(row.sugar_g),
      sodium_mg: num(row.sodium_mg),
      basis: row.basis || item.basis || ''
    };
  });

  return { items: merged, uncertainty: result?.uncertainty || '' };
}

export function scaledValues(item) {
  const multiplier = Number(item?.multiplier) || 1;
  return {
    calories: (Number(item?.calories) || 0) * multiplier,
    protein_g: (Number(item?.protein_g) || 0) * multiplier,
    carbs_g: (Number(item?.carbs_g) || 0) * multiplier,
    fat_g: (Number(item?.fat_g) || 0) * multiplier,
    fiber_g: (Number(item?.fiber_g) || 0) * multiplier,
    sugar_g: (Number(item?.sugar_g) || 0) * multiplier,
    sodium_mg: (Number(item?.sodium_mg) || 0) * multiplier
  };
}

export function sumItems(items = []) {
  return items.reduce(
    (totals, item) => {
      const values = scaledValues(item);
      return {
        calories: totals.calories + values.calories,
        protein_g: totals.protein_g + values.protein_g,
        carbs_g: totals.carbs_g + values.carbs_g,
        fat_g: totals.fat_g + values.fat_g,
        fiber_g: totals.fiber_g + values.fiber_g,
        sugar_g: totals.sugar_g + values.sugar_g,
        sodium_mg: totals.sodium_mg + values.sodium_mg
      };
    },
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, fiber_g: 0, sugar_g: 0, sodium_mg: 0 }
  );
}

export function toSavedItem(item) {
  const values = scaledValues(item);
  return {
    name: item.name.trim(),
    serving: item.serving || '',
    multiplier: Number(item.multiplier) || 1,
    preparation: item.preparation || '',
    ingredients: item.ingredients || [],
    confidence: item.confidence || 'medium',
    calories: Math.round(values.calories),
    protein_g: Math.round(values.protein_g),
    carbs_g: Math.round(values.carbs_g),
    fat_g: Math.round(values.fat_g),
    fiber_g: Math.round(values.fiber_g),
    sugar_g: Math.round(values.sugar_g),
    sodium_mg: Math.round(values.sodium_mg)
  };
}
