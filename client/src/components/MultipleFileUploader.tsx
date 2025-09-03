import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, X, FileText, Trash2 } from "lucide-react";

interface MultipleFileUploaderProps {
  selectedFiles: File[];
  onFilesSelect: (files: File[]) => void;
  onFileRemove: (index: number) => void;
  acceptedTypes?: string;
  maxFileSize?: number;
  disabled?: boolean;
  label?: string;
  description?: string;
}

export function MultipleFileUploader({
  selectedFiles,
  onFilesSelect,
  onFileRemove,
  acceptedTypes = ".pdf,.doc,.docx,.jpg,.jpeg,.png",
  maxFileSize = 10485760, // 10MB
  disabled = false,
  label = "Upload File",
  description = "Pilih file untuk diupload",
}: MultipleFileUploaderProps) {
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
      return `File ${file.name} terlalu besar. Maksimal ${formatFileSize(maxFileSize)}`;
    }
    
    if (acceptedTypes) {
      const extension = "." + file.name.split(".").pop()?.toLowerCase();
      const acceptedList = acceptedTypes.split(",").map(type => type.trim());
      if (!acceptedList.includes(extension)) {
        return `File ${file.name} tidak didukung. Yang diizinkan: ${acceptedTypes}`;
      }
    }
    
    return null;
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0 || disabled) return;
    
    const newFiles: File[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const error = validateFile(file);
      
      if (error) {
        errors.push(error);
      } else {
        newFiles.push(file);
      }
    }

    if (errors.length > 0) {
      alert(errors.join("\n"));
    }

    if (newFiles.length > 0) {
      onFilesSelect([...selectedFiles, ...newFiles]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
    // Reset input value to allow selecting the same file again
    e.target.value = '';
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
    
    handleFileSelect(e.dataTransfer.files);
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase();
    if (extension === "pdf") {
      return <FileText className="w-4 h-4 text-red-500" />;
    }
    return <FileText className="w-4 h-4 text-blue-500" />;
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="file-upload">{label}</Label>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      
      {/* Drop Zone */}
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
          {selectedFiles.length > 0 
            ? `${selectedFiles.length} file dipilih - Klik untuk menambah lebih banyak`
            : "Klik untuk memilih file atau seret ke sini"
          }
        </p>
        <p className="text-xs text-gray-500">
          Format yang didukung: {acceptedTypes.replace(/\./g, "").toUpperCase()}
        </p>
        <p className="text-xs text-gray-500">
          Maksimal {formatFileSize(maxFileSize)} per file
        </p>
      </div>
      
      {/* Selected Files List */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <Label>File yang dipilih ({selectedFiles.length}):</Label>
          {selectedFiles.map((file, index) => (
            <Card key={`${file.name}-${index}`}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getFileIcon(file.name)}
                    <div>
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onFileRemove(index)}
                    disabled={disabled}
                    data-testid={`button-remove-file-${index}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      
      <Input
        ref={fileInputRef}
        id="file-upload"
        type="file"
        className="hidden"
        accept={acceptedTypes}
        multiple
        onChange={handleInputChange}
        disabled={disabled}
        data-testid="file-input"
      />
    </div>
  );
}