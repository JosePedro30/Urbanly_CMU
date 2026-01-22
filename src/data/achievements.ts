import type { Badge, Occurrence } from '@/types';

export type AchievementRuleId =
  | 'first_report'
  | 'first_validated'
  | 'ten_reports'
  | 'fifty_reports'
  | 'five_lighting'
  | 'five_trash';

export type AchievementDefinition = {
  id: AchievementRuleId;
  name: string;
  description: string;
  icon: string;
};

export type AchievementStatus = {
  definition: AchievementDefinition;
  unlocked: boolean;
  unlockedAt?: Date;
  progress?: {
    current: number;
    target: number;
  };
};

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_report',
    name: 'Primeiro Reporte',
    description: 'Fez o primeiro reporte de ocorrência',
    icon: '🏁',
  },
  {
    id: 'first_validated',
    name: 'Primeira Validação',
    description: 'Validou (marcou como resolvida) uma ocorrência pela primeira vez',
    icon: '✅',
  },
  {
    id: 'ten_reports',
    name: 'Cidadão Ativo',
    description: 'Fez 10 reportes de ocorrências',
    icon: '⭐',
  },
  {
    id: 'fifty_reports',
    name: 'Super Cidadão',
    description: 'Fez 50 reportes de ocorrências',
    icon: '🦸',
  },
  {
    id: 'five_lighting',
    name: 'Olho de Águia',
    description: 'Reportou 5 problemas de iluminação',
    icon: '👁️',
  },
  {
    id: 'five_trash',
    name: 'Guardião Verde',
    description: 'Reportou 5 problemas com lixo',
    icon: '🌿',
  },
];

function hasBadge(userBadges: Badge[], id: AchievementRuleId) {
  return userBadges.some(b => b.id === id);
}
export function computeAchievements(input: {
  userBadges: Badge[];
  myOccurrences: Occurrence[];
}): AchievementStatus[] {
  const { userBadges, myOccurrences } = input;

  const countTotalReports = myOccurrences.length;
  const countLighting = myOccurrences.filter(o => o.category === 'iluminacao').length;
  const countTrash = myOccurrences.filter(o => o.category === 'lixo').length;
  const hasValidated = myOccurrences.some(o => o.status === 'resolvido');

  return ACHIEVEMENTS.map(def => {
    const existing = userBadges.find(b => b.id === def.id);
    if (existing) {
      return {
        definition: def,
        unlocked: true,
        unlockedAt: existing.unlockedAt,
      };
    }
    switch (def.id) {
      case 'first_report':
        return {
          definition: def,
          unlocked: countTotalReports >= 1,
          progress: { current: Math.min(countTotalReports, 1), target: 1 },
        };
      case 'first_validated':
        return {
          definition: def,
          unlocked: hasValidated,
          progress: { current: hasValidated ? 1 : 0, target: 1 },
        };
      case 'ten_reports':
        return {
          definition: def,
          unlocked: countTotalReports >= 10,
          progress: { current: Math.min(countTotalReports, 10), target: 10 },
        };
      case 'fifty_reports':
        return {
          definition: def,
          unlocked: countTotalReports >= 50,
          progress: { current: Math.min(countTotalReports, 50), target: 50 },
        };
      case 'five_lighting':
        return {
          definition: def,
          unlocked: countLighting >= 5,
          progress: { current: Math.min(countLighting, 5), target: 5 },
        };
      case 'five_trash':
        return {
          definition: def,
          unlocked: countTrash >= 5,
          progress: { current: Math.min(countTrash, 5), target: 5 },
        };
      default:
        return {
          definition: def,
          unlocked: hasBadge(userBadges, def.id),
        };
    }
  });
}

export function toBadge(def: AchievementDefinition, unlockedAt: Date): Badge {
  return {
    id: def.id,
    name: def.name,
    description: def.description,
    icon: def.icon,
    unlockedAt,
  };
}
