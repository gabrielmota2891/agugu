import { useEffect, useState } from 'react';
import type { Data } from '../App';
import * as db from '../db';
import { download, slug } from '../image';
import { today } from '../age';
import { ask, notify } from '../dialogs';
import PhotoPicker from './PhotoPicker';

const LAST = 'agugu-last-backup';
const readLast = () => { try { return localStorage.getItem(LAST); } catch { return null; } };

export default function Settings({ data, reload }: { data: Data; reload: () => void }) {
  const [baby, setBaby] = useState(data.baby);
  const [where, setWhere] = useState<'local' | 'claude'>();
  const [usage, setUsage] = useState<string>();
  const [busy, setBusy] = useState<string | null>(null);
  const [last, setLast] = useState(readLast());

  useEffect(() => {
    db.storageName().then(setWhere);
    navigator.storage?.estimate?.().then((e) => e.usage != null && setUsage(`${(e.usage / 1024 / 1024).toFixed(1)} MB`)).catch(() => {});
  }, []);

  async function exportBackup() {
    setBusy('Preparando la copia…');
    try {
      const b = await db.exportAll();
      const ok = await download(`agugu-${slug(data.baby.name)}-${today()}.json`, JSON.stringify(b));
      if (ok) {
        try { localStorage.setItem(LAST, today()); } catch {}
        setLast(today());
        notify('Copia guardada. Ponla a salvo en tu nube o envíasela a la otra persona.');
      } else notify('No se guardó la copia.');
    } catch {
      notify('No se pudo preparar la copia.');
    } finally {
      setBusy(null);
    }
  }

  async function importBackup(file: File, merge: boolean) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text());
    } catch {}
    if (!db.validateBackup(parsed)) return notify('Ese archivo no es una copia válida de agugu.');
    if (!merge && !(await ask('Esto reemplazará todo el álbum actual por el de la copia. ¿Seguir?', { ok: 'Reemplazar', danger: true }))) return;
    setBusy('Importando…');
    try {
      await db.importAll(parsed, merge, (d, t) => setBusy(`Importando… ${d} de ${t}`));
      notify(merge ? 'Copias combinadas.' : 'Copia restaurada.');
      reload();
    } catch {
      notify('La importación se cortó. Puedes repetirla: no se duplicará nada.');
    } finally {
      setBusy(null);
    }
  }

  const fileInput = (merge: boolean) => (
    <input type="file" accept="application/json,.json" hidden disabled={!!busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importBackup(f, merge); }} />
  );

  return (
    <section>
      <form
        className="card"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await db.put('baby', { ...baby, name: baby.name.trim() });
            notify('Datos guardados.');
            reload();
          } catch {
            notify('No se pudo guardar.');
          }
        }}
      >
        <h2>Bebé</h2>
        <label>Nombre<input required value={baby.name} onChange={(e) => setBaby({ ...baby, name: e.target.value })} /></label>
        <label>Fecha de nacimiento<input required type="date" value={baby.birthDate} onChange={(e) => setBaby({ ...baby, birthDate: e.target.value })} /></label>
        <div className="row">
          {baby.photo && <img className="avatar" src={baby.photo} alt="" />}
          <PhotoPicker multiple={false} label="Cambiar foto" onAdd={([p]) => setBaby({ ...baby, photo: p })} />
        </div>
        <button className="btn" type="submit">Guardar</button>
      </form>

      <div className="card">
        <h2>Tus datos son tuyos</h2>
        {where === 'claude' ? (
          <p>El álbum se guarda en tu cuenta de Claude, así que lo verás igual en el móvil y en el ordenador. No hay suscripción que pueda bloquearlo, y puedes descargar una copia completa cuando quieras.</p>
        ) : (
          <p>Todo se guarda solo en este dispositivo{usage && ` (ocupa ${usage})`}. No hay cuenta, ni servidor, ni suscripción que pueda bloquear tus recuerdos.</p>
        )}
        <p className={last ? 'muted small' : 'warn small'}>{last ? `Última copia: ${last}` : 'Aún no has descargado ninguna copia. Es buena idea tener una guardada aparte.'}</p>
        <button className="btn" onClick={exportBackup} disabled={!!busy}>⬇️ Descargar copia completa</button>

        <h3>Restaurar o combinar</h3>
        <p className="muted small"><strong>Combinar</strong> junta en este álbum lo que hay en otra copia de agugu (por ejemplo, lo que escribió la otra persona en su móvil) sin borrar nada.</p>
        <div className="row wrap">
          <label className="btn secondary">🔀 Combinar una copia{fileInput(true)}</label>
          <label className="btn secondary">♻️ Restaurar (reemplazar){fileInput(false)}</label>
        </div>
        {busy && <p className="muted small">{busy}</p>}
      </div>

      {where === 'local' && (
        <div className="card">
          <h2>Instalar en el móvil</h2>
          <p className="muted small">En iPhone: Compartir → «Añadir a pantalla de inicio». En Android: menú ⋮ → «Instalar app». Funciona sin conexión.</p>
        </div>
      )}
    </section>
  );
}
