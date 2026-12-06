import { Moon, Clock, Coffee, Smartphone, Wind, Activity, Brain, Heart, Home } from 'lucide-react';

export const categories = [
  { id: 'all', label: 'All' },
  { id: 'hygiene', label: 'Sleep Hygiene' },
  { id: 'relaxation', label: 'Relaxation' },
  { id: 'science', label: 'Science' },
  { id: 'lifestyle', label: 'Lifestyle' }
];

export const articles = [
  {
    id: 1,
    title: 'Understanding Your Sleep Cycles',
    category: 'science',
    readTime: '5 min',
    icon: Moon,
    summary: 'Learn about the four stages of sleep — from light sleep to deep REM — and why each phase matters for your overall rest and recovery.',
    sections: [
      {
        heading: 'The Four Stages of Sleep',
        paragraphs: [
          'Sleep is not one flat state — it moves through four distinct stages in waves. Stage 1 is the brief transition into sleep, lasting just a few minutes. Stage 2 makes up roughly half your night, marked by short bursts of brain activity called sleep spindles that help lock in memories.',
          'Stage 3 is deep sleep — the most physically restorative phase, when your body repairs tissue, strengthens the immune system, and releases growth hormone. Finally, REM sleep is where vivid dreaming happens and your brain processes emotions and consolidates learning.'
        ]
      },
      {
        heading: 'How Cycles Repeat Through the Night',
        paragraphs: [
          'A full cycle takes about 90 minutes, and most people complete four to six cycles per night. The balance shifts as the night goes on: early cycles are rich in deep sleep, while later cycles carry more REM.',
          'This is why cutting sleep short at the end of the night costs you disproportionately — you lose the REM-heavy cycles that support mood and memory.'
        ]
      },
      {
        heading: 'Waking at the Right Point',
        paragraphs: [
          'Woken abruptly from deep sleep, you feel heavy and disoriented — a state called sleep inertia. Waking from light sleep or REM feels far gentler, even with the same total hours.',
          'That is why an alarm set for the end of a cycle often leaves you feeling better than one set 30 minutes earlier.'
        ]
      }
    ],
    takeaway: 'Aim for a consistent 7–9 hours so your cycles can complete naturally, and keep your wake time stable to train the rhythm.'
  },
  {
    id: 2,
    title: 'Building a Calming Bedtime Routine',
    category: 'hygiene',
    readTime: '4 min',
    icon: Clock,
    summary: 'Discover how a consistent wind-down routine signals your brain that it is time to sleep, improving both how fast you fall asleep and sleep quality.',
    sections: [
      {
        heading: 'Why Routines Work',
        paragraphs: [
          'Your brain learns by association. Repeating the same sequence of calm activities every night creates a conditioned signal: these cues mean sleep is coming, and melatonin release begins earlier.',
          'People with consistent routines consistently fall asleep faster and report fewer night wakings — the effect is one of the most reliable findings in sleep research.'
        ]
      },
      {
        heading: 'The Core Elements',
        paragraphs: [
          'Start 30–60 minutes before your target bedtime. Dim the lights — bright overhead lighting suppresses melatonin as effectively as some screens.',
          'Choose two or three low-stimulation activities and do them in the same order: light reading, gentle stretching, a warm shower, or a few minutes of slow breathing.'
        ]
      },
      {
        heading: 'A Sample Wind-Down',
        paragraphs: [
          'Forty-five minutes out: screens off, lights to 50%, warm shower. Twenty minutes out: dim lamp, light stretching or a paper book. Five minutes out: four or five slow breaths, then lights out.',
          'The exact activities matter less than the consistency — the sequence itself becomes the signal.'
        ]
      }
    ],
    takeaway: 'Same order, same time, every night — including weekends. Consistency is what turns a routine into a sleep cue.'
  },
  {
    id: 3,
    title: 'Caffeine and Sleep: The Hidden Connection',
    category: 'lifestyle',
    readTime: '3 min',
    icon: Coffee,
    summary: 'Caffeine can stay in your system for up to 8 hours. Find out when to have your last cup and how it affects your sleep architecture.',
    sections: [
      {
        heading: 'How Long Caffeine Really Lasts',
        paragraphs: [
          'Caffeine has a half-life of five to six hours: a 4 PM coffee still leaves a quarter of the dose active in your blood at midnight. Sensitivity varies with genetics, but the clock runs longer than most people assume.',
          'You do not have to feel wired for caffeine to harm your sleep — even a dose you slept "fine" on measurably reduces deep sleep.'
        ]
      },
      {
        heading: 'The Adenosine Block',
        paragraphs: [
          'Through the day, a chemical called adenosine builds up in your brain, creating "sleep pressure." Caffeine blocks adenosine receptors — it does not remove the pressure, just hides it.',
          'When the caffeine wears off, all that accumulated pressure crashes in at once, which is why late coffee often ends in a 2 AM wake-up.'
        ]
      },
      {
        heading: 'Practical Cutoffs',
        paragraphs: [
          'A good rule: your last caffeine eight hours before bed. For a 10:30 PM bedtime that means no coffee after about 2:30 PM.',
          'Switch to decaf, herbal tea, or simply water in the afternoon — you keep the ritual without the chemistry.'
        ]
      }
    ],
    takeaway: 'Log caffeine as a sleep factor in Nora and watch your deep sleep respond — most people see the effect within days.'
  },
  {
    id: 4,
    title: 'Blue Light and Screen Time Before Bed',
    category: 'hygiene',
    readTime: '4 min',
    icon: Smartphone,
    summary: 'Electronic devices emit blue light that suppresses melatonin. Learn practical strategies to reduce screen exposure in the evening.',
    sections: [
      {
        heading: 'Why Screens Delay Sleep',
        paragraphs: [
          'Blue wavelengths (450–480nm) tell your brain it is daytime, directly suppressing melatonin release. Phones, tablets, and laptops are held close to the eyes, so the dose is significant.',
          'Beyond light, screens work against sleep in a second way: engaging content keeps your mind alert when it should be winding down.'
        ]
      },
      {
        heading: 'Realistic Strategies',
        paragraphs: [
          'A full digital sunset — no screens 1–2 hours before bed — is the gold standard, but any reduction helps. Enable night mode and lower brightness from early evening.',
          'Keep the phone physically out of arm\'s reach while sleeping: the biggest source of pre-bed screen time is the last "quick check" in bed.'
        ]
      },
      {
        heading: 'Replacing the Habit',
        paragraphs: [
          'The screen slot needs a replacement, not just a removal. Paper books, podcasts at low volume, gentle stretches, or tomorrow\'s to-do list on paper all fill the gap.',
          'Try a two-week trial of the last 30 minutes screen-free and compare your sleep latency in Nora before and after.'
        ]
      }
    ],
    takeaway: 'Screens off 30–60 minutes before bed, phone out of reach, night mode on for everything before that.'
  },
  {
    id: 5,
    title: 'Breathing Exercises for Deep Sleep',
    category: 'relaxation',
    readTime: '5 min',
    icon: Wind,
    summary: 'The 4-7-8 breathing technique and box breathing can calm your nervous system. Here is how to practice them before bed.',
    sections: [
      {
        heading: 'Why Breathing Works',
        paragraphs: [
          'Slow, extended exhalation activates the parasympathetic nervous system — your body\'s rest-and-digest mode. Heart rate drops, muscles release, and the mind quiets.',
          'Unlike sleep medication, breathing has no side effects, no tolerance, and works in under five minutes for most people.'
        ]
      },
      {
        heading: 'The 4-7-8 Technique',
        paragraphs: [
          'Inhale quietly through the nose for a count of 4. Hold the breath for a count of 7. Exhale slowly and completely through the mouth for a count of 8.',
          'Repeat four to eight cycles. The long exhale is the active ingredient — if holding feels strained, shorten the hold and lengthen the exhale instead.'
        ]
      },
      {
        heading: 'Box Breathing',
        paragraphs: [
          'Inhale for 4, hold for 4, exhale for 4, hold empty for 4 — tracing the four sides of a box. It is steadier and more symmetrical than 4-7-8, which some people find easier before bed.',
          'Practice either technique during the day first, when you are already calm. A technique learned under stress is much harder to deploy at night.'
        ]
      }
    ],
    takeaway: 'Four slow cycles in bed, exhale longer than inhale — that is enough to shift your nervous system toward sleep.'
  },
  {
    id: 6,
    title: 'Exercise Timing and Sleep Quality',
    category: 'lifestyle',
    readTime: '4 min',
    icon: Activity,
    summary: 'Regular exercise improves sleep, but timing matters. Explore the best times to work out for optimal nighttime rest.',
    sections: [
      {
        heading: 'Exercise is a Sleep Multiplier',
        paragraphs: [
          'Regular moderate exercise increases the amount of deep slow-wave sleep you get and reduces the time it takes to fall asleep. Even 30 minutes of brisk walking makes a measurable difference.',
          'Exercise also burns off the physical tension and anxiety that would otherwise follow you to bed.'
        ]
      },
      {
        heading: 'Timing Matters',
        paragraphs: [
          'Morning and afternoon sessions are the best sleep promoters — morning light exposure plus movement is a powerful circadian signal.',
          'Vigorous exercise within about two hours of bedtime can backfire: elevated core temperature, heart rate, and adrenaline delay sleep onset. The effect fades with fitness, but beginners feel it most.'
        ]
      },
      {
        heading: 'If Evenings Are Your Only Slot',
        paragraphs: [
          'Do not skip the workout — the long-term benefit outweighs the timing cost. Instead, keep late sessions moderate (yoga, easy cycling, walking) and finish at least 90 minutes before bed.',
          'A cool shower afterward helps bring your core temperature down, which is itself a sleep-onset cue.'
        ]
      }
    ],
    takeaway: 'Move most days; if it must be evening, keep it gentle and finish 90+ minutes before bed.'
  },
  {
    id: 7,
    title: 'Managing Stress for Better Rest',
    category: 'relaxation',
    readTime: '6 min',
    icon: Brain,
    summary: 'Racing thoughts keep you awake. Discover mindfulness techniques and journaling prompts to quiet your mind before sleep.',
    sections: [
      {
        heading: 'The Racing Mind Problem',
        paragraphs: [
          'Stress keeps you awake through cognitive arousal: an alert, planning brain that will not downshift. It is the most common self-reported cause of insomnia — more than noise, light, or caffeine.',
          'The key insight is that you cannot argue your way to sleep. Suppression backfires; the thoughts get louder when you push them away.'
        ]
      },
      {
        heading: 'The Worry Journal',
        paragraphs: [
          'Set aside ten minutes in the early evening — not in bed — to write down everything on your mind, plus the very next action for each item. This "brain dump" externalizes the loop your brain keeps rehearsing.',
          'Research on this technique shows it measurably shortens sleep onset. The brain relaxes once problems have an appointment, rather than needing solving at 1 AM.'
        ]
      },
      {
        heading: 'In-Bed Techniques',
        paragraphs: [
          'If thoughts arrive in bed, pair them with a body scan: move attention slowly from toes to head, noting sensations without judging. The mental load of scanning leaves little bandwidth for worrying.',
          'The cognitive shuffle also works — listing random unrelated words (apple, lantern, tram) occupies the language networks that rumination needs.'
        ]
      }
    ],
    takeaway: 'Brain-dump worries in the early evening; in bed, use a body scan or word game to occupy the mind instead of fighting it.'
  },
  {
    id: 8,
    title: 'The Power of a 20-Minute Power Nap',
    category: 'science',
    readTime: '3 min',
    icon: Coffee,
    summary: 'Short naps can boost alertness and mood without disrupting nighttime sleep. Learn the ideal nap length and timing.',
    sections: [
      {
        heading: 'The Ideal Length',
        paragraphs: [
          'Ten to twenty minutes is the sweet spot. You stay in the light stages of sleep, so you wake refreshed rather than groggy — the disorientation of waking from deep sleep is called sleep inertia.',
          'Thirty minutes or more and you risk entering deep sleep mid-nap, waking worse than before and carrying less sleep pressure into the night.'
        ]
      },
      {
        heading: 'Timing Is Everything',
        paragraphs: [
          'Nap in the early afternoon — roughly 1 to 3 PM — when the circadian dip makes sleep come easily. Napping after 4 PM steals sleep pressure from the night and can delay your bedtime by hours.',
          'Keep naps in a dim, quiet spot with an alarm set. Log them in Nora: a nap that reliably pushes your bedtime past 11:30 PM is telling you something.'
        ]
      },
      {
        heading: 'The Coffee Nap Trick',
        paragraphs: [
          'Drink a coffee immediately before a 20-minute nap. Caffeine takes about 20 minutes to reach your brain — so it kicks in exactly as you wake, compounding the nap\'s alertness boost.',
          'Reserve it for genuinely low moments; using it daily builds caffeine tolerance and eats into your caffeine-free window before bed.'
        ]
      }
    ],
    takeaway: '10–20 minutes, before 3 PM, with an alarm — the nap that refreshes without taxing the night.'
  },
  {
    id: 9,
    title: 'Optimizing Your Sleep Environment',
    category: 'hygiene',
    readTime: '5 min',
    icon: Home,
    summary: 'Temperature, lighting, and noise all impact sleep. Create the perfect sleep sanctuary with these science-backed tips.',
    sections: [
      {
        heading: 'Cool Beats Cozy',
        paragraphs: [
          'Your core temperature must drop about 1°C to initiate sleep, so bedroom temperature is the single strongest environmental lever. Aim for 16–19°C (60–67°F).',
          'A warm shower 60–90 minutes before bed paradoxically helps: it draws blood to the skin, and the rapid cooldown afterward accelerates the drop.'
        ]
      },
      {
        heading: 'Darkness and Light',
        paragraphs: [
          'Even dim light through eyelids measurably lightens sleep. Blackout curtains, an eye mask, or simply covering glowing LEDs all work — the darker the better, all night.',
          'If you get up at night, avoid bright lights: a dim, warm nightlight preserves melatonin far better than a bathroom floodlight.'
        ]
      },
      {
        heading: 'Sound Strategy',
        paragraphs: [
          'Your brain keeps processing sound asleep, which is why an irregular noise wakes you more than a steady one. Consistent white or pink noise masks door slams, traffic, and snoring partners.',
          'Earplugs work too, but many people find steady background sound more comfortable long-term. The goal is constancy, not silence.'
        ]
      }
    ],
    takeaway: 'Cool (16–19°C), dark, and acoustically constant — the three pillars of a sleep sanctuary.'
  }
];
