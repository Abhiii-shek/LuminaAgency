import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X, Trash2, RefreshCw, Play, Image as ImageIcon, FileVideo, Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  value?: string;
  onChange: (file: File | null) => void;
  onUrlChange?: (url: string) => void;
  preview?: string;
  accept?: string;
  maxSize?: number;
  className?: string;
  label?: string;
  showPreview?: boolean;
  allowUrl?: boolean;
  allowDelete?: boolean;
  disabled?: boolean;
  isVideo?: boolean;
}

export function FileUpload({
  value,
  onChange,
  onUrlChange,
  preview: externalPreview,
  accept = "image/*,video/*",
  maxSize = 50 * 1024 * 1024,
  className,
  label = "Upload File",
  showPreview = true,
  allowUrl = true,
  allowDelete = true,
  disabled = false,
  isVideo = false,
}: FileUploadProps) {
  const [preview, setPreview] = useState<string | null>(externalPreview || null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [useUrl, setUseUrl] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File | null) => {
    setError(null);
    if (!file) {
      setPreview(null);
      onChange(null);
      return;
    }

    if (file.size > maxSize) {
      setError(`File too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB`);
      return;
    }

    const isVideoFile = file.type.startsWith("video/");
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    onChange(file);
  }, [maxSize, onChange]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] || null;
    handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleUrlSubmit = useCallback(() => {
    if (urlInput.trim()) {
      setPreview(urlInput);
      onUrlChange?.(urlInput);
      setUrlInput("");
      setUseUrl(false);
    }
  }, [urlInput, onUrlChange]);

  const handleDelete = useCallback(() => {
    setPreview(null);
    onChange(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, [onChange]);

  const currentPreview = preview || externalPreview || value;
  const isVideoPreview = currentPreview?.includes(".mp4") || currentPreview?.includes(".webm") || isVideo;

  return (
    <div className={cn("space-y-3", className)}>
      {currentPreview && showPreview ? (
        <div className="relative group rounded-lg overflow-hidden border border-[#2a2f4a] bg-[#0a0e27]">
          {isVideoPreview ? (
            <div className="relative aspect-video">
              <video
                src={currentPreview}
                className="w-full h-full object-cover"
                muted
                playsInline
                preload="metadata"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="bg-cyan-500/80 rounded-full p-3">
                  <Play className="w-6 h-6 text-white fill-white" />
                </div>
              </div>
            </div>
          ) : (
            <img
              src={currentPreview}
              alt="Preview"
              className="w-full h-48 object-cover"
            />
          )}
          
          <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => inputRef.current?.click()}
              className="bg-black/50 hover:bg-black/70 text-white border-none h-8 px-2"
              disabled={disabled}
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              Replace
            </Button>
            {allowDelete && (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={handleDelete}
                className="h-8 px-2"
                disabled={disabled}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>

          <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded text-xs text-white/80 flex items-center gap-1">
            {isVideoPreview ? (
              <><FileVideo className="w-3 h-3" /> Video</>
            ) : (
              <><ImageIcon className="w-3 h-3" /> Image</>
            )}
          </div>
        </div>
      ) : (
        <div
          onClick={() => !disabled && inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all",
            isDragging
              ? "border-cyan-500 bg-cyan-500/10"
              : "border-[#2a2f4a] hover:border-cyan-500/50 hover:bg-white/[0.02]",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <div className="flex flex-col items-center gap-3">
            <div className="bg-cyan-500/20 rounded-full p-3">
              <Upload className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">{label}</p>
              <p className="text-xs text-white/50 mt-1">
                Drag and drop or click to browse
              </p>
              <p className="text-xs text-white/30 mt-1">
                Max size: {Math.round(maxSize / 1024 / 1024)}MB
              </p>
            </div>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      {allowUrl && !currentPreview && (
        <div className="flex gap-2">
          {useUrl ? (
            <>
              <Input
                placeholder="Enter URL"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="bg-[#1a1f3a] border-[#2a2f4a] text-white flex-1"
                disabled={disabled}
              />
              <Button
                type="button"
                size="sm"
                onClick={handleUrlSubmit}
                className="bg-cyan-600 hover:bg-cyan-700"
                disabled={disabled || !urlInput.trim()}
              >
                <Check className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setUseUrl(false)}
                disabled={disabled}
              >
                <X className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setUseUrl(true)}
              className="text-white/50 hover:text-white text-xs"
              disabled={disabled}
            >
              Or use URL instead
            </Button>
          )}
        </div>
      )}

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      {isUploading && (
        <div className="flex items-center gap-2 text-sm text-cyan-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          Uploading...
        </div>
      )}
    </div>
  );
}

export function FileUploadButton({
  onFileSelect,
  accept = "image/*,video/*",
  className,
  children,
  disabled = false,
}: {
  onFileSelect: (file: File) => void;
  accept?: string;
  className?: string;
  children?: React.ReactNode;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, [onFileSelect]);

  return (
    <>
      <Button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn("bg-cyan-600 hover:bg-cyan-700", className)}
        disabled={disabled}
      >
        {children || (
          <>
            <Upload className="w-4 h-4 mr-2" />
            Upload File
          </>
        )}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
        disabled={disabled}
      />
    </>
  );
}
