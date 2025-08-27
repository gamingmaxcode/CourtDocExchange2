import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scale, Landmark, RefreshCw, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CaptchaComponent } from "@/components/captcha";
import { LogoSection } from "@/components/logo-section";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  username: z.string().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
  role: z.enum(["admin", "pa_tutuyan", "pemda_boltim"], {
    required_error: "Jenis pengguna wajib dipilih",
  }),
  captcha: z.string().min(1, "Kode keamanan wajib diisi"),
});

const forgotPasswordSchema = z.object({
  username: z.string().min(1, "Username wajib diisi"),
  role: z.enum(["admin", "pa_tutuyan", "pemda_boltim"], {
    required_error: "Jenis pengguna wajib dipilih",
  }),
});

type LoginForm = z.infer<typeof loginSchema>;
type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function AuthPage() {
  const { user, loginMutation } = useAuth();
  const [currentView, setCurrentView] = useState<"login" | "forgot-password">("login");
  const [captchaKey, setCaptchaKey] = useState(0);
  const { toast } = useToast();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      role: undefined,
      captcha: "",
    },
  });

  const forgotPasswordForm = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      username: "",
      role: undefined,
    },
  });

  if (user) {
    return <Redirect to="/" />;
  }

  const handleLogin = (data: LoginForm) => {
    loginMutation.mutate({
      username: data.username,
      password: data.password,
      captcha: data.captcha,
      captchaKey: captchaKey,
    });
  };

  const handleForgotPassword = (data: ForgotPasswordForm) => {
    // Simulate forgot password functionality
    toast({
      title: "Reset Password",
      description: `Instruksi reset password telah dikirim ke administrator untuk akun ${data.username} (${data.role}).`,
    });
    setCurrentView("login");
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
            {currentView === "login" && (
              <div className="space-y-4">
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
                    captchaKey={captchaKey}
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

                <div className="text-center pt-4">
                  <button
                    type="button"
                    onClick={() => setCurrentView("forgot-password")}
                    className="text-sm text-primary hover:underline"
                    data-testid="link-forgot-password"
                  >
                    Lupa Password?
                  </button>
                </div>

                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <h3 className="font-medium text-sm mb-3 text-center">Akun Demo untuk Testing:</h3>
                  <div className="space-y-2 text-xs">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="font-medium">Admin:</div>
                      <div>admin</div>
                      <div>admin123</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="font-medium">PA Tutuyan:</div>
                      <div>patutuyan</div>
                      <div>pa123</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="font-medium">Pemda:</div>
                      <div>pemda</div>
                      <div>pemda123</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentView === "forgot-password" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentView("login")}
                    data-testid="button-back-to-login"
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Kembali
                  </Button>
                  <h3 className="text-lg font-semibold">Lupa Password</h3>
                </div>
                
                <form onSubmit={forgotPasswordForm.handleSubmit(handleForgotPassword)} className="space-y-4">
                  <div>
                    <Label htmlFor="forgotRole">Jenis Pengguna</Label>
                    <Select 
                      value={forgotPasswordForm.watch("role")} 
                      onValueChange={(value) => forgotPasswordForm.setValue("role", value as any)}
                    >
                      <SelectTrigger data-testid="select-forgot-role">
                        <SelectValue placeholder="Pilih Jenis Pengguna" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="pa_tutuyan">Petugas PA Tutuyan</SelectItem>
                        <SelectItem value="pemda_boltim">Petugas Pemda Boltim</SelectItem>
                      </SelectContent>
                    </Select>
                    {forgotPasswordForm.formState.errors.role && (
                      <p className="text-sm text-destructive mt-1">
                        {forgotPasswordForm.formState.errors.role.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="forgotUsername">Username</Label>
                    <Input
                      id="forgotUsername"
                      data-testid="input-forgot-username"
                      {...forgotPasswordForm.register("username")}
                      placeholder="Masukkan username Anda"
                    />
                    {forgotPasswordForm.formState.errors.username && (
                      <p className="text-sm text-destructive mt-1">
                        {forgotPasswordForm.formState.errors.username.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    data-testid="button-forgot-password"
                  >
                    Kirim Permintaan Reset
                  </Button>
                </form>

                <div className="p-4 bg-blue-50 rounded-lg text-sm">
                  <p className="text-blue-800">
                    Permintaan reset password akan dikirim ke administrator sistem. 
                    Silakan hubungi administrator untuk mendapatkan password baru.
                  </p>
                </div>
              </div>
            )}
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
              SIMPERA (Sistem Informasi Pertukaran Dokumen Pengadilan Agama) - Platform digital 
              untuk pertukaran dokumen resmi antara PA Tutuyan dan Pemda Boltim dalam penanganan 
              perkara yang melibatkan ASN.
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
