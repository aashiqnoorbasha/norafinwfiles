import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Send, Check, LifeBuoy, BookOpen, MessageCircle, ChevronRight, Sparkles } from 'lucide-react';
import { openSleepTutorial } from '@/lib/sleepTutorial';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import ScreenHeader from '@/components/ScreenHeader';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import { Link } from 'react-router-dom';

const faqs = [
  {
    q: 'How does the smart alarm work?',
    a: 'Set your desired wake-up time in the Alarm screen. When the time arrives, the alarm rings and prompts you to report your bedtime and sleep quality. You must complete this quick sleep report to dismiss the alarm — this ensures your data stays accurate.'
  },
  {
    q: 'How is sleep duration calculated?',
    a: 'Sleep duration is automatically calculated from your bedtime and wake-up time. If you wake up after midnight, the app handles the overnight calculation for you.'
  },
  {
    q: 'Can I track naps separately?',
    a: 'Yes! Head to the Rest tab in the bottom navigation to log daytime naps. Nap rest is added to your nightly sleep to show your total daily rest.'
  },
  {
    q: 'What are Sleep Goals for?',
    a: 'Sleep Goals let you set your ideal bedtime, wake-up time, and target sleep duration. Snoozely uses these to personalize coaching insights and detect when your patterns drift from your ideal schedule.'
  },
  {
    q: 'How do I switch between dark and light mode?',
    a: 'Go to Settings → Appearance and toggle Dark Mode on or off. Your preference is saved automatically and applies across the entire app.'
  },
  {
    q: 'Is my sleep data private?',
    a: 'Your sleep data is tied to your account and is only visible to you. We do not share or sell your personal sleep information.'
  }
];

export default function Support() {
  useAlarmChecker();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) return;
    setSending(true);
    try {
      await base44.integrations.Core.SendEmail({
        to: user?.email || '',
        subject: `[Snoozely Support] ${form.subject}`,
        body: `Hi ${user?.full_name || 'there'},\n\nWe've received your support request:\n\n"${form.message}"\n\nOur team will get back to you within 24 hours.\n\n— The Snoozely Team`
      });
      setSent(true);
      setForm({ subject: '', message: '' });
      setTimeout(() => setSent(false), 3000);
    } catch (err) {
      // let it bubble
    }
    setSending(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Help" title="Support Center" />

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/resources" className="glass-interactive rounded-2xl p-4">
          <div className="p-2 rounded-xl bg-indigo-500/10 w-fit mb-2">
            <BookOpen className="w-4 h-4 text-indigo-400" strokeWidth={1.5} />
          </div>
          <p className="text-snoozely-text font-light text-sm">Guides</p>
          <p className="text-snoozely-muted text-xs">Browse sleep resources</p>
        </Link>
        <div className="glass-secondary rounded-2xl p-4">
          <div className="p-2 rounded-xl bg-indigo-500/10 w-fit mb-2">
            <MessageCircle className="w-4 h-4 text-indigo-400" strokeWidth={1.5} />
          </div>
          <p className="text-snoozely-text font-light text-sm">Contact</p>
          <p className="text-snoozely-muted text-xs">Send us a message</p>
        </div>
      </div>

      <button
        onClick={openSleepTutorial}
        className="glass-interactive w-full rounded-2xl p-4 flex items-center gap-3 text-left"
      >
        <div className="p-2 rounded-xl bg-indigo-500/10">
          <Sparkles className="w-4 h-4 text-indigo-400" strokeWidth={1.5} />
        </div>
        <div className="flex-1">
          <p className="text-snoozely-text font-light text-sm">Replay the sleep tutorial</p>
          <p className="text-snoozely-muted text-xs">Mic, logging and insights in under a minute</p>
        </div>
        <ChevronRight className="w-5 h-5 text-snoozely-muted" strokeWidth={1.5} />
      </button>

      {/* FAQ */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">FAQ</p>
        <div className="glass-secondary rounded-2xl overflow-hidden">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-b border-snoozely-border last:border-0">
                <AccordionTrigger className="px-4 py-3.5 text-snoozely-text font-light text-sm text-left hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4 text-snoozely-muted text-sm leading-relaxed">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>

      {/* Contact Form */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">Contact Us</p>
        <form onSubmit={handleSubmit} className="glass-secondary rounded-2xl p-4 space-y-3">
          <div>
            <label className="text-snoozely-muted text-xs mb-1 block">Subject</label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="What do you need help with?"
              className="field w-full px-3 py-2.5 text-snoozely-text text-sm"
            />
          </div>
          <div>
            <label className="text-snoozely-muted text-xs mb-1 block">Message</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm(prev => ({ ...prev, message: e.target.value }))}
              placeholder="Tell us more..."
              rows={4}
              className="field w-full px-3 py-2.5 text-snoozely-text text-sm resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={sending || sent || !form.subject.trim() || !form.message.trim()}
            className={`w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 ${
              sent
                ? 'bg-emerald-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                : 'btn-liquid disabled:opacity-40'
            }`}
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : sent ? (
              <><Check className="w-4 h-4" /> Sent!</>
            ) : (
              <><Send className="w-4 h-4" /> Send Message</>
            )}
          </button>
        </form>
      </div>

      <div className="glass-subtle flex items-start gap-3 rounded-2xl p-4">
        <LifeBuoy className="w-4 h-4 text-snoozely-muted mt-0.5 flex-shrink-0" strokeWidth={1.5} />
        <p className="text-snoozely-muted text-xs leading-relaxed">
          We typically respond within 24 hours. For urgent issues, include "URGENT" in your subject line.
        </p>
      </div>
    </div>
  );
}
