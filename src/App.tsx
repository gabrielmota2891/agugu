import { useCallback, useEffect, useState } from 'react';
import * as db from './db';
import type { Baby, Growth, Memory, Milestone } from './types';
import { ageLabel, today } from './age';
import Onboarding from './views/Onboarding';
import Album from './views/Album';
import Milestones from './views/Milestones';
import GrowthView from './views/GrowthView';
import Book from './views/Book';
import Settings from './views/Settings';

export interface Data {
  baby: Baby;
  memories: Memory[];
  milestones: Milestone[];
  growth: Growth[];
}

const TABS = [
  { id: 'album', label: 'Álbum', icon: '📖' },
  { id: 'hitos', label: 'Hitos', icon: '⭐' },
  { id: 'crecimiento', label: 'Crece', icon: '📏' },
  { id: 'libro', label: 'Libro', icon: '🖨️' },
  { id: 'ajustes', label: 'Ajustes', icon: '⚙️' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function App() {
  const [data, setData] = useState<Data | null | undefined>(undefined);
  const [tab, setTab] = useState<Tab>('album');

  const reload = useCallback(async () => {
    const baby = await db.getBaby();
    if (!baby) return setData(null);
    setData({
      baby,
      memories: await db.getAll<Memory>('memories'),
      milestones: await db.getAll<Milestone>('milestones'),
      growth: await db.getAll<Growth>('growth'),
    });
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  if (data === undefined) return <div className="loading">Cargando…</div>;
  if (data === null) return <Onboarding onDone={reload} />;

  return (
    <div className="app">
      <header className="top no-print">
        {data.baby.photo ? <img className="avatar" src={data.baby.photo} alt="" /> : <div className="avatar placeholder">👶</div>}
        <div>
          <h1>{data.baby.name}</h1>
          <p className="muted">{ageLabel(data.baby.birthDate, today())}</p>
        </div>
      </header>
      <main>
        {tab === 'album' && <Album data={data} reload={reload} />}
        {tab === 'hitos' && <Milestones data={data} reload={reload} />}
        {tab === 'crecimiento' && <GrowthView data={data} reload={reload} />}
        {tab === 'libro' && <Book data={data} />}
        {tab === 'ajustes' && <Settings data={data} reload={reload} />}
      </main>
      <nav className="tabs no-print">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            <span aria-hidden>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
