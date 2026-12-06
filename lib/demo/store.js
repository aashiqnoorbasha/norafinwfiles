import { buildSampleData } from './sampleData';

// A quiet placeholder photo for demo meal scans, so no private file is involved.
const DEMO_PHOTO =
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80';

const DEMO_USER = {
  id: 'demo-user',
  full_name: 'Alex Rivera',
  email: 'alex@nora.demo',
  role: 'user',
  onboarding_complete: true,
};

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date);

function matchesCondition(value, condition) {
  if (!isPlainObject(condition)) return value === condition;
  return Object.entries(condition).every(([operator, target]) => {
    switch (operator) {
      case '$gte': return value >= target;
      case '$gt': return value > target;
      case '$lte': return value <= target;
      case '$lt': return value < target;
      case '$ne': return value !== target;
      case '$in': return Array.isArray(target) && target.includes(value);
      case '$nin': return Array.isArray(target) && !target.includes(value);
      case '$exists': return (value !== undefined) === Boolean(target);
      case '$regex': return new RegExp(target, 'i').test(String(value ?? ''));
      default: return true;
    }
  });
}

function matches(row, query = {}) {
  return Object.entries(query).every(([key, condition]) => {
    if (key === '$or' && Array.isArray(condition)) {
      return condition.some((branch) => matches(row, branch));
    }
    return matchesCondition(row[key], condition);
  });
}

function compare(a, b) {
  if (a === b) return 0;
  if (a === undefined || a === null) return 1;
  if (b === undefined || b === null) return -1;
  return a < b ? -1 : 1;
}

function sortRows(rows, sort = '-created_date') {
  const fields = Array.isArray(sort) ? sort : [sort];
  return [...rows].sort((a, b) => {
    for (const field of fields) {
      const descending = String(field).startsWith('-');
      const key = descending ? String(field).slice(1) : String(field);
      const result = compare(a[key], b[key]);
      if (result !== 0) return descending ? -result : result;
    }
    return 0;
  });
}

const page = (items) => ({ items, next_cursor: null, has_more: false });

function createEntity(name, seed = []) {
  let rows = seed.map((row) => ({ ...row }));
  let counter = rows.length;

  const create = async (data = {}) => {
    const now = new Date().toISOString();
    const row = {
      id: `${name.toLowerCase()}-${++counter}`,
      created_date: now,
      updated_date: now,
      created_by_id: DEMO_USER.id,
      ...data,
    };
    rows = [row, ...rows];
    return { ...row };
  };

  const update = async (id, data = {}) => {
    const index = rows.findIndex((row) => row.id === id);
    if (index === -1) throw new Error(`${name} not found`);
    rows[index] = { ...rows[index], ...data, updated_date: new Date().toISOString() };
    return { ...rows[index] };
  };

  const remove = async (id) => {
    rows = rows.filter((row) => row.id !== id);
    return { success: true };
  };

  return {
    async list(sortOrOptions = '-created_date', limit) {
      if (isPlainObject(sortOrOptions)) {
        const { sort = '-created_date', limit: take, distinct } = sortOrOptions;
        if (distinct) return { items: [...new Set(rows.map((row) => row[distinct]))] };
        return page(sortRows(rows, sort).slice(0, take ?? 500));
      }
      return sortRows(rows, sortOrOptions).slice(0, limit ?? 500);
    },

    async filter(query = {}, sortOrOptions, limit) {
      let sort = '-created_date';
      let take = 500;
      let asPage = false;

      if (typeof sortOrOptions === 'string') {
        sort = sortOrOptions;
        take = limit ?? 500;
      } else if (sortOrOptions) {
        sort = sortOrOptions.sort ?? '-created_date';
        take = sortOrOptions.limit ?? 500;
        asPage = true;
      }

      const found = sortRows(rows.filter((row) => matches(row, query)), sort).slice(0, take);
      return asPage ? page(found) : found;
    },

    async get(id) {
      const row = rows.find((item) => item.id === id);
      if (!row) throw new Error(`${name} not found`);
      return { ...row };
    },

    create,
    async bulkCreate(items = []) {
      const created = [];
      for (const item of items) created.push(await create(item));
      return created;
    },
    update,
    async bulkUpdate(items = []) {
      const updated = [];
      for (const item of items) {
        const { id, ...patch } = item;
        updated.push(await update(id, patch));
      }
      return updated;
    },
    async updateMany(query = {}, changes = {}) {
      const patch = changes.$set || changes;
      const targets = rows.filter((row) => matches(row, query));
      targets.forEach((row) => {
        Object.assign(row, patch, { updated_date: new Date().toISOString() });
      });
      return { updated: targets.length, has_more: false };
    },
    delete: remove,
    async deleteMany(query = {}) {
      const before = rows.length;
      rows = rows.filter((row) => !matches(row, query));
      return { success: true, deleted: before - rows.length };
    },
    async count(query = {}) {
      return rows.filter((row) => matches(row, query)).length;
    },
    async aggregate() {
      return { rows: [] };
    },
    subscribe() {
      return () => {};
    },
  };
}

