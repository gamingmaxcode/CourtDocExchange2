import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video, Plus, Calendar, ExternalLink, Users, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { PtspMeeting } from "@shared/schema";
import { FloatingChat } from "@/components/floating-chat";

const meetingSchema = z.object({
  title: z.string().min(1, "Judul pertemuan wajib diisi"),
  description: z.string().optional(),
  zoomLink: z.string().url("Link Zoom harus berupa URL yang valid"),
  scheduledAt: z.string().min(1, "Tanggal dan waktu wajib diisi"),
});

type MeetingForm = z.infer<typeof meetingSchema>;

export default function PtspOnline() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const form = useForm<MeetingForm>({
    resolver: zodResolver(meetingSchema),
    defaultValues: {
      title: "",
      description: "",
      zoomLink: "",
      scheduledAt: "",
    },
  });

  const { data: meetings = [], isLoading } = useQuery<PtspMeeting[]>({
    queryKey: ["/api/ptsp-meetings"],
  });

  const createMeetingMutation = useMutation({
    mutationFn: async (data: MeetingForm) => {
      const response = await fetch("/api/ptsp-meetings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          scheduledAt: new Date(data.scheduledAt).toISOString(),
        }),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Gagal membuat pertemuan");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Pertemuan berhasil dibuat",
        description: "Link PTSP Online telah berhasil ditambahkan",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ptsp-meetings"] });
      form.reset();
      setShowForm(false);
    },
    onError: () => {
      toast({
        title: "Gagal membuat pertemuan",
        description: "Terjadi kesalahan saat membuat pertemuan",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: MeetingForm) => {
    createMeetingMutation.mutate(data);
  };

  const getMeetingStatus = (scheduledAt: string) => {
    const now = new Date();
    const meetingTime = new Date(scheduledAt);
    const diffHours = (meetingTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours < 0) {
      return { status: "Selesai", variant: "secondary" as const };
    } else if (diffHours < 1) {
      return { status: "Berlangsung", variant: "default" as const };
    } else if (diffHours < 24) {
      return { status: "Hari ini", variant: "destructive" as const };
    } else {
      return { status: "Akan datang", variant: "outline" as const };
    }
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
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">PTSP Online</h1>
            <p className="text-muted-foreground">
              Platform koordinasi dan penyuluhan hukum antara PA Tutuyan dan Pemda Boltim
            </p>
          </div>
          {(user?.role === "admin" || user?.role === "pa_tutuyan") && (
            <Button
              onClick={() => setShowForm(!showForm)}
              data-testid="button-create-meeting"
            >
              <Plus className="w-4 h-4 mr-2" />
              Buat Pertemuan
            </Button>
          )}
        </div>

        {/* Create Meeting Form */}
        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Buat Pertemuan Baru</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Judul Pertemuan</Label>
                    <Input
                      id="title"
                      data-testid="input-meeting-title"
                      {...form.register("title")}
                      placeholder="Masukkan judul pertemuan"
                    />
                    {form.formState.errors.title && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.title.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="scheduledAt">Tanggal & Waktu</Label>
                    <Input
                      id="scheduledAt"
                      type="datetime-local"
                      data-testid="input-meeting-datetime"
                      {...form.register("scheduledAt")}
                    />
                    {form.formState.errors.scheduledAt && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.scheduledAt.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="zoomLink">Link Zoom</Label>
                  <Input
                    id="zoomLink"
                    data-testid="input-zoom-link"
                    {...form.register("zoomLink")}
                    placeholder="https://zoom.us/j/..."
                  />
                  {form.formState.errors.zoomLink && (
                    <p className="text-sm text-destructive mt-1">
                      {form.formState.errors.zoomLink.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Deskripsi (Opsional)</Label>
                  <Textarea
                    id="description"
                    data-testid="textarea-meeting-description"
                    {...form.register("description")}
                    placeholder="Deskripsi pertemuan..."
                    className="h-24"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    data-testid="button-cancel-meeting"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMeetingMutation.isPending}
                    data-testid="button-save-meeting"
                  >
                    {createMeetingMutation.isPending ? "Menyimpan..." : "Simpan"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Meetings List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {meetings.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Video className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">
                Belum ada pertemuan
              </h3>
              <p className="text-sm text-muted-foreground">
                {user?.role === "admin" || user?.role === "pa_tutuyan"
                  ? "Klik tombol 'Buat Pertemuan' untuk menambahkan pertemuan baru"
                  : "Pertemuan akan muncul di sini"}
              </p>
            </div>
          ) : (
            meetings.map((meeting) => {
              const { status, variant } = getMeetingStatus(meeting.scheduledAt);
              return (
                <Card key={meeting.id} className="hover:shadow-md transition-all">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg" data-testid={`meeting-title-${meeting.id}`}>
                        {meeting.title}
                      </CardTitle>
                      <Badge variant={variant} data-testid={`meeting-status-${meeting.id}`}>
                        {status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {meeting.description && (
                      <p className="text-sm text-muted-foreground">
                        {meeting.description}
                      </p>
                    )}
                    
                    <div className="space-y-2">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4 mr-2" />
                        {new Date(meeting.scheduledAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="w-4 h-4 mr-2" />
                        {new Date(meeting.scheduledAt).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      onClick={() => window.open(meeting.zoomLink, "_blank")}
                      data-testid={`button-join-meeting-${meeting.id}`}
                    >
                      <Video className="w-4 h-4 mr-2" />
                      Gabung Pertemuan
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Info Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Tentang PTSP Online
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2">Tujuan Platform</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Komunikasi intensif antara PA Tutuyan dan Pemda Boltim</li>
                  <li>• Penyuluhan hukum bagi ASN terkait perceraian</li>
                  <li>• Koordinasi penanganan kasus perceraian ASN</li>
                  <li>• Sosialisasi peraturan dan prosedur</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Fitur Tersedia</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Video conference melalui Zoom</li>
                  <li>• Penjadwalan pertemuan rutin</li>
                  <li>• Dokumentasi hasil pertemuan</li>
                  <li>• Notifikasi otomatis</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Floating Chat Widget */}
      <FloatingChat />
    </div>
  );
}
