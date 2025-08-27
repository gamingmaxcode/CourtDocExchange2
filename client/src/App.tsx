import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import UploadPutusan from "@/pages/upload-putusan";
import KirimPemberitahuan from "@/pages/kirim-pemberitahuan";
import PesanMasuk from "@/pages/pesan-masuk";
import Dokumen from "@/pages/dokumen";
import PtspOnline from "@/pages/ptsp-online";
import KirimSuratASN from "@/pages/kirim-surat-asn";
import AdminPanel from "@/pages/admin-panel";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/upload-putusan" component={UploadPutusan} />
      <ProtectedRoute path="/kirim-pemberitahuan" component={KirimPemberitahuan} />
      <ProtectedRoute path="/pesan-masuk" component={PesanMasuk} />
      <ProtectedRoute path="/dokumen" component={Dokumen} />
      <ProtectedRoute path="/ptsp-online" component={PtspOnline} />
      <ProtectedRoute path="/kirim-surat-asn" component={KirimSuratASN} />
      <ProtectedRoute path="/admin" component={AdminPanel} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
