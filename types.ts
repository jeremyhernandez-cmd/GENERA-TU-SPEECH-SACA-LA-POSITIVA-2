
export interface Category {
  name: string;
  emoji: string;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  emoji: string;
  category: string;
  locked: boolean;
  fav: boolean;
  deletedAt?: number;
}

export interface Theme {
  id: string;
  primary: string;
  bg: string;
  cardBg: string;
}

export type ViewType = 'TODOS' | 'PAPELERA' | string;

export interface AppState {
  categories: Category[];
  notes: Note[];
  trash: Note[];
  theme: string;
}
