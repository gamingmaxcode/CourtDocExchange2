import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { 
  Scale, 
  Landmark, 
  Bell, 
  User, 
  ChevronDown, 
  Gavel, 
  Send, 
  Clock, 
  Users,
  Upload,
  NotebookPen,
  Inbox,
  FileText,
  Video,
  LogOut,
  Eye,
  Download,
  Shield
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Document, Notification } from "@shared/schema";
import { FloatingChat } from "@/components/floating-chat";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, Edit3 } from "lucide-react";

export default function Dashboard() {
  const { user, logoutMutation } = useAuth();
  const [location, navigate] = useLocation();
  const [openDialogId, setOpenDialogId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const unreadNotifications = notifications.filter(n => !n.isRead);

  const markDocumentAsReadMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const res = await apiRequest("POST", `/api/documents/${documentId}/mark-read`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
    },
  });

  const updateDocumentStatusMutation = useMutation({
    mutationFn: async ({ documentId, status }: { documentId: string; status: string }) => {
      const res = await apiRequest("PUT", `/api/documents/${documentId}/status`, { status });
      return res.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Status berhasil diperbarui",
        description: `Dokumen telah diperbarui ke status: ${getStatusText(variables.status)}`,
      });
    },
    onError: () => {
      toast({
        title: "Gagal memperbarui status",
        description: "Terjadi kesalahan saat memperbarui status dokumen",
        variant: "destructive",
      });
    },
  });

  const handleDialogOpen = (documentId: string, document: Document) => {
    setOpenDialogId(documentId);
    // Mark document as read if user is pemda_boltim and document is sent
    if (user?.role === "pemda_boltim" && document.status === "sent") {
      markDocumentAsReadMutation.mutate(documentId);
    }
  };

  const stats = {
    totalCases: documents.length,
    sentDecisions: documents.filter(d => d.status === "sent").length,
    pendingResponse: documents.filter(d => d.status === "pending").length,
    involvedASN: documents.reduce((acc, doc) => acc + doc.involvedASN.length, 0),
  };

  const getRoleDisplay = (role: string) => {
    switch (role) {
      case "admin":
        return "Administrator";
      case "pa_tutuyan":
        return "Petugas PA Tutuyan";
      case "pemda_boltim":
        return "Petugas Pemda Boltim";
      default:
        return role;
    }
  };

  const getStatusColor = (status: string | null) => {
    if (!status) return "bg-gray-100 text-gray-800";
    switch (status) {
      case "sent":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-orange-100 text-orange-800";
      case "received":
        return "bg-blue-100 text-blue-800";
      case "processed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string | null) => {
    if (!status) return "Unknown";
    switch (status) {
      case "sent":
        return "Terkirim";
      case "pending":
        return "Menunggu";
      case "received":
        return "Diterima";
      case "processed":
        return "Selesai";
      default:
        return status;
    }
  };

  const handleStatusUpdate = (documentId: string, newStatus: string) => {
    updateDocumentStatusMutation.mutate({ documentId, status: newStatus });
  };

  const handleMarkAsCompleted = (documentId: string) => {
    updateDocumentStatusMutation.mutate({ documentId, status: "processed" });
  };

  const getClassificationText = (classification: string) => {
    switch (classification) {
      case "cerai_talak":
        return "Cerai Talak";
      case "cerai_gugat":
        return "Cerai Gugat";
      case "dispensasi_kawin":
        return "Dispensasi Kawin";
      case "itsbat_nikah":
        return "Itsbat Nikah";
      default:
        return classification;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                  <Scale className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-primary">SIMPERA</h1>
                  <p className="text-xs text-muted-foreground">
                    {getRoleDisplay(user?.role || "")}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <Button variant="ghost" size="sm" className="relative" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadNotifications.length}
                  </span>
                )}
              </Button>
              
              {/* User Menu */}
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <User className="text-primary w-4 h-4" />
                </div>
                <span data-testid="text-username">{user?.fullName}</span>
                <Button variant="ghost" size="sm">
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-card border-r border-border h-screen sticky top-0">
          <nav className="p-4">
            <ul className="space-y-2">
              <li>
                <Button
                  variant={location === "/" ? "default" : "ghost"}
                  className="w-full justify-start"
                  data-testid="nav-dashboard"
                  onClick={() => navigate("/")}
                >
                  <Gavel className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
              </li>
              {user?.role === "pa_tutuyan" && (
                <>
                  <li>
                    <Button
                      variant={location === "/upload-putusan" ? "default" : "ghost"}
                      className="w-full justify-start"
                      data-testid="nav-upload-putusan"
                      onClick={() => navigate("/upload-putusan")}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Putusan
                    </Button>
                  </li>
                  <li>
                    <Button
                      variant={location === "/kirim-pemberitahuan" ? "default" : "ghost"}
                      className="w-full justify-start"
                      data-testid="nav-kirim-pemberitahuan"
                      onClick={() => navigate("/kirim-pemberitahuan")}
                    >
                      <NotebookPen className="w-4 h-4 mr-2" />
                      Kirim Pemberitahuan
                    </Button>
                  </li>
                </>
              )}
              {user?.role === "pemda_boltim" && (
                <li>
                  <Button
                    variant={location === "/kirim-surat-asn" ? "default" : "ghost"}
                    className="w-full justify-start"
                    data-testid="nav-kirim-surat-asn"
                    onClick={() => navigate("/kirim-surat-asn")}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Layanan ASN
                  </Button>
                </li>
              )}
              <li>
                <Button
                  variant={location === "/pesan-masuk" ? "default" : "ghost"}
                  className="w-full justify-start relative"
                  data-testid="nav-pesan-masuk"
                  onClick={() => navigate("/pesan-masuk")}
                >
                  <Inbox className="w-4 h-4 mr-2" />
                  Pesan Masuk
                  {unreadNotifications.length > 0 && (
                    <Badge variant="destructive" className="ml-auto">
                      {unreadNotifications.length}
                    </Badge>
                  )}
                </Button>
              </li>
              <li>
                <Button
                  variant={location === "/dokumen" ? "default" : "ghost"}
                  className="w-full justify-start"
                  data-testid="nav-dokumen"
                  onClick={() => navigate("/dokumen")}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Dokumen
                </Button>
              </li>
              <li>
                <Button
                  variant={location === "/ptsp-online" ? "default" : "ghost"}
                  className="w-full justify-start"
                  data-testid="nav-ptsp-online"
                  onClick={() => navigate("/ptsp-online")}
                >
                  <Video className="w-4 h-4 mr-2" />
                  PTSP Online
                </Button>
              </li>
              {/* Admin Panel - Only for admin users */}
              {user?.role === "admin" && (
                <li>
                  <Button
                    variant={location === "/admin" ? "default" : "ghost"}
                    className="w-full justify-start"
                    data-testid="nav-admin-panel"
                    onClick={() => navigate("/admin")}
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Admin Panel
                  </Button>
                </li>
              )}
              <li className="pt-4">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-600 hover:text-red-600 hover:bg-red-50"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </li>
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Dashboard Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Perkara</p>
                    <p className="text-2xl font-bold" data-testid="stat-total-cases">
                      {stats.totalCases}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                    <Gavel className="text-primary w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Putusan Terkirim</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="stat-sent-decisions">
                      {stats.sentDecisions}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <Send className="text-green-600 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Menunggu Respon</p>
                    <p className="text-2xl font-bold text-orange-600" data-testid="stat-pending-response">
                      {stats.pendingResponse}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Clock className="text-orange-600 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">ASN Yang Berperkara</p>
                    <p className="text-2xl font-bold text-blue-600" data-testid="stat-involved-asn">
                      {stats.involvedASN}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="text-blue-600 w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Dokumen Terbaru
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-2 font-medium text-sm">No. Perkara</th>
                      <th className="text-left py-3 px-2 font-medium text-sm">Jenis</th>
                      <th className="text-left py-3 px-2 font-medium text-sm">Tanggal</th>
                      <th className="text-left py-3 px-2 font-medium text-sm">Status</th>
                      <th className="text-left py-3 px-2 font-medium text-sm">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.slice(0, 5).map((doc) => (
                      <tr key={doc.id} className="border-b border-border hover:bg-accent/50">
                        <td className="py-3 px-2 text-sm" data-testid={`case-number-${doc.id}`}>
                          {doc.caseNumber}
                        </td>
                        <td className="py-3 px-2 text-sm">
                          {getClassificationText(doc.caseClassification)}
                        </td>
                        <td className="py-3 px-2 text-sm">
                          {new Date(doc.createdAt).toLocaleDateString("id-ID")}
                        </td>
                        <td className="py-3 px-2">
                          <Badge className={getStatusColor(doc.status)}>
                            {getStatusText(doc.status)}
                          </Badge>
                        </td>
                        <td className="py-3 px-2">
                          <Dialog 
                            open={openDialogId === doc.id} 
                            onOpenChange={(open) => setOpenDialogId(open ? doc.id : null)}
                          >
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="mr-2" 
                                data-testid={`button-preview-${doc.id}`}
                                onClick={() => handleDialogOpen(doc.id, doc)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="flex items-center">
                                  <Scale className="w-5 h-5 mr-2" />
                                  Detail Putusan Pengadilan
                                </DialogTitle>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                {/* Header Info */}
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground">Nomor Perkara</p>
                                    <p className="font-medium">{doc.caseNumber}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground">Klasifikasi Perkara</p>
                                    <Badge variant="outline">
                                      {doc.caseClassification === "cerai_talak" && "Cerai Talak"}
                                      {doc.caseClassification === "cerai_gugat" && "Cerai Gugat"}
                                      {doc.caseClassification === "dispensasi_kawin" && "Dispensasi Kawin"}
                                      {doc.caseClassification === "itsbat_nikah" && "Itsbat Nikah"}
                                    </Badge>
                                  </div>
                                </div>

                                <Separator />

                                {/* Para Pihak */}
                                <div>
                                  <h4 className="font-medium mb-2 flex items-center">
                                    <User className="w-4 h-4 mr-2" />
                                    Para Pihak
                                  </h4>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground">Pemohon/Penggugat</p>
                                      <p>{doc.plaintiff}</p>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-sm font-medium text-muted-foreground">Termohon/Tergugat</p>
                                      <p>{doc.defendant}</p>
                                    </div>
                                  </div>
                                </div>

                                <Separator />

                                {/* ASN Terlibat */}
                                <div>
                                  <h4 className="font-medium mb-2 flex items-center">
                                    <Users className="w-4 h-4 mr-2" />
                                    ASN yang Terlibat ({doc.involvedASN.length})
                                  </h4>
                                  {doc.involvedASN.length > 0 ? (
                                    <div className="space-y-1">
                                      {doc.involvedASN.map((asn, index) => (
                                        <div key={index} className="flex items-center p-2 bg-muted rounded">
                                          <User className="w-4 h-4 mr-2 text-muted-foreground" />
                                          <span>{asn}</span>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-muted-foreground">Tidak ada ASN yang terlibat</p>
                                  )}
                                </div>

                                <Separator />

                                {/* Amar Putusan */}
                                {doc.verdict && (
                                  <>
                                    <div>
                                      <h4 className="font-medium mb-2 flex items-center">
                                        <Scale className="w-4 h-4 mr-2" />
                                        Amar Putusan
                                      </h4>
                                      <div className="p-3 bg-muted rounded-lg">
                                        <p className="whitespace-pre-wrap">{doc.verdict}</p>
                                      </div>
                                    </div>
                                    <Separator />
                                  </>
                                )}

                                {/* File Info */}
                                <div>
                                  <h4 className="font-medium mb-2 flex items-center">
                                    <FileText className="w-4 h-4 mr-2" />
                                    File Dokumen ({doc.files.length} file)
                                  </h4>
                                  <div className="space-y-2">
                                    {doc.files.map((file, index) => (
                                      <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                                        <div className="flex items-center space-x-2">
                                          <FileText className="w-4 h-4" />
                                          <span className="text-sm font-medium">{file.name}</span>
                                          <span className="text-xs text-muted-foreground">
                                            ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                    <div className="flex items-center justify-between mt-3 pt-2 border-t">
                                      <div>
                                        <p className="font-medium text-muted-foreground">Status</p>
                                        <Badge className={getStatusColor(doc.status)}>
                                          {getStatusText(doc.status)}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                <Separator />

                                {/* Actions */}
                                <div className="flex justify-end space-x-2">
                                  <Button 
                                    variant="outline" 
                                    onClick={() => window.open(`/api/documents/${doc.id}/download`, '_blank')}
                                  >
                                    <Download className="w-4 h-4 mr-2" />
                                    Unduh File
                                  </Button>
                                  
                                  {/* Status Update Buttons in Dialog - Only for Pemda Boltim */}
                                  {user?.role === "pemda_boltim" && doc.status !== "processed" && (
                                    <>
                                      <Button 
                                        onClick={() => handleMarkAsCompleted(doc.id)}
                                        disabled={updateDocumentStatusMutation.isPending}
                                        className="bg-green-600 hover:bg-green-700"
                                      >
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Tandai Selesai
                                      </Button>
                                      
                                      <Select onValueChange={(value) => handleStatusUpdate(doc.id, value)}>
                                        <SelectTrigger className="w-40">
                                          <SelectValue placeholder="Update Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="received">Diterima</SelectItem>
                                          <SelectItem value="processed">Selesai</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </>
                                  )}
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                          
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => window.open(`/api/documents/${doc.id}/download`, '_blank')}
                            data-testid={`button-download-${doc.id}`}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          
                          {/* Status Update Buttons - Only for Pemda Boltim (recipients) */}
                          {user?.role === "pemda_boltim" && doc.status !== "processed" && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleMarkAsCompleted(doc.id)}
                                data-testid={`button-mark-completed-${doc.id}`}
                                disabled={updateDocumentStatusMutation.isPending}
                                className="ml-1 text-green-600 hover:text-green-700 hover:bg-green-50"
                                title="Tandai Selesai"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              
                              <Select onValueChange={(value) => handleStatusUpdate(doc.id, value)}>
                                <SelectTrigger className="ml-1 w-8 h-8 p-0">
                                  <Edit3 className="w-4 h-4" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="received">Diterima</SelectItem>
                                  <SelectItem value="processed">Selesai</SelectItem>
                                </SelectContent>
                              </Select>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {documents.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    Belum ada dokumen yang tersedia
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
      {/* Floating Chat Widget */}
      <FloatingChat />
    </div>
  );
}
