export interface Baby {
  id: 'baby';
  name: string;
  birthDate: string; // YYYY-MM-DD
  photo?: string; // dataURL
}

export interface Memory {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  text: string;
  photos: string[]; // dataURLs
  author?: string; // quién lo escribió (mamá, papá, abuela...)
  createdAt: number;
}

export interface Milestone {
  id: string; // id del hito predefinido o "custom-..."
  label: string;
  emoji: string;
  date?: string; // si está conseguido
  note?: string;
  photo?: string;
}

export interface Growth {
  id: string;
  date: string;
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
}

export interface Backup {
  app: 'agugu';
  version: 1;
  exportedAt: string;
  baby: Baby | null;
  memories: Memory[];
  milestones: Milestone[];
  growth: Growth[];
}
