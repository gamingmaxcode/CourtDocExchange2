import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Inbox, Eye, Trash2, FileText } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Notification } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { FloatingChat } from "@/components/floating-chat";

export default function PesanMasuk() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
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
                            <Button
                              variant="outline"
                              size="sm"
                              data-testid={`button-view-document-${notification.id}`}
                            >
                              <FileText className="w-4 h-4 mr-1" />
                              Lihat Dokumen
                            </Button>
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
