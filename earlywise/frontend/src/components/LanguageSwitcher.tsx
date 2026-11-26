import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { applyLanguage, currentLanguage, isOnline, LANGUAGES, restoreLanguage } from '@/lib/googleTranslate';
import { Select } from '@/components/ui';
import { useMode } from '@/lib/mode';
import { useSession } from '@/lib/session';

const CONSENT_KEY = 'ew.translate.consent';

/** Top-bar language menu. Uses Google Translate for the whole site, online only. */
export function LanguageSwitcher() {
  const [lang, setLang] = useState(currentLanguage());
  const [online, setOnline] = useState(isOnline());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const mode = useMode(); const session = useSession(); const path = useLocation().pathname;
  const inStaffWorkspace = mode === 'real' && Boolean(session) && !path.startsWith('/p/') && !path.startsWith('/my-care') && !path.startsWith('/verify');

  useEffect(() => {
    void restoreLanguage();
    const on = () => setOnline(true); const off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  const choose = async (code: string) => {
    setError(null);
    if (code !== 'en' && inStaffWorkspace && sessionStorage.getItem(CONSENT_KEY) !== '1') {
      const ok = window.confirm('Translation uses Google Translate. While it is on, the text shown on screen, which can include patient information, is sent to Google. Patient names are excluded, but notes and other text are not.\n\nContinue?');
      if (!ok) return;
      sessionStorage.setItem(CONSENT_KEY, '1');
    }
    setBusy(true);
    try { await applyLanguage(code); setLang(code); } catch (e) { setError(e instanceof Error ? e.message : 'Could not change language.'); setLang(currentLanguage()); } finally { setBusy(false); }
  };

  return (
    <div translate="no" className="notranslate relative">
      <div title={online ? 'Translate the whole site with Google Translate (machine translation, online only)' : 'Translation needs an internet connection'}><Select value={lang} disabled={!online || busy} onChange={(code) => void choose(code)} label="Site language" icon={<Globe className="h-3.5 w-3.5" aria-hidden />} className="w-[8.5rem]" options={LANGUAGES.map((l) => ({ value: l.code, label: l.code === 'en' ? l.native : l.native, hint: l.code === 'en' ? undefined : l.label }))} /></div>
      {(error || !online) && <p role="status" className="absolute end-0 top-full z-50 mt-2 w-64 rounded-2xl border border-line bg-white p-3 text-xs leading-5 shadow-soft">{error ?? 'You are offline. Translation needs an internet connection, so the site stays in English.'}</p>}
    </div>
  );
}
