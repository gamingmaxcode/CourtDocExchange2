import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  Download, 
  Eye, 
  Search, 
  Filter 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Document, Notification } from "@shared/schema";
import { FloatingChat } from "@/components/floating-chat";
import { useLocation } from "wouter";

export default function Dokumen() {
  const { user, logoutMutation } = useAuth();
  const [location, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterClassification, setFilterClassification] = useState("all");

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const unreadNotifications = notifications.filter(n => !n.isRead);

  const getStatusColor = (status: string | null) => {
    if (!status) return "bg-gray-100 text-gray-800";
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "sent":
        return "bg-blue-100 text-blue-800";
      case "received":
        return "bg-green-100 text-green-800";
      case "processed":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string | null) => {
    if (!status) return "Unknown";
    switch (status) {
      case "pending":
        return "Menunggu";
      case "sent":
        return "Terkirim";
      case "received":
        return "Diterima";
      case "processed":
        return "Diproses";
      default:
        return status;
    }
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

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = (doc.caseNumber || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (doc.plaintiff || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (doc.defendant || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || doc.status === filterStatus;
    const matchesClassification = filterClassification === "all" || doc.caseClassification === filterClassification;
    
    return matchesSearch && matchesStatus && matchesClassification;
  });

  const handleDownload = (documentId: string, filename: string) => {
    // Create download link
    const link = document.createElement('a');
    link.href = `/api/documents/${documentId}/download`;
    link.download = filename;
    link.click();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Memuat dokumen...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Scale className="text-white w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">PA Tutuyan</h1>
                <p className="text-xs text-muted-foreground">Pengadilan Agama Tutuyan</p>
              </div>
            </div>
            <div className="h-8 w-px bg-border mx-4" />
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center">
                <Landmark className="text-white w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Pemda Boltim</h1>
                <p className="text-xs text-muted-foreground">Pemerintah Daerah Bolaang Mongondow Timur</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="w-4 h-4" />
              {unreadNotifications.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadNotifications.length}
                </span>
              )}
            </Button>
            
            <div className="flex items-center space-x-2">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="text-xs">
                  {user?.username?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-foreground">{user?.username}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {user?.role?.replace('_', ' ')}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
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
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                <FileText className="text-primary w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Dokumen</h1>
                <p className="text-sm text-muted-foreground">
                  Kelola dan lihat semua dokumen perkara
                </p>
              </div>
            </div>
          </div>

        {/* Filter Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Filter & Pencarian
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="search">Pencarian</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Cari nomor perkara, penggugat, atau tergugat..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger data-testid="select-status">
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="pending">Menunggu</SelectItem>
                    <SelectItem value="sent">Terkirim</SelectItem>
                    <SelectItem value="received">Diterima</SelectItem>
                    <SelectItem value="processed">Diproses</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="classification">Jenis Perkara</Label>
                <Select value={filterClassification} onValueChange={setFilterClassification}>
                  <SelectTrigger data-testid="select-classification">
                    <SelectValue placeholder="Pilih jenis" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Jenis</SelectItem>
                    <SelectItem value="cerai_talak">Cerai Talak</SelectItem>
                    <SelectItem value="cerai_gugat">Cerai Gugat</SelectItem>
                    <SelectItem value="dispensasi_kawin">Dispensasi Kawin</SelectItem>
                    <SelectItem value="itsbat_nikah">Itsbat Nikah</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Documents List */}
        <Card>
          <CardHeader>
            <CardTitle>
              Daftar Dokumen ({filteredDocuments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2 font-medium text-sm">No. Perkara</th>
                    <th className="text-left py-3 px-2 font-medium text-sm">Jenis</th>
                    <th className="text-left py-3 px-2 font-medium text-sm">Penggugat</th>
                    <th className="text-left py-3 px-2 font-medium text-sm">Tergugat</th>
                    <th className="text-left py-3 px-2 font-medium text-sm">Tanggal</th>
                    <th className="text-left py-3 px-2 font-medium text-sm">Status</th>
                    <th className="text-left py-3 px-2 font-medium text-sm">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="border-b border-border hover:bg-accent/50">
                      <td className="py-3 px-2 text-sm font-medium" data-testid={`case-number-${doc.id}`}>
                        {doc.caseNumber}
                      </td>
                      <td className="py-3 px-2 text-sm">
                        {getClassificationText(doc.caseClassification)}
                      </td>
                      <td className="py-3 px-2 text-sm">
                        {doc.plaintiff}
                      </td>
                      <td className="py-3 px-2 text-sm">
                        {doc.defendant}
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
                        <div className="flex space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="mr-1"
                            data-testid={`button-view-${doc.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleDownload(doc.id, doc.fileName)}
                            data-testid={`button-download-${doc.id}`}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredDocuments.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  {documents.length === 0 ? "Belum ada dokumen yang tersedia" : "Tidak ada dokumen yang sesuai dengan filter"}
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