import { useEffect, useState } from 'react';
import type { Data } from '../App';
import * as db from '../db';
import { download } from '../image';
import { today } from '../age';
import PhotoPicker from './PhotoPicker';

export default function Settings({ data, reload }: { data: Data; reload: () => void }) {
  const [baby, setBaby] = useState(data.baby);
  const [usage, setUsage] = useState<string>();
  const [msg, setMsg] = useState<string>();

  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => e.usage != null && setUsage(`${(e.usage / 1024 / 1024).toFixed(1)} MB`));
  }, [data]);

  async function exportBackup() {
    const b = await db.exportAll();
    download(`agugu-${data.baby.name.toLowerCase().replace(/\s+/g, '-')}-${today()}.json`, JSON.stringify(b));
    localStorage.setItem('agugu-last-backup', today());
    setMsg('Copia descargada. Guárdala en tu nube o envíala a la otra persona.');
  }

  async function importBackup(file: File, merge: boolean) {
    try {
      const parsed = JSON.parse(await file.text());
      if (!db.validateBackup(parsed)) throw new Error();
      if (!merge && !confirm('Esto reemplazará todo lo que hay ahora en este dispositivo. ¿Seguir?')) return;
      await db.importAll(parsed, merge);
      setMsg(merge ? 'Copias combinadas.' : 'Copia restaurada.');
      reload();
    } catch {
      alert('Ese archivo no es una copia válida de agugu.');
    }
  }

  const last = localStorage.getItem('agugu-last-backup');

  return (
    <section>
      <form
        className="card"
        onSubmit={async (e) => {
          e.preventDefault();
          await db.put('baby', { ...baby, name: baby.name.trim() });
          setMsg('Datos guardados.');
          reload();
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
        <p>Todo se guarda solo en este dispositivo{usage && ` (ocupa ${usage})`}. No hay cuenta, ni servidor, ni suscripción que pueda bloquear tus recuerdos.</p>
        <p className={last ? 'muted small' : 'warn small'}>{last ? `Última copia: ${last}` : 'Aún no has hecho ninguna copia. Si pierdes el móvil, perderías el álbum.'}</p>
        <button className="btn" onClick={exportBackup}>⬇️ Descargar copia completa</button>

        <h3>Restaurar o combinar</h3>
        <p className="muted small"><strong>Combinar</strong> sirve para que mamá y papá (o abuelos) junten lo que han escrito cada uno en su móvil: ambos son administradores por igual.</p>
        <div className="row wrap">
          <label className="btn secondary">
            🔀 Combinar una copia
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importBackup(f, true); }} />
          </label>
          <label className="btn secondary">
            ♻️ Restaurar (reemplazar)
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importBackup(f, false); }} />
          </label>
        </div>
        {msg && <p className="ok small">{msg}</p>}
      </div>

      <div className="card">
        <h2>Instalar en el móvil</h2>
        <p className="muted small">En iPhone: Compartir → «Añadir a pantalla de inicio». En Android: menú ⋮ → «Instalar app». Funciona sin conexión.</p>
      </div>
    </section>
  );
}
