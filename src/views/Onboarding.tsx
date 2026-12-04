import { useState } from 'react';
import * as db from '../db';
import PhotoPicker from './PhotoPicker';
import { notify } from '../dialogs';
import logo from '../icon.svg';

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [saving, setSaving] = useState(false);

  return (
    <div className="onboarding">
      <img src={logo} alt="" width={88} />
      <h1>agugu</h1>
      <p className="lead">El álbum de tu bebé. <strong>Tuyo para siempre</strong>: sin suscripciones, sin anuncios y sin candados. Puedes descargarlo todo cuando quieras.</p>
      <form
        className="card"
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          try {
            await db.put('baby', { id: 'baby', name: name.trim(), birthDate, photo });
            onDone();
          } catch {
            setSaving(false);
            notify('No se pudo guardar. Revisa la conexión y vuelve a intentarlo.');
          }
        }}
      >
        <label>
          Nombre del bebé
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Lucía" />
        </label>
        <label>
          Fecha de nacimiento (o fecha prevista)
          <input required type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
        </label>
        <div className="row">
          {photo && <img className="avatar" src={photo} alt="" />}
          <PhotoPicker multiple={false} label={photo ? 'Cambiar foto' : '📷 Foto de perfil (opcional)'} onAdd={([p]) => setPhoto(p)} />
        </div>
        <button className="btn" type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Empezar el álbum'}</button>
      </form>
      <p className="muted small">¿Ya tienes una copia de agugu? Créalo y luego impórtala desde Ajustes.</p>
    </div>
  );
}
