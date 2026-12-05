import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export default function TimePicker({ value, onChange, label, icon: Icon }) {
  const [mode, setMode] = useState('adjust');
  const [hours, setHours] = useState('22');
  const [minutes, setMinutes] = useState('00');
  const [period, setPeriod] = useState('PM');

  useEffect(() => {
    if (value) {
      const [h, m] = value.split(':');
      const hourNum = parseInt(h);
      const isPM = hourNum >= 12;
      const hour12 = hourNum % 12 || 12;
      setHours(hour12.toString().padStart(2, '0'));
      setMinutes(m);
      setPeriod(isPM ? 'PM' : 'AM');
    }
  }, [mode]);

  useEffect(() => {
    if (mode !== 'adjust') return;
    let hour24 = parseInt(hours);
    if (period === 'PM' && hour24 !== 12) hour24 += 12;
    if (period === 'AM' && hour24 === 12) hour24 = 0;
    const timeString = `${hour24.toString().padStart(2, '0')}:${minutes}`;
    onChange(timeString);
  }, [hours, minutes, period, mode]);

  const incrementHours = () => {
    setHours(h => {
      const num = (parseInt(h) % 12) + 1;
      return num.toString().padStart(2, '0');
    });
  };

  const decrementHours = () => {
    setHours(h => {
      let num = parseInt(h) - 1;
      if (num < 1) num = 12;
      return num.toString().padStart(2, '0');
    });
  };

  const incrementMinutes = () => {
    setMinutes(m => {
      const num = (parseInt(m) + 5) % 60;
      return num.toString().padStart(2, '0');
    });
  };

  const decrementMinutes = () => {
    setMinutes(m => {
      let num = parseInt(m) - 5;
      if (num < 0) num = 55;
      return num.toString().padStart(2, '0');
    });
  };

  const togglePeriod = () => {
    setPeriod(p => p === 'AM' ? 'PM' : 'AM');
  };

  const SpinButton = ({ onUp, onDown, value }) => (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onUp}
        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-snoozely-muted hover:text-indigo-400 transition-colors"
      >
        <ChevronUp className="w-5 h-5" />
      </button>
      <span className="text-3xl font-extralight text-snoozely-text w-12 text-center tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={onDown}
        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-snoozely-muted hover:text-indigo-400 transition-colors"
      >
        <ChevronDown className="w-5 h-5" />
      </button>
    </div>
  );

  return (
    <div className="glass rounded-2xl p-5 border border-snoozely-border/40">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <Icon className="w-4 h-4 text-indigo-400" strokeWidth={1.5} />
            </div>
          )}
          <label className="text-snoozely-muted text-sm">{label}</label>
        </div>
        <div className="segmented w-auto">
          <button
            type="button"
            onClick={() => setMode('adjust')}
            className={`segment px-2.5 py-1 ${mode === 'adjust' ? 'segment-active' : ''}`}
          >
            Adjust
          </button>
          <button
            type="button"
            onClick={() => setMode('type')}
            className={`segment px-2.5 py-1 ${mode === 'type' ? 'segment-active' : ''}`}
          >
            Type
          </button>
        </div>
      </div>

      {mode === 'adjust' ? (
        <div className="flex items-center justify-center gap-2">
          <SpinButton
            value={hours}
            onUp={incrementHours}
            onDown={decrementHours}
          />
          <span className="text-2xl font-extralight text-snoozely-muted pb-1">:</span>
          <SpinButton
            value={minutes}
            onUp={incrementMinutes}
            onDown={decrementMinutes}
          />
          <button
            type="button"
            onClick={togglePeriod}
            className="ml-3 px-3 py-2 rounded-xl bg-indigo-500/20 text-indigo-400 text-sm font-medium hover:bg-indigo-500/30 transition-colors"
          >
            {period}
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center py-1.5">
          <input
            type="time"
            value={value}
            onChange={(e) => { if (e.target.value) onChange(e.target.value); }}
            className="bg-transparent text-3xl font-extralight text-snoozely-text text-center border-none outline-none w-40 [color-scheme:light] dark:[color-scheme:dark] cursor-pointer"
          />
        </div>
      )}
    </div>
  );
}
