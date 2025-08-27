import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Users, Settings, History, Trash2, Eye, Save } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";

interface CreateUserData {
  username: string;
  email: string;
  password: string;
  role: "admin" | "pa_tutuyan" | "pemda_boltim";
  fullName: string;
  unit: string;
}

interface SystemSettings {
  caseClassifications: string[];
  archiveRetentionYears: number;
  systemName: string;
}

interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

export default function AdminPanel() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);

  // Queries
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: systemSettings, isLoading: settingsLoading } = useQuery<SystemSettings>({
    queryKey: ["/api/admin/settings"],
  });

  const { data: auditLogs = [], isLoading: logsLoading } = useQuery<AuditLog[]>({
    queryKey: ["/api/admin/audit-logs"],
  });

  // Mutations
  const createUserMutation = useMutation({
    mutationFn: async (userData: CreateUserData) => {
      const res = await apiRequest("POST", "/api/admin/users", userData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setIsCreateUserOpen(false);
      toast({ title: "Berhasil", description: "User berhasil dibuat" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, userData }: { id: string; userData: Partial<CreateUserData> }) => {
      const res = await apiRequest("PUT", `/api/admin/users/${id}`, userData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setIsEditUserOpen(false);
      setEditingUser(null);
      toast({ title: "Berhasil", description: "User berhasil diupdate" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Berhasil", description: "User berhasil dihapus" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (settings: SystemSettings) => {
      const res = await apiRequest("PUT", "/api/admin/settings", settings);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      toast({ title: "Berhasil", description: "Pengaturan berhasil disimpan" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleCreateUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const userData: CreateUserData = {
      username: formData.get("username") as string,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      role: formData.get("role") as "admin" | "pa_tutuyan" | "pemda_boltim",
      fullName: formData.get("fullName") as string,
      unit: formData.get("unit") as string,
    };
    createUserMutation.mutate(userData);
  };

  const handleEditUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;
    
    const formData = new FormData(e.currentTarget);
    const userData: Partial<CreateUserData> = {
      username: formData.get("username") as string,
      email: formData.get("email") as string,
      role: formData.get("role") as "admin" | "pa_tutuyan" | "pemda_boltim",
      fullName: formData.get("fullName") as string,
      unit: formData.get("unit") as string,
    };
    
    const password = formData.get("password") as string;
    if (password) {
      userData.password = password;
    }

    updateUserMutation.mutate({ id: editingUser.id, userData });
  };

  const handleUpdateSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const classificationsText = formData.get("caseClassifications") as string;
    const settings: SystemSettings = {
      caseClassifications: classificationsText.split('\n').filter(line => line.trim()),
      archiveRetentionYears: parseInt(formData.get("archiveRetentionYears") as string),
      systemName: formData.get("systemName") as string,
    };
    updateSettingsMutation.mutate(settings);
  };

  const getRoleBadge = (role: string) => {
    const roleColors = {
      admin: "bg-red-100 text-red-800",
      pa_tutuyan: "bg-blue-100 text-blue-800",
      pemda_boltim: "bg-green-100 text-green-800",
    };
    const roleNames = {
      admin: "Administrator",
      pa_tutuyan: "PA Tutuyan",
      pemda_boltim: "Pemda Boltim",
    };
    return (
      <Badge className={roleColors[role as keyof typeof roleColors]}>
        {roleNames[role as keyof typeof roleNames]}
      </Badge>
    );
  };

  if (user?.role !== "admin") {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-muted-foreground mb-4">Akses Ditolak</h2>
          <p className="text-muted-foreground">Hanya administrator yang dapat mengakses panel ini.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6" data-testid="admin-panel">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Panel Administrator</h1>
        <p className="text-muted-foreground">Kelola pengguna dan pengaturan sistem SIMPERA</p>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Manajemen User
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Pengaturan Sistem
          </TabsTrigger>
          <TabsTrigger value="audit" className="flex items-center gap-2">
            <History className="w-4 h-4" />
            Audit Log
          </TabsTrigger>
        </TabsList>

        {/* User Management Tab */}
        <TabsContent value="users" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Manajemen Pengguna</h2>
            <Dialog open={isCreateUserOpen} onOpenChange={setIsCreateUserOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-user">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah User
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Buat User Baru</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" name="username" required data-testid="input-username" />
                  </div>
                  <div>
                    <Label htmlFor="fullName">Nama Lengkap</Label>
                    <Input id="fullName" name="fullName" required data-testid="input-fullName" />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" required data-testid="input-email" />
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" name="password" type="password" required data-testid="input-password" />
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <Select name="role" required>
                      <SelectTrigger data-testid="select-role">
                        <SelectValue placeholder="Pilih role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="pa_tutuyan">PA Tutuyan</SelectItem>
                        <SelectItem value="pemda_boltim">Pemda Boltim</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="unit">Unit Kerja</Label>
                    <Input id="unit" name="unit" required data-testid="input-unit" />
                  </div>
                  <Button type="submit" disabled={createUserMutation.isPending} data-testid="button-submit-user">
                    {createUserMutation.isPending ? "Membuat..." : "Buat User"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Daftar Pengguna</CardTitle>
              <CardDescription>Kelola semua pengguna sistem</CardDescription>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="flex justify-center py-8">
                  <div className="text-muted-foreground">Memuat data pengguna...</div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Username</TableHead>
                      <TableHead>Nama Lengkap</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Unit Kerja</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                        <TableCell className="font-medium">{user.username}</TableCell>
                        <TableCell>{user.fullName || "-"}</TableCell>
                        <TableCell>{user.email || "-"}</TableCell>
                        <TableCell>{getRoleBadge(user.role)}</TableCell>
                        <TableCell>{user.unit || "-"}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingUser(user);
                                setIsEditUserOpen(true);
                              }}
                              data-testid={`button-edit-user-${user.id}`}
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            {user.id !== "admin-demo" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  if (confirm("Apakah Anda yakin ingin menghapus user ini?")) {
                                    deleteUserMutation.mutate(user.id);
                                  }
                                }}
                                data-testid={`button-delete-user-${user.id}`}
                              >
                                <Trash2 className="w-3 h-3 text-red-600" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Edit User Dialog */}
          <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit User</DialogTitle>
              </DialogHeader>
              {editingUser && (
                <form onSubmit={handleEditUser} className="space-y-4">
                  <div>
                    <Label htmlFor="edit-username">Username</Label>
                    <Input 
                      id="edit-username" 
                      name="username" 
                      defaultValue={editingUser.username}
                      required 
                      data-testid="input-edit-username" 
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-fullName">Nama Lengkap</Label>
                    <Input 
                      id="edit-fullName" 
                      name="fullName" 
                      defaultValue={editingUser.fullName || ""}
                      required 
                      data-testid="input-edit-fullName" 
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-email">Email</Label>
                    <Input 
                      id="edit-email" 
                      name="email" 
                      type="email"
                      defaultValue={editingUser.email || ""}
                      required 
                      data-testid="input-edit-email" 
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-password">Password Baru (kosongkan jika tidak diubah)</Label>
                    <Input 
                      id="edit-password" 
                      name="password" 
                      type="password" 
                      data-testid="input-edit-password" 
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-role">Role</Label>
                    <Select name="role" defaultValue={editingUser.role}>
                      <SelectTrigger data-testid="select-edit-role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="pa_tutuyan">PA Tutuyan</SelectItem>
                        <SelectItem value="pemda_boltim">Pemda Boltim</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="edit-unit">Unit Kerja</Label>
                    <Input 
                      id="edit-unit" 
                      name="unit" 
                      defaultValue={editingUser.unit || ""}
                      required 
                      data-testid="input-edit-unit" 
                    />
                  </div>
                  <Button type="submit" disabled={updateUserMutation.isPending} data-testid="button-submit-edit-user">
                    {updateUserMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
                  </Button>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* System Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <h2 className="text-2xl font-semibold">Pengaturan Sistem</h2>
          
          <Card>
            <CardHeader>
              <CardTitle>Konfigurasi Sistem</CardTitle>
              <CardDescription>Atur pengaturan umum sistem SIMPERA</CardDescription>
            </CardHeader>
            <CardContent>
              {settingsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="text-muted-foreground">Memuat pengaturan...</div>
                </div>
              ) : (
                <form onSubmit={handleUpdateSettings} className="space-y-6">
                  <div>
                    <Label htmlFor="systemName">Nama Sistem</Label>
                    <Input 
                      id="systemName" 
                      name="systemName" 
                      defaultValue={systemSettings?.systemName || "SIMPERA"}
                      data-testid="input-system-name" 
                    />
                  </div>

                  <div>
                    <Label htmlFor="caseClassifications">Klasifikasi Perkara</Label>
                    <Textarea
                      id="caseClassifications"
                      name="caseClassifications"
                      placeholder="Masukkan satu klasifikasi per baris..."
                      defaultValue={systemSettings?.caseClassifications?.join('\n') || "Cerai Talak\nCerai Gugat\nHarta Bersama\nWaris\nWakaf"}
                      rows={8}
                      data-testid="textarea-case-classifications"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      Masukkan satu klasifikasi perkara per baris
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="archiveRetentionYears">Kebijakan Retensi Arsip (Tahun)</Label>
                    <Input
                      id="archiveRetentionYears"
                      name="archiveRetentionYears"
                      type="number"
                      min="1"
                      max="50"
                      defaultValue={systemSettings?.archiveRetentionYears || 10}
                      data-testid="input-archive-retention"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      Dokumen akan diarsipkan setelah periode ini berakhir
                    </p>
                  </div>

                  <Button type="submit" disabled={updateSettingsMutation.isPending} data-testid="button-save-settings">
                    <Save className="w-4 h-4 mr-2" />
                    {updateSettingsMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Log Tab */}
        <TabsContent value="audit" className="space-y-6">
          <h2 className="text-2xl font-semibold">Log Audit Sistem</h2>
          
          <Card>
            <CardHeader>
              <CardTitle>Aktivitas Sistem</CardTitle>
              <CardDescription>Pantau semua aktivitas pengguna dan sistem</CardDescription>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="text-muted-foreground">Memuat log audit...</div>
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Belum ada log audit tersedia</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Waktu</TableHead>
                      <TableHead>Pengguna</TableHead>
                      <TableHead>Aksi</TableHead>
                      <TableHead>Detail</TableHead>
                      <TableHead>IP Address</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-xs">
                          {new Date(log.timestamp).toLocaleString("id-ID")}
                        </TableCell>
                        <TableCell>{log.userName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{log.action}</Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{log.details}</TableCell>
                        <TableCell className="font-mono text-xs">{log.ipAddress || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}