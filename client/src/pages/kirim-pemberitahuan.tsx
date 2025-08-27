import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NotebookPen, AlertTriangle, AlertCircle, Clock, Zap } from "lucide-react";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { FloatingChat } from "@/components/floating-chat";

const notificationSchema = z.object({
  title: z.string().min(1, "Judul pemberitahuan wajib diisi"),
  content: z.string().min(1, "Isi pemberitahuan wajib diisi"),
  priority: z.enum(["normal", "penting", "mendesak"]),
  recipientId: z.string().min(1, "Penerima wajib dipilih"),
});

type NotificationForm = z.infer<typeof notificationSchema>;

export default function KirimPemberitahuan() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const form = useForm<NotificationForm>({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      title: "",
      content: "",
      priority: "normal" as const,
      recipientId: "pemda-demo", // This should be dynamic in real implementation
    },
  });

  const notificationMutation = useMutation({
    mutationFn: async (data: NotificationForm & { file?: File }) => {
      let attachmentPath = "";
      
      // Upload file if selected
      if (data.file) {
        const uploadResponse = await fetch("/api/objects/upload", {
          method: "POST",
          credentials: "include",
        });
        const { uploadURL } = await uploadResponse.json();
        
        // Upload file to object storage
        const fileUploadResponse = await fetch(uploadURL, {
          method: "PUT",
          body: data.file,
          headers: {
            "Content-Type": data.file.type,
          },
        });
        
        if (fileUploadResponse.ok) {
          // Set ACL policy for the uploaded file
          const aclResponse = await fetch("/api/attachments", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              attachmentURL: uploadURL.split('?')[0], // Remove query parameters
            }),
            credentials: "include",
          });
          
          if (aclResponse.ok) {
            const aclData = await aclResponse.json();
            attachmentPath = aclData.objectPath;
          }
        }
      }
      
      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: data.title,
          content: data.content,
          priority: data.priority,
          recipientId: data.recipientId,
          attachmentPath,
          type: "notification",
        }),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Gagal mengirim pemberitahuan");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Pemberitahuan terkirim",
        description: "Pemberitahuan telah berhasil dikirim ke Pemda Boltim",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      form.reset();
      setSelectedFile(null);
    },
    onError: () => {
      toast({
        title: "Gagal mengirim pemberitahuan",
        description: "Terjadi kesalahan saat mengirim pemberitahuan",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: NotificationForm) => {
    notificationMutation.mutate({ ...data, file: selectedFile || undefined });
  };

  if (user?.role !== "pa_tutuyan") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-destructive mb-2">Akses Ditolak</h2>
              <p className="text-sm text-muted-foreground">
                Fitur ini hanya tersedia untuk Petugas PA Tutuyan
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <NotebookPen className="w-5 h-5 mr-2" />
              Kirim Pemberitahuan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="title">Judul Pemberitahuan</Label>
                <Input
                  id="title"
                  data-testid="input-title"
                  {...form.register("title")}
                  placeholder="Masukkan judul pemberitahuan"
                />
                {form.formState.errors.title && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="content">Isi Pemberitahuan</Label>
                <Textarea
                  id="content"
                  data-testid="textarea-content"
                  {...form.register("content")}
                  placeholder="Tulis isi pemberitahuan..."
                  className="h-32"
                />
                {form.formState.errors.content && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.content.message}
                  </p>
                )}
              </div>

              {/* Priority Selection */}
              <div>
                <Label htmlFor="priority">Tingkat Prioritas</Label>
                <Select
                  value={form.watch("priority")}
                  onValueChange={(value: "normal" | "penting" | "mendesak") => {
                    form.setValue("priority", value);
                  }}
                >
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue placeholder="Pilih tingkat prioritas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2 text-green-500" />
                        Normal
                      </div>
                    </SelectItem>
                    <SelectItem value="penting">
                      <div className="flex items-center">
                        <AlertCircle className="w-4 h-4 mr-2 text-yellow-500" />
                        Penting
                      </div>
                    </SelectItem>
                    <SelectItem value="mendesak">
                      <div className="flex items-center">
                        <Zap className="w-4 h-4 mr-2 text-red-500" />
                        Mendesak
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.priority && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.priority.message}
                  </p>
                )}
              </div>

              {/* File Upload */}
              <ObjectUploader
                selectedFile={selectedFile}
                onFileSelect={setSelectedFile}
                onFileRemove={() => setSelectedFile(null)}
                acceptedTypes=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                maxFileSize={10485760}
                disabled={notificationMutation.isPending}
              />

              <div className="flex justify-end space-x-3">
                <Button type="button" variant="outline" data-testid="button-cancel">
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={notificationMutation.isPending}
                  data-testid="button-send"
                >
                  {notificationMutation.isPending ? (
                    "Mengirim..."
                  ) : (
                    <>
                      <NotebookPen className="w-4 h-4 mr-2" />
                      Kirim Pemberitahuan
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Quick Templates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Template Pemberitahuan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start text-left"
                onClick={() => {
                  form.setValue("title", "Pemberitahuan ASN Mengajukan Cerai Tanpa Izin");
                  form.setValue("content", "Dengan hormat, kami memberitahukan bahwa terdapat ASN di lingkungan Pemda Boltim yang mengajukan cerai tanpa izin terlebih dahulu. Mohon tindak lanjut sesuai peraturan yang berlaku.");
                }}
                data-testid="template-cerai-tanpa-izin"
              >
                <div>
                  <p className="font-medium">ASN Cerai Tanpa Izin</p>
                  <p className="text-sm text-muted-foreground">Template untuk ASN yang mengajukan cerai tanpa izin</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start text-left"
                onClick={() => {
                  form.setValue("title", "Pemberitahuan ASN Menjadi Pihak Tergugat");
                  form.setValue("content", "Dengan hormat, kami memberitahukan bahwa terdapat ASN di lingkungan Pemda Boltim yang menjadi pihak tergugat dalam perkara perceraian. Mohon koordinasi untuk pengurusan administrasi yang diperlukan.");
                }}
                data-testid="template-pihak-tergugat"
              >
                <div>
                  <p className="font-medium">ASN Sebagai Tergugat</p>
                  <p className="text-sm text-muted-foreground">Template untuk ASN yang digugat cerai</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Floating Chat Widget */}
      <FloatingChat />
    </div>
  );
}
