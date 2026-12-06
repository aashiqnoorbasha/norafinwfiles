import React, { useState, useRef, useCallback } from 'react';
import { Loader2, ChevronDown } from 'lucide-react';

const PULL_THRESHOLD = 70;
const MAX_PULL = 100;

export default function PullToRefresh({ onRefresh, children }) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startY = useRef(0);
  const pullRef = useRef(0);
  const pulling = useRef(false);

  const handleTouchStart = useCallback((e) => {
    if (window.scrollY <= 0 && !isRefreshing) {
      startY.current = e.touches[0].clientY;
      pulling.current = true;
    }
  }, [isRefreshing]);

  const handleTouchMove = useCallback((e) => {
    if (!pulling.current || isRefreshing) return;
    const diff = e.touches[0].clientY - startY.current;
    if (diff > 0 && window.scrollY <= 0) {
      e.preventDefault();
      const distance = Math.min(diff * 0.5, MAX_PULL);
      pullRef.current = distance;
      setPullDistance(distance);
    }
  }, [isRefreshing]);

  const handleTouchEnd = useCallback(async () => {
    if (!pulling.current) return;
    pulling.current = false;
    const distance = pullRef.current;
    if (distance >= PULL_THRESHOLD) {
      setIsRefreshing(true);
      setPullDistance(40);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
    pullRef.current = 0;
  }, [onRefresh]);

  const progress = Math.min(pullDistance / PULL_THRESHOLD, 1);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex items-center justify-center overflow-hidden transition-all duration-200 ease-out"
        style={{ height: isRefreshing ? 40 : pullDistance }}
      >
        {isRefreshing ? (
          <div className="glass-subtle grid h-9 w-9 place-items-center rounded-full">
            <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" strokeWidth={1.5} />
          </div>
        ) : pullDistance > 0 ? (
          <div className="glass-subtle grid h-9 w-9 place-items-center rounded-full" style={{ opacity: progress }}>
            <ChevronDown
              className="w-4 h-4 text-indigo-400 transition-transform duration-200"
              style={{ transform: `rotate(${progress * 180}deg)` }}
              strokeWidth={1.5}
            />
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
}
