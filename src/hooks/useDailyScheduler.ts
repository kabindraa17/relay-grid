import { useEffect, useState } from 'react';
import { getLocalDateKey, getMidnightCountdown, getPuzzleNumber } from '../utils/seededRandom';

export interface DailySchedule {
  dateKey: string;
  puzzleNumber: number;
  countdown: string;
}

/**
 * Tracks the local calendar date (YYYY-MM-DD), puzzle number relative to 2026-01-01,
 * and a live HH:MM:SS countdown ticking every second until local midnight.
 */
export function useDailyScheduler(): DailySchedule {
  const [schedule, setSchedule] = useState<DailySchedule>(() => {
    const now = new Date();
    return {
      dateKey: getLocalDateKey(now),
      puzzleNumber: getPuzzleNumber(now),
      countdown: getMidnightCountdown(now)
    };
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      setSchedule({
        dateKey: getLocalDateKey(now),
        puzzleNumber: getPuzzleNumber(now),
        countdown: getMidnightCountdown(now)
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return schedule;
}
