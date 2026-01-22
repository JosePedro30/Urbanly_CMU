export type OccurrenceCategory = 
  | 'buraco'
  | 'iluminacao'
  | 'lixo'
  | 'graffiti'
  | 'sinalizacao'
  | 'arvore'
  | 'outro';

export type OccurrenceStatus = 'pendente' | 'em_analise' | 'resolvido';

export type OccurrenceLocation = 'rua' | 'jardim' | 'parque' | 'praca' | 'outro';

export interface Occurrence {
  id: string;
  title: string;
  description: string;
  category: OccurrenceCategory;
  status: OccurrenceStatus;
  location: OccurrenceLocation;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  images: string[];
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  points: number;
  level: number;
  reportsCount: number;
  badges: Badge[];
  createdAt: Date;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const categoryLabels: Record<OccurrenceCategory, string> = {
  buraco: 'Buraco',
  iluminacao: 'Iluminação',
  lixo: 'Lixo',
  graffiti: 'Graffiti',
  sinalizacao: 'Sinalização',
  arvore: 'Árvore',
  outro: 'Outro',
};

export const categoryColors: Record<OccurrenceCategory, string> = {
  buraco: 'bg-destructive',
  iluminacao: 'bg-warning',
  lixo: 'bg-success',
  graffiti: 'bg-info',
  sinalizacao: 'bg-primary',
  arvore: 'bg-success',
  outro: 'bg-muted',
};

export const statusLabels: Record<OccurrenceStatus, string> = {
  pendente: 'Pendente',
  em_analise: 'Em Análise',
  resolvido: 'Resolvido',
};

export const statusColors: Record<OccurrenceStatus, string> = {
  pendente: 'bg-warning text-warning-foreground',
  em_analise: 'bg-info text-info-foreground',
  resolvido: 'bg-success text-success-foreground',
};

export const locationLabels: Record<OccurrenceLocation, string> = {
  rua: 'Na Rua',
  jardim: 'Jardim',
  parque: 'Parque',
  praca: 'Praça',
  outro: 'Outro',
};
