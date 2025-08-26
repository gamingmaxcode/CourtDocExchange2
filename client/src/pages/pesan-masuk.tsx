import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Inbox, Eye, Trash2, FileText, Download, Scale, User, Users } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Notification, Document } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { FloatingChat } from "@/components/floating-chat";

export default function PesanMasuk() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: "PATCH",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Gagal menandai sebagai dibaca");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
    onError: () => {
      toast({
        title: "Gagal menandai pesan",
        description: "Terjadi kesalahan saat menandai pesan sebagai dibaca",
        variant: "destructive",
      });
    },
  });

  const getDocumentByNotification = (notification: Notification) => {
    if (!notification.documentId) return null;
    return documents.find(doc => doc.id === notification.documentId);
  };

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case "document":
        return "bg-blue-100 text-blue-800";
      case "notification":
        return "bg-orange-100 text-orange-800";
      case "divorce_permit":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getNotificationTypeText = (type: string) => {
    switch (type) {
      case "document":
        return "Dokumen";
      case "notification":
        return "Pemberitahuan";
      case "divorce_permit":
        return "Izin Cerai";
      default:
        return type;
    }
  };

  const handleMarkAsRead = (notificationId: string) => {
    markAsReadMutation.mutate(notificationId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Inbox className="w-5 h-5 mr-2" />
                Pesan Masuk
              </div>
              <Badge variant="secondary" data-testid="notification-count">
                {notifications.length} pesan
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {notifications.length === 0 ? (
              <div className="text-center py-12">
                <Inbox className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground mb-2">
                  Tidak ada pesan
                </h3>
                <p className="text-sm text-muted-foreground">
                  Semua pesan akan muncul di sini
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <Card 
                    key={notification.id} 
                    className={`transition-all hover:shadow-md ${
                      !notification.isRead ? "border-primary/50 bg-primary/5" : ""
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge 
                              className={getNotificationTypeColor(notification.type)}
                              data-testid={`notification-type-${notification.id}`}
                            >
                              {getNotificationTypeText(notification.type)}
                            </Badge>
                            {!notification.isRead && (
                              <Badge variant="destructive" className="text-xs">
                                Baru
                              </Badge>
                            )}
                          </div>
                          <h4 
                            className="font-semibold mb-2"
                            data-testid={`notification-title-${notification.id}`}
                          >
                            {notification.title}
                          </h4>
                          <p 
                            className="text-sm text-muted-foreground mb-3"
                            data-testid={`notification-content-${notification.id}`}
                          >
                            {notification.content}
                          </p>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-muted-foreground">
                              {new Date(notification.createdAt).toLocaleString("id-ID")}
                            </p>
                            {notification.documentId && (
                              <div className="flex items-center text-xs text-primary">
                                <FileText className="w-3 h-3 mr-1" />
                                Dokumen terlampir
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-4 flex flex-col space-y-2">
                          {!notification.isRead && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleMarkAsRead(notification.id)}
                              disabled={markAsReadMutation.isPending}
                              data-testid={`button-mark-read-${notification.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Tandai Dibaca
                            </Button>
                          )}
                          {notification.documentId && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  data-testid={`button-view-document-${notification.id}`}
                                >
                                  <FileText className="w-4 h-4 mr-1" />
                                  Lihat Dokumen
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle className="flex items-center">
                                    <Scale className="w-5 h-5 mr-2" />
                                    Detail Putusan Pengadilan
                                  </DialogTitle>
                                </DialogHeader>
                                
                                {(() => {
                                  const doc = getDocumentByNotification(notification);
                                  if (!doc) return <div>Dokumen tidak ditemukan</div>;
                                  
                                  return (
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
                                          Informasi File
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                          <div>
                                            <p className="font-medium text-muted-foreground">Nama File</p>
                                            <p>{doc.fileName}</p>
                                          </div>
                                          <div>
                                            <p className="font-medium text-muted-foreground">Status</p>
                                            <Badge variant="outline">
                                              {doc.status === "pending" && "Menunggu"}
                                              {doc.status === "sent" && "Terkirim"}
                                              {doc.status === "received" && "Diterima"}
                                              {doc.status === "processed" && "Diproses"}
                                            </Badge>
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
                                      </div>
                                    </div>
                                  );
                                })()}
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Floating Chat Widget */}
      <FloatingChat />
    </div>
  );
}
