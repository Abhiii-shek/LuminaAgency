import { useState, useRef, useCallback } from "react";
import type { ReactNode, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Loader2, X, Check, Image as ImageIcon, Video } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

interface ObjectUploaderProps {
  maxFileSize?: number;
  allowedFileTypes?: string[];
  onUploadComplete?: (objectPath: string) => void;
  onError?: (error: string) => void;
  buttonClassName?: string;
  buttonVariant?: "default" | "outline" | "ghost";
  disabled?: boolean;
  children?: ReactNode;
  authToken?: string;
  showPreview?: boolean;
  currentUrl?: string;
}

export function ObjectUploader({
  maxFileSize = 52428800,
  allowedFileTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm"],
  onUploadComplete,
  onError,
  buttonClassName,
  buttonVariant = "default",
  disabled = false,
  children,
  authToken,
  showPreview = true,
  currentUrl,
}: ObjectUploaderProps) {
  const [showModal, setShowModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    if (file.size > maxFileSize) {
      return `File size exceeds ${Math.round(maxFileSize / 1024 / 1024)}MB limit`;
    }
    if (allowedFileTypes.length > 0 && !allowedFileTypes.some(type => {
      if (type.endsWith("/*")) {
        return file.type.startsWith(type.replace("/*", "/"));
      }
      return file.type === type;
    })) {
      return "File type not allowed";
    }
    return null;
  }, [maxFileSize, allowedFileTypes]);

  const handleFileSelect = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      onError?.(validationError);
      return;
    }

    setError(null);
    setSelectedFile(file);
    
    if (showPreview) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
    
    setShowModal(true);
  }, [validateFile, onError, showPreview]);

  const uploadFile = useCallback(async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (authToken) {
        headers["Authorization"] = `Bearer ${authToken}`;
      }

      const statusResponse = await fetch("/api/storage/status", { headers });
      const statusData = statusResponse.ok ? await statusResponse.json() : { cloudStorage: false };

      if (statusData.cloudStorage) {
        const uploadResponse = await fetch("/api/objects/upload", {
          method: "POST",
          headers,
        });

        if (!uploadResponse.ok) {
          throw new Error("Failed to get upload URL");
        }

        const { uploadURL } = await uploadResponse.json();
        setUploadProgress(20);

        const xhr = new XMLHttpRequest();
        
        await new Promise<void>((resolve, reject) => {
          xhr.upload.addEventListener("progress", (e) => {
            if (e.lengthComputable) {
              const progress = 20 + (e.loaded / e.total) * 60;
              setUploadProgress(Math.round(progress));
            }
          });

          xhr.addEventListener("load", () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve();
            } else {
              reject(new Error(`Upload failed: ${xhr.status}`));
            }
          });

          xhr.addEventListener("error", () => reject(new Error("Upload failed")));
          xhr.open("PUT", uploadURL);
          xhr.setRequestHeader("Content-Type", selectedFile.type);
          xhr.send(selectedFile);
        });

        setUploadProgress(85);

        const finalizeResponse = await fetch("/api/objects/finalize", {
          method: "PUT",
          headers,
          body: JSON.stringify({ uploadURL }),
        });

        if (!finalizeResponse.ok) {
          throw new Error("Failed to finalize upload");
        }

        const { objectPath } = await finalizeResponse.json();
        setUploadProgress(100);
        
        setTimeout(() => {
          setShowModal(false);
          setSelectedFile(null);
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
          setIsUploading(false);
          setUploadProgress(0);
          onUploadComplete?.(objectPath);
        }, 500);
      } else {
        const formData = new FormData();
        formData.append("file", selectedFile);

        const uploadHeaders: Record<string, string> = {};
        if (authToken) {
          uploadHeaders["Authorization"] = `Bearer ${authToken}`;
        }

        const xhr = new XMLHttpRequest();
        
        await new Promise<void>((resolve, reject) => {
          xhr.upload.addEventListener("progress", (e) => {
            if (e.lengthComputable) {
              const progress = (e.loaded / e.total) * 90;
              setUploadProgress(Math.round(progress));
            }
          });

          xhr.addEventListener("load", () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              try {
                const response = JSON.parse(xhr.responseText);
                setUploadProgress(100);
                
                setTimeout(() => {
                  setShowModal(false);
                  setSelectedFile(null);
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                  setIsUploading(false);
                  setUploadProgress(0);
                  onUploadComplete?.(response.url);
                }, 500);
                resolve();
              } catch {
                reject(new Error("Invalid response"));
              }
            } else {
              reject(new Error(`Upload failed: ${xhr.status}`));
            }
          });

          xhr.addEventListener("error", () => reject(new Error("Upload failed")));
          xhr.open("POST", "/api/upload");
          if (authToken) {
            xhr.setRequestHeader("Authorization", `Bearer ${authToken}`);
          }
          xhr.send(formData);
        });
      }

    } catch (err: any) {
      setError(err.message || "Upload failed");
      onError?.(err.message || "Upload failed");
      setIsUploading(false);
    }
  }, [selectedFile, authToken, previewUrl, onUploadComplete, onError]);

  const handleClose = useCallback(() => {
    if (isUploading) return;
    setShowModal(false);
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [isUploading, previewUrl]);

  const isVideo = selectedFile?.type.startsWith("video/");

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={allowedFileTypes.join(",")}
        onChange={handleFileSelect}
        className="hidden"
        data-testid="input-file-upload"
      />
      
      <Button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className={buttonClassName}
        variant={buttonVariant}
        disabled={disabled || isUploading}
        data-testid="button-upload"
      >
        {children || (
          <>
            <Upload className="w-4 h-4 mr-2" />
            Upload from Device
          </>
        )}
      </Button>

      <Dialog open={showModal} onOpenChange={(open) => !isUploading && !open && handleClose()}>
        <DialogContent className="sm:max-w-md bg-[#1a1f3a] border-[#2a2f4a]">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              {isVideo ? <Video className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
              Upload {isVideo ? "Video" : "Image"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {showPreview && previewUrl && (
              <div className="relative rounded-lg overflow-hidden bg-black/20 max-h-64 flex items-center justify-center">
                {isVideo ? (
                  <video src={previewUrl} className="max-h-64 w-auto" controls />
                ) : (
                  <img src={previewUrl} alt="Preview" className="max-h-64 w-auto object-contain" />
                )}
              </div>
            )}

            {selectedFile && (
              <div className="text-sm text-gray-400">
                <p><strong>File:</strong> {selectedFile.name}</p>
                <p><strong>Size:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                <p><strong>Type:</strong> {selectedFile.type}</p>
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            {isUploading && (
              <div className="space-y-2">
                <Progress value={uploadProgress} className="h-2" />
                <p className="text-sm text-center text-gray-400">
                  {uploadProgress < 100 ? `Uploading... ${uploadProgress}%` : "Complete!"}
                </p>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isUploading}
                className="border-gray-600 text-gray-300"
              >
                <X className="w-4 h-4 mr-2" /> Cancel
              </Button>
              <Button
                onClick={uploadFile}
                disabled={isUploading || !selectedFile}
                className="bg-[#00D9FF] hover:bg-[#00D9FF]/80 text-[#0A0E27]"
              >
                {isUploading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</>
                ) : (
                  <><Check className="w-4 h-4 mr-2" /> Upload</>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
