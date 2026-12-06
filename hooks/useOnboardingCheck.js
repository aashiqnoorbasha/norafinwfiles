import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';

export function useOnboardingCheck() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const user = await base44.auth.me();
        if (user?.onboarding_complete) {
          if (mounted) setStatus('show_app');
          return;
        }
        const logs = await base44.entities.SleepLog.list('-created_date', 1);
        if (logs.length > 0) {
          await base44.auth.updateMe({ onboarding_complete: true });
          if (mounted) setStatus('show_app');
        } else {
          navigate('/Onboarding');
        }
      } catch {
        if (mounted) setStatus('show_app');
      }
    };
    check();
    return () => { mounted = false; };
  }, [navigate]);

  return status;
}
