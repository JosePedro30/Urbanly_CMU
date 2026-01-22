import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/stores/authStore';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { LogOut, ChevronRight, Award, FileText, Settings, Info, Pencil } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { computeAchievements } from '@/data/achievements';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, updateProfile, changePassword, isLoading } = useAuthStore();
  const { occurrences } = useOccurrencesStore();
  const { toast } = useToast();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState(user?.name ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveAvatar = avatarPreview ?? (avatarUrl.trim() ? avatarUrl.trim() : user?.avatar ?? '');

  const previewLetter = useMemo(() => {
    const name = (editName || user?.name || 'U').trim();
    return name.charAt(0).toUpperCase() || 'U';
  }, [editName, user?.name]);

  const openEdit = () => {
    setEditName(user?.name ?? '');
    setAvatarUrl(user?.avatar ?? '');
    setAvatarPreview(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setIsEditOpen(true);
  };

  const handleSelectAvatarFile = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Ficheiro inválido',
        description: 'Escolhe uma imagem (PNG/JPG/WebP).',
        variant: 'destructive',
      });
      return;
    }

    if (file.size > 2_000_000) {
      toast({
        title: 'Imagem demasiado grande',
        description: 'Tamanho máximo: 2MB.',
        variant: 'destructive',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      setAvatarPreview(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    const trimmedName = editName.trim();
    if (!trimmedName) {
      toast({ title: 'Nome obrigatório', description: 'Indica um nome válido.', variant: 'destructive' });
      return;
    }

    const avatar = effectiveAvatar || undefined;
    const didUpdateProfile = updateProfile({ name: trimmedName, avatar });
    if (!didUpdateProfile) {
      toast({ title: 'Não consegui atualizar o perfil', variant: 'destructive' });
      return;
    }
    const wantsPasswordChange = currentPassword.length > 0 || newPassword.length > 0 || confirmPassword.length > 0;
    if (wantsPasswordChange) {
      if (!currentPassword || !newPassword) {
        toast({
          title: 'Password incompleta',
          description: 'Preenche a password atual e a nova password.',
          variant: 'destructive',
        });
        return;
      }

      if (newPassword !== confirmPassword) {
        toast({
          title: 'Passwords não coincidem',
          description: 'Confirma a nova password corretamente.',
          variant: 'destructive',
        });
        return;
      }

      const ok = await changePassword(currentPassword, newPassword);
      if (!ok) {
        toast({
          title: 'Não foi possível mudar a password',
          description: 'Verifica a password atual (e lembra-te: mínimo 6 caracteres).',
          variant: 'destructive',
        });
        return;
      }
    }

    toast({ title: 'Perfil atualizado', description: 'As alterações foram guardadas.' });
    setIsEditOpen(false);
  };

  const userOccurrences = occurrences.filter(o => o.userId === user?.id);
  const userReportsCount = user?.reportsCount || userOccurrences.length;

  const achievements = useMemo(() => {
    return computeAchievements({ userBadges: user?.badges ?? [], myOccurrences: userOccurrences });
  }, [user?.badges, userOccurrences]);

  const handleLogout = () => {
    logout();
    toast({
      title: 'Sessão terminada',
      description: 'Até breve!',
    });
    navigate('/login');
  };

  const menuItems = [
    { icon: FileText, label: 'Os meus reportes', onClick: () => navigate('/my-reports') },
    { icon: Award, label: 'Conquistas', onClick: () => navigate('/achievements') },
    { icon: Settings, label: 'Definições', onClick: () => navigate('/settings') },
    { icon: Info, label: 'Acerca', onClick: () => navigate('/about') },
  ];

  return (
    <AppLayout showNotifications>
      <div className="p-4 space-y-6">
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center overflow-hidden">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-primary-foreground">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                )}
              </div>
              
              <div className="flex-1">
                <h1 className="text-xl font-bold text-foreground">
                  {user?.name || 'Utilizador'}
                </h1>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-primary font-semibold">Nível {user?.level || 1}</span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-muted-foreground">{user?.points || 0} pontos</span>
                </div>
              </div>

              <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" onClick={openEdit} className="shrink-0">
                    <Pencil className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Editar perfil</DialogTitle>
                    <DialogDescription>
                      Podes mudar o nome, a foto e (opcionalmente) a password.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center overflow-hidden">
                        {effectiveAvatar ? (
                          <img src={effectiveAvatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl font-bold text-primary-foreground">{previewLetter}</span>
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex gap-2">
                          <Button type="button" variant="outline" onClick={handleSelectAvatarFile}>
                            Upload
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => {
                              setAvatarPreview(null);
                              setAvatarUrl('');
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                          >
                            Remover
                          </Button>
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarFileChange}
                        />
                        <div className="space-y-1">
                          <Label htmlFor="avatarUrl">Ou URL da imagem</Label>
                          <Input
                            id="avatarUrl"
                            placeholder="https://..."
                            value={avatarUrl}
                            onChange={(e) => {
                              setAvatarUrl(e.target.value);
                              if (avatarPreview) setAvatarPreview(null);
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="name">Nome</Label>
                      <Input id="name" value={editName} onChange={(e) => setEditName(e.target.value)} />
                    </div>

                    <div className="space-y-3">
                      <div className="text-sm font-medium">Mudar password (opcional)</div>
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Password atual</Label>
                        <Input
                          id="currentPassword"
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label htmlFor="newPassword">Nova password</Label>
                          <Input
                            id="newPassword"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">Confirmar</Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">Mínimo 6 caracteres.</div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" type="button" onClick={() => setIsEditOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="button" onClick={handleSaveProfile} disabled={isLoading}>
                      Guardar
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-primary">{userReportsCount}</p>
              <p className="text-xs text-muted-foreground">Reportes</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-success">{user?.badges?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Conquistas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-info">{user?.level || 1}</p>
              <p className="text-xs text-muted-foreground">Nível</p>
            </CardContent>
          </Card>
        </div>

        
        <div className="space-y-3">
          <h2 className="font-semibold text-foreground">Conquistas</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {achievements.map((a) => (
              <Card
                key={a.definition.id}
                className={`flex-shrink-0 w-28 ${a.unlocked ? '' : 'opacity-60 grayscale'}`}
              >
                <CardContent className="p-3 text-center">
                  <span className="text-3xl">{a.definition.icon}</span>
                  <p className="text-xs text-muted-foreground mt-1 truncate">{a.definition.name}</p>
                  {a.progress ? (
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {a.progress.current}/{a.progress.target}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        
        <Card>
          <CardContent className="p-0">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className={`w-full flex items-center justify-between p-4 hover:bg-accent/50 transition-colors ${
                    index < menuItems.length - 1 ? 'border-b border-border' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium text-foreground">{item.label}</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </button>
              );
            })}
          </CardContent>
        </Card>

        
        <Button
          variant="destructive"
          onClick={handleLogout}
          className="w-full"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Terminar sessão
        </Button>
      </div>
    </AppLayout>
  );
}
