import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Upload, Plus, Trash2, NotebookPen, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { FloatingChat } from "@/components/floating-chat";

const uploadSchema = z.object({
  caseClassification: z.enum(["cerai_talak", "cerai_gugat", "dispensasi_kawin", "itsbat_nikah"]),
  caseNumber: z.string().min(1, "Nomor perkara wajib diisi"),
  plaintiff: z.string().min(1, "Nama penggugat wajib diisi"),
  defendant: z.string().min(1, "Nama tergugat wajib diisi"),
  bhtDate: z.date().optional(),
  verdict: z.string().optional(),
});

type UploadForm = z.infer<typeof uploadSchema>;

export default function UploadPutusan() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [asnList, setAsnList] = useState<string[]>([""]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const form = useForm<UploadForm>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      caseNumber: "",
      plaintiff: "",
      defendant: "",
      bhtDate: undefined,
      verdict: "",
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: UploadForm & { file: File; involvedASN: string[] }) => {
      const formData = new FormData();
      formData.append("file", data.file);
      formData.append("caseClassification", data.caseClassification);
      formData.append("caseNumber", data.caseNumber);
      formData.append("plaintiff", data.plaintiff);
      formData.append("defendant", data.defendant);
      formData.append("verdict", data.verdict || "");
      formData.append("bhtDate", data.bhtDate ? format(data.bhtDate, "yyyy-MM-dd") : "");
      formData.append("involvedASN", JSON.stringify(data.involvedASN.filter(asn => asn.trim())));

      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Upload berhasil",
        description: "Putusan telah berhasil dikirim",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      form.reset();
      setAsnList([""]);
      setSelectedFiles([]);
    },
    onError: () => {
      toast({
        title: "Upload gagal",
        description: "Terjadi kesalahan saat mengupload putusan",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: UploadForm) => {
    if (selectedFiles.length === 0) {
      toast({
        title: "File diperlukan",
        description: "Silakan pilih minimal satu file putusan terlebih dahulu",
        variant: "destructive",
      });
      return;
    }

    // For now, send the first file (maintain compatibility with existing backend)
    // TODO: Update backend to handle multiple files
    uploadMutation.mutate({
      ...data,
      file: selectedFiles[0],
      involvedASN: asnList,
    });
  };

  const addAsnField = () => {
    setAsnList([...asnList, ""]);
  };

  const removeAsnField = (index: number) => {
    const newList = asnList.filter((_, i) => i !== index);
    setAsnList(newList.length > 0 ? newList : [""]);
  };

  const updateAsnField = (index: number, value: string) => {
    const newList = [...asnList];
    newList[index] = value;
    setAsnList(newList);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File terlalu besar",
          description: `File ${file.name} melebihi batas maksimal 10MB`,
          variant: "destructive"
        });
        return;
      }

      const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Format file tidak didukung",
          description: `File ${file.name} - Hanya file PDF dan DOCX yang diperbolehkan`,
          variant: "destructive",
        });
        return;
      }
    }
    
    setSelectedFiles(prev => [...prev, ...files]);
    // Reset input value agar bisa upload file yang sama lagi
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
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
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="w-5 h-5 mr-2" />
            Upload/Kirim Putusan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Klasifikasi Perkara */}
              <div>
                <Label htmlFor="caseClassification">Klasifikasi Perkara</Label>
                <Select 
                  value={form.watch("caseClassification")} 
                  onValueChange={(value) => form.setValue("caseClassification", value as any)}
                >
                  <SelectTrigger data-testid="select-case-classification">
                    <SelectValue placeholder="Pilih Klasifikasi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cerai_talak">Cerai Talak</SelectItem>
                    <SelectItem value="cerai_gugat">Cerai Gugat</SelectItem>
                    <SelectItem value="dispensasi_kawin">Dispensasi Kawin</SelectItem>
                    <SelectItem value="itsbat_nikah">Itsbat Nikah</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.caseClassification && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.caseClassification.message}
                  </p>
                )}
              </div>

              {/* Nomor Perkara */}
              <div>
                <Label htmlFor="caseNumber">Nomor Perkara</Label>
                <Input
                  id="caseNumber"
                  data-testid="input-case-number"
                  {...form.register("caseNumber")}
                  placeholder="Contoh: 123/Pdt.G/2024/PA.Ttn"
                />
                {form.formState.errors.caseNumber && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.caseNumber.message}
                  </p>
                )}
              </div>

              {/* Nama Penggugat */}
              <div>
                <Label htmlFor="plaintiff">Nama Penggugat</Label>
                <Input
                  id="plaintiff"
                  data-testid="input-plaintiff"
                  {...form.register("plaintiff")}
                  placeholder="Nama lengkap penggugat"
                />
                {form.formState.errors.plaintiff && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.plaintiff.message}
                  </p>
                )}
              </div>

              {/* Nama Tergugat */}
              <div>
                <Label htmlFor="defendant">Nama Tergugat</Label>
                <Input
                  id="defendant"
                  data-testid="input-defendant"
                  {...form.register("defendant")}
                  placeholder="Nama lengkap tergugat"
                />
                {form.formState.errors.defendant && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.defendant.message}
                  </p>
                )}
              </div>

              {/* Tanggal BHT */}
              <div>
                <Label>Tanggal Berkekuatan Hukum Tetap (BHT)</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      data-testid="button-bht-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {form.watch("bhtDate") ? (
                        format(form.watch("bhtDate")!, "dd MMMM yyyy", { locale: id })
                      ) : (
                        <span>Pilih tanggal BHT</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={form.watch("bhtDate")}
                      onSelect={(date) => form.setValue("bhtDate", date)}
                      initialFocus
                      data-testid="calendar-bht-date"
                    />
                  </PopoverContent>
                </Popover>
                {form.formState.errors.bhtDate && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.bhtDate.message}
                  </p>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* File Upload */}
              <div>
                <Label htmlFor="file">File Putusan/Penetapan Dan Akta Cerai</Label>
                <div className="border-2 border-dashed border-border rounded-md p-6 text-center">
                  <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-2">
                    {selectedFiles.length > 0 ? `${selectedFiles.length} file dipilih` : "Drag & drop file atau klik untuk memilih"}
                  </p>
                  <p className="text-xs text-muted-foreground">Format: PDF, DOCX (Max: 10MB per file)</p>
                  <input
                    type="file"
                    id="file"
                    className="hidden"
                    accept=".pdf,.docx"
                    multiple
                    onChange={handleFileChange}
                    data-testid="input-file"
                  />
                  <Button
                    type="button"
                    onClick={() => document.getElementById("file")?.click()}
                    className="mt-3"
                    data-testid="button-select-file"
                  >
                    Pilih File
                  </Button>
                </div>

                {/* File List */}
                {selectedFiles.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <Label>File yang dipilih:</Label>
                    {selectedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between p-2 bg-muted rounded-md"
                      >
                        <div className="flex items-center space-x-2">
                          <Upload className="w-4 h-4" />
                          <span className="text-sm font-medium">{file.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          data-testid={`button-remove-file-${index}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ASN Terlibat */}
              <div>
                <Label>Nama ASN Yang Berperkara</Label>
                <div className="space-y-2">
                  {asnList.map((asn, index) => (
                    <div key={index} className="flex space-x-2">
                      <Input
                        value={asn}
                        onChange={(e) => updateAsnField(index, e.target.value)}
                        placeholder="Nama ASN"
                        data-testid={`input-asn-${index}`}
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeAsnField(index)}
                        disabled={asnList.length === 1}
                        data-testid={`button-remove-asn-${index}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={addAsnField}
                  className="mt-2"
                  data-testid="button-add-asn"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Tambah ASN
                </Button>
              </div>

              {/* Amar Putusan */}
              <div>
                <Label htmlFor="verdict">Amar Putusan</Label>
                <Textarea
                  id="verdict"
                  data-testid="textarea-verdict"
                  {...form.register("verdict")}
                  placeholder="Ringkasan amar putusan..."
                  className="h-24"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="lg:col-span-2 flex justify-end space-x-3">
              <Button type="button" variant="outline" data-testid="button-cancel">
                Batal
              </Button>
              <Button
                type="submit"
                disabled={uploadMutation.isPending}
                data-testid="button-submit"
              >
                {uploadMutation.isPending ? (
                  "Mengirim..."
                ) : (
                  <>
                    <NotebookPen className="w-4 h-4 mr-2" />
                    Kirim Putusan
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      {/* Floating Chat Widget */}
      <FloatingChat />
    </div>
  );
}
