import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Trash2, RefreshCw, Image as ImageIcon, Video, Play, X, Check, Loader2, Eye } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

interface MediaUploaderProps {
  currentUrl?: string | null;
  onUpload: (url: string) => void;
  onDelete?: () => void;
  accept?: string;
  allowVideo?: boolean;
  authToken?: string;
  label?: string;
  className?: string;
  previewSize?: "sm" | "md" | "lg";
  showDeleteButton?: boolean;
}

export function MediaUploader({
  currentUrl,
  onUpload,
  onDelete,
  accept = "image/*",
  allowVideo = false,
  authToken,
  label = "Media",
  className = "",
  previewSize = "md",
  showDeleteButton = true,
}: MediaUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const acceptTypes = allowVideo ? `${accept},video/mp4,video/webm` : accept;
  
  const isVideo = (url: string | null | undefined) => {
    if (!url) return false;
    return url.match(/\.(mp4|webm|ogg|mov)$/i) !== null;
  };

  const hasMedia = !!currentUrl;
  const currentIsVideo = isVideo(currentUrl);
  const selectedIsVideo = selectedFile?.type.startsWith("video/");

  const sizeClasses = {
    sm: "h-24 w-24",
    md: "h-32 w-32",
    lg: "h-48 w-48",
  };

  useEffect(() => {
    if (videoRef.current && isHovering && currentIsVideo) {
      videoRef.current.play().catch(() => {});
    } else if (videoRef.current && !isHovering && currentIsVideo) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isHovering, currentIsVideo]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 52428800) {
      setError("File size exceeds 50MB limit");
      return;
    }

    setError(null);
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setShowModal(true);

    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const uploadFile = useCallback(async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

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
                onUpload(response.url);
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
    } catch (err: any) {
      setError(err.message || "Upload failed");
      setIsUploading(false);
    }
  }, [selectedFile, authToken, previewUrl, onUpload]);

  const handleClose = useCallback(() => {
    if (isUploading) return;
    setShowModal(false);
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError(null);
  }, [isUploading, previewUrl]);

  const handleDelete = useCallback(() => {
    if (onDelete) {
      onDelete();
    }
  }, [onDelete]);

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <label className="text-sm text-gray-400">{label}</label>}
      
      <div className="flex items-start gap-3">
        <div
          className={`relative ${sizeClasses[previewSize]} rounded-lg overflow-hidden bg-[#0A0E27] border-2 border-dashed border-[#2a2f4a] flex items-center justify-center group cursor-pointer transition-all hover:border-[#00D9FF]/50`}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onClick={() => hasMedia ? setShowPreviewModal(true) : fileInputRef.current?.click()}
        >
          {hasMedia ? (
            <>
              {currentIsVideo ? (
                <video
                  ref={videoRef}
                  src={currentUrl || undefined}
                  className="w-full h-full object-cover"
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  src={currentUrl || undefined}
                  alt={label}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                {currentIsVideo ? (
                  <Play className="w-8 h-8 text-white" />
                ) : (
                  <Eye className="w-6 h-6 text-white" />
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-500 p-2 text-center">
              {allowVideo ? (
                <>
                  <div className="flex gap-1 mb-1">
                    <ImageIcon className="w-5 h-5" />
                    <Video className="w-5 h-5" />
                  </div>
                  <span className="text-xs">Click to upload</span>
                </>
              ) : (
                <>
                  <ImageIcon className="w-6 h-6 mb-1" />
                  <span className="text-xs">Click to upload</span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptTypes}
            onChange={handleFileSelect}
            className="hidden"
            data-testid={`input-upload-${label.toLowerCase().replace(/\s+/g, "-")}`}
          />

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="border-[#00D9FF]/50 text-[#00D9FF] hover:bg-[#00D9FF]/10"
            disabled={isUploading}
            data-testid={`button-upload-${label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            {hasMedia ? (
              <>
                <RefreshCw className="w-4 h-4 mr-1" /> Replace
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-1" /> Upload
              </>
            )}
          </Button>

          {hasMedia && showDeleteButton && onDelete && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleDelete}
              className="border-red-500/50 text-red-400 hover:bg-red-500/10"
              disabled={isUploading}
              data-testid={`button-delete-${label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <Trash2 className="w-4 h-4 mr-1" /> Remove
            </Button>
          )}
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={(open) => !isUploading && !open && handleClose()}>
        <DialogContent className="sm:max-w-md bg-[#1a1f3a] border-[#2a2f4a]">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              {selectedIsVideo ? <Video className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
              Upload {selectedIsVideo ? "Video" : "Image"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {previewUrl && (
              <div className="relative rounded-lg overflow-hidden bg-black/20 max-h-64 flex items-center justify-center">
                {selectedIsVideo ? (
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

      <Dialog open={showPreviewModal} onOpenChange={setShowPreviewModal}>
        <DialogContent className="sm:max-w-2xl bg-[#1a1f3a] border-[#2a2f4a]">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              {currentIsVideo ? <Video className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
              {label} Preview
            </DialogTitle>
          </DialogHeader>
          <div className="relative rounded-lg overflow-hidden bg-black/20 flex items-center justify-center">
            {currentIsVideo ? (
              <video src={currentUrl || undefined} className="max-h-[60vh] w-auto" controls autoPlay />
            ) : (
              <img src={currentUrl || undefined} alt={label} className="max-h-[60vh] w-auto object-contain" />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
