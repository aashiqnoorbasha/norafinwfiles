import { useRef, useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';

export function useVoiceSleepCapture() {
  const [status, setStatus] = useState('idle'); // idle | listening | parsing
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  const capture = useCallback((onResult) => {
    setError('');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setError('Voice input is not supported on this device.');
      return;
    }
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setStatus('listening');
    rec.onerror = () => { setStatus('idle'); setError('No speech detected. Try again.'); };
    rec.onend = () => { /* status managed by result flow */ };
    rec.onresult = async (e) => {
      const transcript = e.results[0][0].transcript;
      setStatus('parsing');
      try {
        const today = format(new Date(), 'yyyy-MM-dd');
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Extract sleep log details from this spoken note. Today is ${today}.
Return JSON with:
- "date": YYYY-MM-DD (use today if not stated)
- "bedtime": 24h HH:mm the person went to bed (null if not stated)
- "fell_asleep_time": 24h HH:mm they estimate falling asleep (null if not stated)
- "wake_time": 24h HH:mm they woke up / got out of bed (null if not stated)
- "quality": integer 1-5 (5 excellent; "slept well/great"=4-5, "okay/fine"=3, "poorly/bad"=1-2); null if not stated
- "mood": one-word mood if mentioned (e.g. calm, anxious, refreshed, groggy), else null
- "factors": array with any of ["Caffeine","Stress","Screen Time","Exercise","Alcohol"] that were mentioned as affecting sleep
- "notes": short summary of anything else relevant, or null
- "low_confidence": array of field names you are NOT confident about (from: bedtime, fell_asleep_time, wake_time, quality, mood, factors)
Only include fields actually mentioned or strongly implied. Transcript: "${transcript}"`,
          response_json_schema: {
            type: 'object',
            properties: {
              date: { type: 'string' },
              bedtime: { type: 'string' },
              fell_asleep_time: { type: 'string' },
              wake_time: { type: 'string' },
              quality: { type: 'number' },
              mood: { type: 'string' },
              factors: { type: 'array', items: { type: 'string' } },
              notes: { type: 'string' },
              low_confidence: { type: 'array', items: { type: 'string' } }
            }
          }
        });
        onResult(res);
      } catch (err) {
        setError("Couldn't understand that — try again.");
      } finally {
        setStatus('idle');
      }
    };
    recognitionRef.current = rec;
    rec.start();
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setStatus('idle');
  }, []);

  return { status, error, capture, stop };
}
