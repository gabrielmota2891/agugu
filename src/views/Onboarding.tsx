import { useState } from 'react';
import * as db from '../db';
import PhotoPicker from './PhotoPicker';

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [photo, setPhoto] = useState<string>();

  return (
    <div className="onboarding">
      <img src="./icon.svg" alt="" width={88} />
      <h1>agugu</h1>
      <p className="lead">El álbum de tu bebé. <strong>Tuyo para siempre</strong>: sin suscripciones, sin anuncios y sin candados. Las fotos se guardan en tu móvil y puedes exportarlo todo cuando quieras.</p>
      <form
        className="card"
        onSubmit={async (e) => {
          e.preventDefault();
          await db.put('baby', { id: 'baby', name: name.trim(), birthDate, photo });
          onDone();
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
        <button className="btn" type="submit">Empezar el álbum</button>
      </form>
      <p className="muted small">¿Ya tienes una copia de agugu? Créalo y luego impórtala desde Ajustes.</p>
    </div>
  );
}
