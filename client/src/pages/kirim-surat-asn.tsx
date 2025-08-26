import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  FileText, 
  Upload, 
  User, 
  Calendar,
  Building,
  Badge as BadgeIcon,
  Send,
  AlertTriangle
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { FloatingChat } from "@/components/floating-chat";

// Schema untuk surat keterangan ASN
const suratKeteranganSchema = z.object({
  asnName: z.string().min(1, "Nama ASN wajib diisi"),
  nipAsn: z.string().min(1, "NIP ASN wajib diisi"),
  keterangan: z.string().min(1, "Keterangan wajib diisi"),
  file: z.any().optional(),
});

// Schema untuk izin cerai ASN
const izinCeraiSchema = z.object({
  namaLengkap: z.string().min(1, "Nama lengkap wajib diisi"),
  nip: z.string().min(1, "NIP wajib diisi"),
  tempatLahir: z.string().min(1, "Tempat lahir wajib diisi"),
  tanggalLahir: z.string().min(1, "Tanggal lahir wajib diisi"),
  satuanKerja: z.string().min(1, "Satuan kerja wajib diisi"),
  jabatan: z.string().min(1, "Jabatan wajib diisi"),
  tanggalBht: z.string().min(1, "Tanggal BHT wajib diisi"),
  pernyataanFile: z.any().optional(),
  slipGajiFile: z.any().optional(),
});

type SuratKeteranganForm = z.infer<typeof suratKeteranganSchema>;
type IzinCeraiForm = z.infer<typeof izinCeraiSchema>;

