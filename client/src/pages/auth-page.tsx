import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Scale, Landmark, RefreshCw } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CaptchaComponent } from "@/components/captcha";
import { LogoSection } from "@/components/logo-section";

const loginSchema = z.object({
  username: z.string().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
  role: z.enum(["admin", "pa_tutuyan", "pemda_boltim"], {
    required_error: "Jenis pengguna wajib dipilih",
  }),
  captcha: z.string().min(1, "Kode keamanan wajib diisi"),
});

const registerSchema = loginSchema.extend({
  fullName: z.string().min(1, "Nama lengkap wajib diisi"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("login");

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      role: undefined,
      captcha: "",
    },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      fullName: "",
      role: undefined,
      captcha: "",
    },
  });

  if (user) {
    return <Redirect to="/" />;
  }

  const handleLogin = (data: LoginForm) => {
    loginMutation.mutate({
      username: data.username,
      password: data.password,
    });
  };

  const handleRegister = (data: RegisterForm) => {
    registerMutation.mutate({
      username: data.username,
      password: data.password,
      fullName: data.fullName,
      role: data.role,
    });
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Form */}
        <Card className="w-full">
          <CardHeader className="space-y-6">
            <LogoSection />
            
            <div className="text-center">
              <h1 className="text-2xl font-bold text-primary mb-2">SIMPERA</h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Sistem Informasi Monitoring Perceraian ASN<br />
                <span className="font-medium">"Koordinasi Cepat, Hak Terlindungi"</span>
              </p>
            </div>
          </CardHeader>

          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Masuk</TabsTrigger>
                <TabsTrigger value="register">Daftar</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                  <div>
                    <Label htmlFor="role">Jenis Pengguna</Label>
                    <Select 
                      value={loginForm.watch("role")} 
                      onValueChange={(value) => loginForm.setValue("role", value as any)}
                    >
                      <SelectTrigger data-testid="select-role">
                        <SelectValue placeholder="Pilih Jenis Pengguna" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="pa_tutuyan">Petugas PA Tutuyan</SelectItem>
                        <SelectItem value="pemda_boltim">Petugas Pemda Boltim</SelectItem>
                      </SelectContent>
                    </Select>
                    {loginForm.formState.errors.role && (
                      <p className="text-sm text-destructive mt-1">
                        {loginForm.formState.errors.role.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      data-testid="input-username"
                      {...loginForm.register("username")}
                      placeholder="Masukkan username"
                    />
                    {loginForm.formState.errors.username && (
                      <p className="text-sm text-destructive mt-1">
                        {loginForm.formState.errors.username.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      data-testid="input-password"
                      type="password"
                      {...loginForm.register("password")}
                      placeholder="Masukkan password"
                    />
                    {loginForm.formState.errors.password && (
                      <p className="text-sm text-destructive mt-1">
                        {loginForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  <CaptchaComponent
                    value={loginForm.watch("captcha")}
                    onChange={(value) => loginForm.setValue("captcha", value)}
                    error={loginForm.formState.errors.captcha?.message}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    data-testid="button-login"
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? "Memproses..." : "Masuk"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                  <div>
                    <Label htmlFor="fullName">Nama Lengkap</Label>
                    <Input
                      id="fullName"
                      data-testid="input-fullname"
                      {...registerForm.register("fullName")}
                      placeholder="Masukkan nama lengkap"
                    />
                    {registerForm.formState.errors.fullName && (
                      <p className="text-sm text-destructive mt-1">
                        {registerForm.formState.errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="registerRole">Jenis Pengguna</Label>
                    <Select 
                      value={registerForm.watch("role")} 
                      onValueChange={(value) => registerForm.setValue("role", value as any)}
                    >
                      <SelectTrigger data-testid="select-register-role">
                        <SelectValue placeholder="Pilih Jenis Pengguna" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="pa_tutuyan">Petugas PA Tutuyan</SelectItem>
                        <SelectItem value="pemda_boltim">Petugas Pemda Boltim</SelectItem>
                      </SelectContent>
                    </Select>
                    {registerForm.formState.errors.role && (
                      <p className="text-sm text-destructive mt-1">
                        {registerForm.formState.errors.role.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="registerUsername">Username</Label>
                    <Input
                      id="registerUsername"
                      data-testid="input-register-username"
                      {...registerForm.register("username")}
                      placeholder="Masukkan username"
                    />
                    {registerForm.formState.errors.username && (
                      <p className="text-sm text-destructive mt-1">
                        {registerForm.formState.errors.username.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="registerPassword">Password</Label>
                    <Input
                      id="registerPassword"
                      data-testid="input-register-password"
                      type="password"
                      {...registerForm.register("password")}
                      placeholder="Masukkan password"
                    />
                    {registerForm.formState.errors.password && (
                      <p className="text-sm text-destructive mt-1">
                        {registerForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  <CaptchaComponent
                    value={registerForm.watch("captcha")}
                    onChange={(value) => registerForm.setValue("captcha", value)}
                    error={registerForm.formState.errors.captcha?.message}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    data-testid="button-register"
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? "Memproses..." : "Daftar"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Right Column - Hero */}
        <div className="hidden lg:flex flex-col justify-center items-center text-white p-8">
          <div className="text-center space-y-6">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto">
              <Scale className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-bold">Sistem Terpadu</h2>
            <p className="text-lg text-white/90 leading-relaxed">
              Platform digital yang menghubungkan Pengadilan Agama Tutuyan dengan 
              Pemerintah Daerah Bolang Mongondow Timur untuk koordinasi yang lebih efektif.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Scale className="w-6 h-6" />
                </div>
                <p className="text-sm">PA Tutuyan</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Landmark className="w-6 h-6" />
                </div>
                <p className="text-sm">Pemda Boltim</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