function stubLLM({ prompt = '', response_json_schema: schema } = {}) {
  const properties = schema?.properties || {};

  if (/nutrition estimation layer/i.test(prompt)) {
    const names = [...prompt.matchAll(/^\s*\d+\.\s*(.+?)(?:\s+—\s+.+)?$/gm)].map((match) => match[1].trim());
    const items = (names.length ? names : ['Meal']).map((name, index) => ({
      name,
      calories: 170 + index * 85,
      protein_g: 9 + index * 4,
      carbs_g: 16 + index * 7,
      fat_g: 6 + index * 3,
      fiber_g: 3,
      sugar_g: 3,
      sodium_mg: 160,
      basis: 'typical portion for this food',
    }));
    return { items, uncertainty: 'Portions and cooking oil are estimated from the photo.' };
  }

  if (/Nora Vision/i.test(prompt) || properties.summary) {
    return {
      summary: 'A warm bowl with oats, berries and a spoon of yogurt.',
      uncertainty: 'Hidden sweeteners and exact weights cannot be seen.',
      items: [
        { name: 'Oatmeal', ingredients: ['oats', 'milk'], category: 'grain', preparation: 'cooked', portion: 'about 1 cup, roughly 220 g', grams: 220, confidence: 'high' },
        { name: 'Mixed berries', ingredients: ['blueberries', 'raspberries'], category: 'fruit', preparation: 'raw', portion: 'a handful, roughly 60 g', grams: 60, confidence: 'high' },
        { name: 'Greek yogurt', ingredients: ['yogurt'], category: 'dairy', preparation: '', portion: '2 tbsp, roughly 40 g', grams: 40, confidence: 'medium' },
      ],
    };
  }

  if (properties.reply) {
    return {
      reply:
        'You have averaged about seven and a half hours this week, and your steadiest nights followed the earlier bedtimes. Keep your wind-down close to eleven and the mornings should keep feeling lighter.',
      action: 'none',
    };
  }

  if (properties.low_confidence) {
    return {
      date: new Date().toISOString().slice(0, 10),
      bedtime: '23:10',
      fell_asleep_time: '23:25',
      wake_time: '07:05',
      quality: 4,
      mood: 'calm',
      factors: [],
      notes: '',
      low_confidence: [],
    };
  }

  return 'This is a demo conversation, so Nora is answering with a sample response. Everything you see here is illustrative data.';
}

export function createDemoStore({ onLogin } = {}) {
  const sample = buildSampleData();
  const user = { ...DEMO_USER };

  return {
    entities: {
      SleepLog: createEntity('SleepLog', sample.sleepLogs),
      Nap: createEntity('Nap', sample.naps),
      StepLog: createEntity('StepLog', sample.stepLogs),
      WaterLog: createEntity('WaterLog', sample.waterLogs),
      FoodEntry: createEntity('FoodEntry', sample.foodEntries),
      MealScan: createEntity('MealScan', sample.mealScans),
      HealthProfile: createEntity('HealthProfile', [sample.healthProfile]),
      SleepGoal: createEntity('SleepGoal', [sample.sleepGoal]),
      Alarm: createEntity('Alarm', sample.alarms),
      MindfulnessSession: createEntity('MindfulnessSession', sample.mindfulnessSessions),
      RecoveryBreak: createEntity('RecoveryBreak', sample.recoveryBreaks),
    },
    auth: {
      async me() {
        return { ...user };
      },
      async updateMe(patch = {}) {
        Object.assign(user, patch);
        return { ...user };
      },
      async isAuthenticated() {
        return true;
      },
      async logout() {
        window.location.assign('/');
      },
      // Leaves the demo for the real platform login, so an account can be
      // created from inside the sample experience.
      redirectToLogin(next = '/') {
        if (onLogin) onLogin(next);
        else window.location.assign(next);
      },
    },
    integrations: {
      Core: {
        InvokeLLM: async (payload) => stubLLM(payload),
        UploadPrivateFile: async () => ({ file_uri: 'demo://meal-photo' }),
        UploadPublicFile: async () => ({ file_url: DEMO_PHOTO }),
        CreateFileSignedUrl: async () => ({ signed_url: DEMO_PHOTO }),
        SendEmail: async () => ({ success: true }),
        GenerateImage: async () => ({ url: DEMO_PHOTO }),
      },
    },
    functions: {
      async invoke() {
        return { data: { success: true } };
      },
    },
  };
}
