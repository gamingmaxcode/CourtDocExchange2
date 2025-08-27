import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, X, FileText, File as FileIcon } from "lucide-react";

interface ObjectUploaderProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  onFileRemove: () => void;
  acceptedTypes?: string;
  maxFileSize?: number;
  disabled?: boolean;
}

export function ObjectUploader({
  selectedFile,
  onFileSelect,
  onFileRemove,
  acceptedTypes = ".pdf,.doc,.docx,.jpg,.jpeg,.png",
  maxFileSize = 10485760, // 10MB
  disabled = false,
}: ObjectUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const validateFile = (file: File) => {
    if (maxFileSize && file.size > maxFileSize) {
      alert(`File terlalu besar. Maksimal ${formatFileSize(maxFileSize)}`);
      return false;
    }
    
    if (acceptedTypes) {
      const extension = "." + file.name.split(".").pop()?.toLowerCase();
      const acceptedList = acceptedTypes.split(",").map(type => type.trim());
      if (!acceptedList.includes(extension)) {
        alert(`Tipe file tidak didukung. Yang diizinkan: ${acceptedTypes}`);
        return false;
      }
    }
    
    return true;
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0 || disabled) return;
    
    const file = files[0];
    if (validateFile(file)) {
      onFileSelect(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (disabled) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase();
    switch (extension) {
      case "pdf":
        return <FileText className="w-8 h-8 text-red-500" />;
      case "doc":
      case "docx":
        return <FileText className="w-8 h-8 text-blue-500" />;
      case "jpg":
      case "jpeg":
      case "png":
        return <FileIcon className="w-8 h-8 text-green-500" />;
      default:
        return <FileIcon className="w-8 h-8 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="file-upload">Lampiran Dokumen (Opsional)</Label>
      
      {selectedFile ? (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              {getFileIcon(selectedFile.name)}
              <div className="flex-1">
                <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onFileRemove}
                disabled={disabled}
                data-testid="button-remove-file"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${dragActive ? "border-primary bg-primary/5" : "border-gray-300 hover:border-gray-400"}
            ${disabled ? "opacity-50 cursor-not-allowed" : ""}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          data-testid="file-drop-zone"
        >
          <Upload className="w-10 h-10 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-600 mb-1">
            Klik untuk memilih file atau seret ke sini
          </p>
          <p className="text-xs text-gray-500">
            Format yang didukung: {acceptedTypes.replace(/\./g, "").toUpperCase()}
          </p>
          <p className="text-xs text-gray-500">
            Maksimal {formatFileSize(maxFileSize)}
          </p>
        </div>
      )}
      
      <Input
        ref={fileInputRef}
        id="file-upload"
        type="file"
        className="hidden"
        accept={acceptedTypes}
        onChange={handleInputChange}
        disabled={disabled}
        data-testid="file-input"
      />
    </div>
  );
}