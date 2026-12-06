import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { loadNoraContext, runNoraTurn } from '@/lib/noraBrain';

/**
 * Hands-free Nora assistant.
 * Holds a continuous speech recognizer open, waits for the wake phrase
 * ("Hey Nora"), then listens for one command, answers it, and speaks the reply.
 */
export function useNoraAssistant() {
  const queryClient = useQueryClient();
  const supported = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState('off'); // off | wake | command | thinking | speaking
  const [interim, setInterim] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');

  const modeRef = useRef('off');
  const enabledRef = useRef(false);
  const messagesRef = useRef([]);
  const recRef = useRef(null);
  const busyRef = useRef(false);
  const speechRef = useRef(null);
  const commandTimerRef = useRef(null);

  const updateMode = useCallback((next) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  const pushMessage = useCallback((message) => {
    messagesRef.current = [...messagesRef.current, message];
    setMessages(messagesRef.current);
  }, []);

  const speak = useCallback((text) => new Promise((resolve) => {
    if (!text || typeof window === 'undefined' || !window.speechSynthesis) {
      resolve();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    utterance.onend = resolve;
    utterance.onerror = resolve;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }), []);

  const runCommand = useCallback(async (rawText) => {
    const text = (rawText || '').trim();
    if (!text || busyRef.current) return;

    busyRef.current = true;
    clearTimeout(commandTimerRef.current);
    setError('');
    pushMessage({ role: 'user', text });
    updateMode('thinking');
    try { recRef.current?.abort(); } catch { /* recognizer already closed */ }

    try {
      const context = await loadNoraContext();
      const result = await runNoraTurn({ text, history: messagesRef.current, context });
      pushMessage({ role: 'nora', text: result.reply, note: result.actionLabel });
      if (result.action !== 'none') {
        queryClient.invalidateQueries({ queryKey: ['sleepLogs'] });
        queryClient.invalidateQueries({ queryKey: ['naps'] });
        queryClient.invalidateQueries({ queryKey: ['waterLogs'] });
      }
      updateMode('speaking');
      await speak(result.reply);
    } catch {
      setError('I could not reach your sleep data just now.');
      pushMessage({ role: 'nora', text: 'Sorry, something went wrong on my side.' });
    } finally {
      busyRef.current = false;
      updateMode(enabledRef.current ? 'wake' : 'off');
      if (enabledRef.current) {
        try { recRef.current?.start(); } catch { /* restart race, onend retries */ }
      }
    }
  }, [pushMessage, queryClient, speak, updateMode]);

  const handleSpeech = useCallback((event) => {
    const last = event.results[event.results.length - 1];
    const text = last[0]?.transcript?.trim() || '';

    if (!last.isFinal) {
      setInterim(text);
      return;
    }
    setInterim('');
    if (!text) return;

    const current = modeRef.current;

    if (current === 'wake') {
      const match = text.match(/\b(?:hey|hi|hello|okay|ok)\s+nora\b/i);
      if (!match) return;
      const rest = text.slice(match.index + match[0].length).replace(/^[\s,.!?]+/, '').trim();
      if (rest.length > 2) {
        runCommand(rest);
      } else {
        updateMode('command');
        // Give the user a moment to speak, then fall back to wake-word listening.
        clearTimeout(commandTimerRef.current);
        commandTimerRef.current = setTimeout(() => {
          if (modeRef.current === 'command') updateMode('wake');
        }, 9000);
      }
      return;
    }

    if (current === 'command') {
      runCommand(text);
    }
  }, [runCommand, updateMode]);

  useEffect(() => {
    speechRef.current = handleSpeech;
  }, [handleSpeech]);

  const startRecognition = useCallback(() => {
    if (!supported) return;

    if (!recRef.current) {
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognizer = new Recognition();
      recognizer.continuous = true;
      recognizer.interimResults = true;
      recognizer.lang = 'en-US';
      recognizer.onresult = (event) => speechRef.current?.(event);
      recognizer.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setError('Microphone access is blocked. Allow it in your browser to use the voice assistant.');
          enabledRef.current = false;
          setEnabled(false);
          updateMode('off');
        }
      };
      recognizer.onend = () => {
        if (enabledRef.current && (modeRef.current === 'wake' || modeRef.current === 'command')) {
          setTimeout(() => {
            if (enabledRef.current) {
              try { recognizer.start(); } catch { /* already restarting */ }
            }
          }, 350);
        }
      };
      recRef.current = recognizer;
    }

    try { recRef.current.start(); } catch { /* already started */ }
  }, [supported, updateMode]);

  const enable = useCallback(() => {
    if (!supported) {
      setError('This browser cannot listen for “Hey Nora”. You can still type to me.');
      return;
    }
    setError('');
    enabledRef.current = true;
    setEnabled(true);
    updateMode('wake');
    startRecognition();
  }, [startRecognition, supported, updateMode]);

  const disable = useCallback(() => {
    enabledRef.current = false;
    setEnabled(false);
    updateMode('off');
    setInterim('');
    clearTimeout(commandTimerRef.current);
    try { recRef.current?.abort(); } catch { /* not running */ }
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
  }, [updateMode]);

  const clear = useCallback(() => {
    messagesRef.current = [];
    setMessages([]);
  }, []);

  useEffect(() => () => {
    enabledRef.current = false;
    clearTimeout(commandTimerRef.current);
    try { recRef.current?.abort(); } catch { /* not running */ }
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
  }, []);

  return { supported, enabled, mode, interim, messages, error, enable, disable, ask: runCommand, clear };
}
