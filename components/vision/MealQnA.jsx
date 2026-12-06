import React, { useState } from 'react';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { visionErrorMessage } from '@/lib/vision';

const SUGGESTIONS = [
  'What foods are in this meal?',
  'Which items are you unsure about?',
  'Explain the nutrition breakdown',
];

export default function MealQnA({ context }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const ask = async (question) => {
    const text = (question ?? input).trim();
    if (!text || loading) return;
    setInput('');
    setMessages((current) => [...current, { role: 'user', text }]);
    setLoading(true);
    try {
      const answer = await base44.integrations.Core.InvokeLLM({
        prompt: `You are Nora, a calm and non-judgmental nutrition guide. The user photographed a meal and the analysis below was produced by Nora Vision.

${context}

Rules:
- Answer using only this analysis and the history note.
- 2 to 3 short sentences, plain language, no markdown, no emoji, no lists.
- Never diagnose, never give medical advice, never shame the user about food and never encourage restriction.
- If the photo cannot support the answer (hidden oils, sauces, exact weights, ingredients that are not visible), say so plainly.
- If asked to compare with past meals, use the history note and say that logs may be incomplete.

User question: "${text}"`,
      });
      setMessages((current) => [...current, { role: 'nora', text: String(answer || '').trim() || 'I am not sure about that one.' }]);
    } catch (error) {
      setMessages((current) => [...current, { role: 'nora', text: visionErrorMessage(error) }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="glass-subtle rounded-3xl p-4">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-indigo-400" strokeWidth={1.8} />
        <h2 className="text-sm font-light text-snoozely-text">Ask Nora about this meal</h2>
      </div>

      {messages.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => ask(suggestion)}
              className="chip px-2.5 py-1.5 text-[11px] text-left"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {messages.length > 0 && (
        <ul className="mt-3 space-y-2">
          {messages.map((message, index) => (
            <li
              key={index}
              className={`max-w-[92%] rounded-2xl px-3 py-2 text-xs font-light leading-relaxed ${
                message.role === 'user'
                  ? 'ml-auto bg-indigo-500/15 text-snoozely-text'
                  : 'bg-snoozely-muted/10 text-snoozely-text'
              }`}
            >
              {message.text}
            </li>
          ))}
          {loading && (
            <li className="flex items-center gap-2 text-[11px] text-snoozely-muted">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Nora is thinking
            </li>
          )}
        </ul>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask();
        }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about this meal"
          className="field flex-1 min-w-0 px-3 py-2 text-xs text-snoozely-text outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          aria-label="Ask Nora"
          className="icon-btn flex-none disabled:opacity-40"
        >
          <Send className="w-4 h-4" strokeWidth={1.8} />
        </button>
      </form>
    </section>
  );
}
