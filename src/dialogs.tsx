/** Ventanas propias de confirmación y avisos (los nativos de los navegadores no funcionan dentro de Claude). */
import { useEffect, useState } from 'react';

type Ask = { kind: 'ask'; text: string; ok: string; danger?: boolean; resolve: (v: boolean) => void };
type Toast = { kind: 'toast'; text: string; id: number };
let push: ((a: Ask) => void) | null = null;
let toast: ((t: Toast) => void) | null = null;

export function ask(text: string, opts: { ok?: string; danger?: boolean } = {}): Promise<boolean> {
  return new Promise((resolve) => (push ? push({ kind: 'ask', text, ok: opts.ok ?? 'Aceptar', danger: opts.danger, resolve }) : resolve(true)));
}

export function notify(text: string) {
  toast?.({ kind: 'toast', text, id: Date.now() + Math.random() });
}

export function DialogHost() {
  const [q, setQ] = useState<Ask | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => {
    push = setQ;
    toast = (t) => {
      setToasts((l) => [...l, t]);
      setTimeout(() => setToasts((l) => l.filter((x) => x.id !== t.id)), 3800);
    };
    return () => { push = null; toast = null; };
  }, []);
  const close = (v: boolean) => { q?.resolve(v); setQ(null); };
  return (
    <>
      {q && (
        <div className="modal center" role="alertdialog" aria-modal="true" onClick={() => close(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <p>{q.text}</p>
            <div className="row end">
              <button className="btn secondary" onClick={() => close(false)}>Cancelar</button>
              <button className={`btn ${q.danger ? 'warn-bg' : ''}`} autoFocus onClick={() => close(true)}>{q.ok}</button>
            </div>
          </div>
        </div>
      )}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="toast">{t.text}</div>)}
      </div>
    </>
  );
}
