import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { OccurrenceCard } from '@/components/ui/OccurrenceCard';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { OccurrenceCategory, OccurrenceStatus } from '@/types';
import { ArrowLeft, Filter, X } from 'lucide-react';

type FilterType = 'all' | OccurrenceCategory | OccurrenceStatus;

const filterOptions: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'em_analise', label: 'Em Análise' },
  { value: 'resolvido', label: 'Resolvido' },
  { value: 'buraco', label: 'Buraco' },
  { value: 'iluminacao', label: 'Iluminação' },
  { value: 'lixo', label: 'Lixo' },
  { value: 'graffiti', label: 'Graffiti' },
];

export default function MyReportsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { occurrences } = useOccurrencesStore();

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showFilters, setShowFilters] = useState(false);

  const myOccurrences = useMemo(() => {
    if (!user) return [];
    return occurrences.filter(o => o.userId === user.id);
  }, [occurrences, user]);

  const filteredOccurrences = useMemo(() => {
    return myOccurrences.filter((occurrence) => {
      if (activeFilter === 'all') return true;
      return occurrence.category === activeFilter || occurrence.status === activeFilter;
    });
  }, [myOccurrences, activeFilter]);

  const sortedOccurrences = useMemo(() => {
    return [...filteredOccurrences].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [filteredOccurrences]);

  return (
    <AppLayout showNotifications>
      <div className="p-4 space-y-4">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">Os meus reportes</h1>
              <p className="text-sm text-muted-foreground">
                {sortedOccurrences.length} {sortedOccurrences.length === 1 ? 'reporte' : 'reportes'}
              </p>
            </div>
          </div>

          <Button
            variant={showFilters ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
        </div>

        
        {showFilters && (
          <div className="flex flex-wrap gap-2 animate-fade-in">
            {filterOptions.map((option) => (
              <Button
                key={option.value}
                variant={activeFilter === option.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(option.value)}
                className="text-xs"
              >
                {option.label}
                {activeFilter === option.value && option.value !== 'all' && (
                  <X className="h-3 w-3 ml-1" />
                )}
              </Button>
            ))}
          </div>
        )}

        
        {activeFilter !== 'all' && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Filtro ativo:</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setActiveFilter('all')}
              className="text-xs"
            >
              {filterOptions.find(f => f.value === activeFilter)?.label}
              <X className="h-3 w-3 ml-1" />
            </Button>
          </div>
        )}

        
        <div className="space-y-3">
          {sortedOccurrences.length > 0 ? (
            sortedOccurrences.map((occurrence) => (
              <OccurrenceCard key={occurrence.id} occurrence={occurrence} />
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Ainda não tens reportes</p>
              <p className="text-sm text-muted-foreground mt-1">
                Cria o teu primeiro reporte e ele aparece aqui.
              </p>
              <div className="mt-4">
                <Button onClick={() => navigate('/report')}>Criar reporte</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
