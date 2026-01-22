import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { mockOccurrences } from '@/data/mockData';
import { useToast } from '@/hooks/use-toast';

export default function DevToolsPage() {
  const { toast } = useToast();
  const { clearAllOccurrences, setOccurrences } = useOccurrencesStore();

  const handleResetToDefaults = () => {
    localStorage.removeItem('urbanly-occurrences');
    clearAllOccurrences();
    setOccurrences(mockOccurrences);

    toast({
      title: 'Ok',
      description: 'Ocorrências limpas e defaults (Vila do Conde) aplicados.',
    });
  };

  const handleClearOnly = () => {
    localStorage.removeItem('urbanly-occurrences');
    clearAllOccurrences();
    toast({
      title: 'Ok',
      description: 'Ocorrências removidas.',
    });
  };

  return (
    <AppLayout title="Dev Tools" showBack showNav={false} showLogo={false}>
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Ocorrências</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="destructive" className="w-full" onClick={handleClearOnly}>
              Limpar tudo
            </Button>
            <Button className="w-full" onClick={handleResetToDefaults}>
              Limpar tudo e repor defaults (Vila do Conde)
            </Button>
            <p className="text-xs text-muted-foreground">
              Nota: isto é uma página de apoio para desenvolvimento/demo.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
