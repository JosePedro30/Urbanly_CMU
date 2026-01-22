import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Bell, Camera, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Permission {
  id: string;
  icon: React.ElementType;
  title: string;
  description: string;
  granted: boolean;
}

export default function PermissionsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [permissions, setPermissions] = useState<Permission[]>([
    {
      id: 'location',
      icon: MapPin,
      title: 'Localização',
      description: 'Para mostrar ocorrências perto de ti',
      granted: false,
    },
    {
      id: 'notifications',
      icon: Bell,
      title: 'Notificações',
      description: 'Para te avisar sobre atualizações',
      granted: false,
    },
    {
      id: 'camera',
      icon: Camera,
      title: 'Câmara',
      description: 'Para fotografar os problemas',
      granted: false,
    },
  ]);

  const handleGrantPermission = (id: string) => {
    setPermissions(prev =>
      prev.map(p =>
        p.id === id ? { ...p, granted: true } : p
      )
    );
    toast({
      title: 'Permissão concedida',
      description: 'Obrigado por permitir!',
    });
  };

  const handleContinue = () => {
    navigate('/map');
  };

  const allGranted = permissions.every(p => p.granted);

  return (
    <div className="min-h-screen bg-background flex flex-col w-full max-w-md sm:max-w-lg mx-auto px-4">
      
      <div className="flex flex-col items-center pt-10 pb-6 px-2 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mb-4">
          <span className="text-primary-foreground font-bold text-3xl">U</span>
        </div>
        <h1 className="text-2xl font-bold text-foreground">Permissões</h1>
        <p className="text-muted-foreground mt-2">
          Para uma melhor experiência, precisamos de algumas permissões
        </p>
      </div>

      
  <div className="flex-1 px-2 space-y-4 pb-8">
        {permissions.map((permission) => {
          const Icon = permission.icon;
          
          return (
            <Card 
              key={permission.id}
              className={`border transition-colors ${
                permission.granted ? 'border-success bg-success/10' : 'border-border'
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    permission.granted ? 'bg-success' : 'bg-secondary'
                  }`}>
                    {permission.granted ? (
                      <Check className="h-6 w-6 text-success-foreground" />
                    ) : (
                      <Icon className="h-6 w-6 text-secondary-foreground" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">
                      {permission.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {permission.description}
                    </p>
                  </div>
                  
                  {!permission.granted && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleGrantPermission(permission.id)}
                    >
                      Permitir
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      
      <div className="p-6">
        <Button 
          onClick={handleContinue}
          className="w-full h-12 text-base font-semibold"
          variant={allGranted ? 'default' : 'secondary'}
        >
          {allGranted ? 'Continuar' : 'Saltar por agora'}
        </Button>
        
        {!allGranted && (
          <p className="text-center text-xs text-muted-foreground mt-3">
            Podes alterar as permissões mais tarde nas definições
          </p>
        )}
      </div>
    </div>
  );
}
