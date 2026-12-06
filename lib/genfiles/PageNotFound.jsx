import { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import BotanicalCorner, { BotanicalSprig } from '@/components/botanical/Botanical';

export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.substring(1);

  const { data: authData, isFetched } = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        return { user, isAuthenticated: true };
      } catch (error) {
        return { user: null, isAuthenticated: false };
      }
    },
  });

  // A missing page should answer with a real 404 for crawlers.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden app-canvas px-6 py-16">
      <BotanicalCorner className="absolute -bottom-20 -left-24 h-80 w-80 opacity-45" />
      <BotanicalCorner side="right" className="absolute -right-24 -top-24 h-72 w-72 opacity-25" />

      <div className="relative w-full max-w-md text-center">
        <BotanicalSprig className="mx-auto h-8 w-24 text-olive/60" />

        <p className="eyebrow mt-7">Page not found</p>
        <h1 className="mt-3 font-display text-[2.4rem] leading-[1.05] text-charcoal">
          This page has drifted away.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-snoozely-muted">
          We could not find{' '}
          <span className="text-charcoal">{pageName ? `“${pageName}”` : 'this page'}</span> in Nora.
        </p>

        <Link
          to="/"
          className="btn-liquid mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          Back to Nora
        </Link>

        {isFetched && authData.isAuthenticated && authData.user?.role === 'admin' && (
          <div className="mt-10 rounded-2xl border border-snoozely-border bg-ivory/80 p-4 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-olive">
              Admin note
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-snoozely-muted">
              This page may not exist yet. Ask in the chat to have it built.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
