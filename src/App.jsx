import { useCallback, useEffect, useRef, useState } from 'react';
import { LandingPage } from './pages/LandingPage';
import { RuletaPage } from './pages/RuletaPage';

function getPath() {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export default function App() {
  const [pathname, setPathname] = useState(getPath);
  const [exiting, setExiting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const onPopState = () => setPathname(getPath());
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const navigate = useCallback((target) => {
    if (!target) return;
    if (/^https?:\/\//i.test(target)) {
      window.location.href = target;
      return;
    }
    const clean = target.replace(/\/+$/, '') || '/';
    if (clean === getPath()) return;

    if (timerRef.current) clearTimeout(timerRef.current);
    setExiting(true);
    timerRef.current = setTimeout(() => {
      window.history.pushState({}, '', clean);
      setPathname(clean);
      window.scrollTo({ top: 0, behavior: 'auto' });
      setExiting(false);
    }, 180);
  }, []);

  return (
    <div
      key={pathname}
      className={`page-enter transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${exiting ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
        }`}
    >
      {pathname === '/ruleta' ? (
        <RuletaPage onNavigate={navigate} />
      ) : (
        <LandingPage onNavigate={navigate} />
      )}
    </div>
  );
}