export default function KirimSuratASN() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("surat-keterangan");

  const suratForm = useForm<SuratKeteranganForm>({
    resolver: zodResolver(suratKeteranganSchema),
    defaultValues: {
      asnName: "",
      nipAsn: "",
      keterangan: "",
    },
  });

  const izinForm = useForm<IzinCeraiForm>({
    resolver: zodResolver(izinCeraiSchema),
    defaultValues: {
      namaLengkap: "",
      nip: "",
      tempatLahir: "",
      tanggalLahir: "",
      satuanKerja: "",
      jabatan: "",
      tanggalBht: "",
    },
  });

  const handleSuratKeteranganSubmit = async (data: SuratKeteranganForm) => {
    try {
      const formData = new FormData();
      formData.append("asnName", data.asnName);
      formData.append("nipAsn", data.nipAsn);
      formData.append("keterangan", data.keterangan);
      formData.append("type", "surat_keterangan");
      
      if (data.file && data.file[0]) {
        formData.append("file", data.file[0]);
      }

      const response = await fetch("/api/asn-documents", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Gagal mengirim surat keterangan");
      }

      toast({
        title: "Surat keterangan terkirim",
        description: "Surat keterangan ASN berhasil dikirim ke PA Tutuyan",
      });

      suratForm.reset();
    } catch (error) {
      toast({
        title: "Gagal mengirim surat keterangan",
        description: "Terjadi kesalahan saat mengirim surat keterangan",
        variant: "destructive",
      });
    }
  };

  const handleIzinCeraiSubmit = async (data: IzinCeraiForm) => {
    try {
      const formData = new FormData();
      formData.append("namaLengkap", data.namaLengkap);
      formData.append("nip", data.nip);
      formData.append("tempatLahir", data.tempatLahir);
      formData.append("tanggalLahir", data.tanggalLahir);
      formData.append("satuanKerja", data.satuanKerja);
      formData.append("jabatan", data.jabatan);
      formData.append("tanggalBht", data.tanggalBht);
      formData.append("type", "izin_cerai");
      
      if (data.pernyataanFile && data.pernyataanFile[0]) {
        formData.append("pernyataanFile", data.pernyataanFile[0]);
      }
      
      if (data.slipGajiFile && data.slipGajiFile[0]) {
        formData.append("slipGajiFile", data.slipGajiFile[0]);
      }

      const response = await fetch("/api/asn-documents", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Gagal mengirim permohonan izin cerai");
      }

      toast({
        title: "Permohonan izin cerai terkirim",
        description: "Permohonan izin cerai ASN berhasil dikirim ke PA Tutuyan",
      });

      izinForm.reset();
    } catch (error) {
      toast({
        title: "Gagal mengirim permohonan izin cerai",
        description: "Terjadi kesalahan saat mengirim permohonan izin cerai",
        variant: "destructive",
      });
    }
  };

  if (user?.role !== "pemda_boltim") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-destructive mb-2">Akses Ditolak</h2>
              <p className="text-sm text-muted-foreground">
                Fitur ini hanya tersedia untuk Petugas Pemda Boltim
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Layanan Dokumen ASN
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="surat-keterangan">Surat Keterangan ASN</TabsTrigger>
                <TabsTrigger value="izin-cerai">Izin Cerai ASN</TabsTrigger>
              </TabsList>
              
              <TabsContent value="surat-keterangan">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
                      Surat Keterangan untuk ASN yang Digugat
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Upload surat keterangan sebagai tanggapan atas pemberitahuan dari PA Tutuyan
                    </p>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={suratForm.handleSubmit(handleSuratKeteranganSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="asnName" className="flex items-center">
                            <User className="w-4 h-4 mr-2" />
                            Nama ASN
                          </Label>
                          <Input
                            id="asnName"
                            {...suratForm.register("asnName")}
                            placeholder="Masukkan nama lengkap ASN"
                            data-testid="input-asn-name"
                          />
                          {suratForm.formState.errors.asnName && (
                            <p className="text-sm text-destructive">{suratForm.formState.errors.asnName.message}</p>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="nipAsn" className="flex items-center">
                            <BadgeIcon className="w-4 h-4 mr-2" />
                            NIP ASN
                          </Label>
                          <Input
                            id="nipAsn"
                            {...suratForm.register("nipAsn")}
                            placeholder="Masukkan NIP ASN"
                            data-testid="input-nip-asn"
                          />
                          {suratForm.formState.errors.nipAsn && (
                            <p className="text-sm text-destructive">{suratForm.formState.errors.nipAsn.message}</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="keterangan">Keterangan</Label>
                        <Textarea
                          id="keterangan"
                          {...suratForm.register("keterangan")}
                          placeholder="Masukkan keterangan mengenai ASN yang bersangkutan..."
                          rows={4}
                          data-testid="textarea-keterangan"
                        />
                        {suratForm.formState.errors.keterangan && (
                          <p className="text-sm text-destructive">{suratForm.formState.errors.keterangan.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="suratFile" className="flex items-center">
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Surat Keterangan (Opsional)
                        </Label>
                        <Input
                          id="suratFile"
                          type="file"
                          accept=".pdf,.doc,.docx"
                          {...suratForm.register("file")}
                          data-testid="input-surat-file"
                        />
                        <p className="text-xs text-muted-foreground">
                          Format yang didukung: PDF, DOC, DOCX (Maksimal 10MB)
                        </p>
                      </div>

                      <Separator />

                      <div className="flex justify-end">
                        <Button type="submit" data-testid="button-submit-surat-keterangan">
                          <Send className="w-4 h-4 mr-2" />
                          Kirim Surat Keterangan
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="izin-cerai">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <FileText className="w-5 h-5 mr-2 text-blue-500" />
                      Permohonan Izin Cerai ASN
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Form permohonan izin cerai untuk ASN di lingkungan Pemda Boltim
                    </p>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={izinForm.handleSubmit(handleIzinCeraiSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="namaLengkap" className="flex items-center">
                            <User className="w-4 h-4 mr-2" />
                            Nama Lengkap
                          </Label>
                          <Input
                            id="namaLengkap"
                            {...izinForm.register("namaLengkap")}
                            placeholder="Nama lengkap ASN"
                            data-testid="input-nama-lengkap"
                          />
                          {izinForm.formState.errors.namaLengkap && (
                            <p className="text-sm text-destructive">{izinForm.formState.errors.namaLengkap.message}</p>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="nip" className="flex items-center">
                            <BadgeIcon className="w-4 h-4 mr-2" />
                            NIP
                          </Label>
                          <Input
                            id="nip"
                            {...izinForm.register("nip")}
                            placeholder="Nomor Induk Pegawai"
                            data-testid="input-nip"
                          />
                          {izinForm.formState.errors.nip && (
                            <p className="text-sm text-destructive">{izinForm.formState.errors.nip.message}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="tempatLahir">Tempat Lahir</Label>
                          <Input
                            id="tempatLahir"
                            {...izinForm.register("tempatLahir")}
                            placeholder="Tempat lahir"
                            data-testid="input-tempat-lahir"
                          />
                          {izinForm.formState.errors.tempatLahir && (
                            <p className="text-sm text-destructive">{izinForm.formState.errors.tempatLahir.message}</p>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="tanggalLahir" className="flex items-center">
                            <Calendar className="w-4 h-4 mr-2" />
                            Tanggal Lahir
                          </Label>
                          <Input
                            id="tanggalLahir"
                            type="date"
                            {...izinForm.register("tanggalLahir")}
                            data-testid="input-tanggal-lahir"
                          />
                          {izinForm.formState.errors.tanggalLahir && (
                            <p className="text-sm text-destructive">{izinForm.formState.errors.tanggalLahir.message}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="satuanKerja" className="flex items-center">
                            <Building className="w-4 h-4 mr-2" />
                            Satuan Kerja
                          </Label>
                          <Input
                            id="satuanKerja"
                            {...izinForm.register("satuanKerja")}
                            placeholder="Satuan kerja/dinas"
                            data-testid="input-satuan-kerja"
                          />
                          {izinForm.formState.errors.satuanKerja && (
                            <p className="text-sm text-destructive">{izinForm.formState.errors.satuanKerja.message}</p>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="jabatan">Jabatan</Label>
                          <Input
                            id="jabatan"
                            {...izinForm.register("jabatan")}
                            placeholder="Jabatan/posisi"
                            data-testid="input-jabatan"
                          />
                          {izinForm.formState.errors.jabatan && (
                            <p className="text-sm text-destructive">{izinForm.formState.errors.jabatan.message}</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="tanggalBht" className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          Tanggal Berkekuatan Hukum Tetap (BHT)
                        </Label>
                        <Input
                          id="tanggalBht"
                          type="date"
                          {...izinForm.register("tanggalBht")}
                          data-testid="input-tanggal-bht"
                        />
                        {izinForm.formState.errors.tanggalBht && (
                          <p className="text-sm text-destructive">{izinForm.formState.errors.tanggalBht.message}</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Tanggal saat putusan cerai berkekuatan hukum tetap
                        </p>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <h4 className="font-medium">Dokumen Pendukung</h4>
                        
                        <div className="space-y-2">
                          <Label htmlFor="pernyataanFile" className="flex items-center">
                            <Upload className="w-4 h-4 mr-2" />
                            Surat Pernyataan Kesediaan Memenuhi Hak Nafkah Anak
                          </Label>
                          <Input
                            id="pernyataanFile"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            {...izinForm.register("pernyataanFile")}
                            data-testid="input-pernyataan-file"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="slipGajiFile" className="flex items-center">
                            <Upload className="w-4 h-4 mr-2" />
                            Slip Gaji Terakhir
                          </Label>
                          <Input
                            id="slipGajiFile"
                            type="file"
                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                            {...izinForm.register("slipGajiFile")}
                            data-testid="input-slip-gaji-file"
                          />
                        </div>
                        
                        <p className="text-xs text-muted-foreground">
                          Format yang didukung: PDF, DOC, DOCX, JPG, PNG (Maksimal 10MB per file)
                        </p>
                      </div>

                      <Separator />

                      <div className="flex justify-end">
                        <Button type="submit" data-testid="button-submit-izin-cerai">
                          <Send className="w-4 h-4 mr-2" />
                          Kirim Permohonan Izin Cerai
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      
      {/* Floating Chat Widget */}
      <FloatingChat />
    </div>
  );
}