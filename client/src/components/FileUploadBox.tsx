import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Trash2, RefreshCw, Image as ImageIcon, Video, Play, Eye, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface FileUploadBoxProps {
  currentUrl?: string | null;
  previewUrl?: string | null;
  onFileSelect: (file: File) => void;
  onClear?: () => void;
  accept?: string;
  allowVideo?: boolean;
  label?: string;
  compact?: boolean;
  disabled?: boolean;
  testId?: string;
}

export function FileUploadBox({
  currentUrl,
  previewUrl,
  onFileSelect,
  onClear,
  accept = "image/*",
  allowVideo = false,
  label = "Upload",
  compact = false,
  disabled = false,
  testId = "file-upload",
}: FileUploadBoxProps) {
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const acceptTypes = allowVideo ? `${accept},video/mp4,video/webm` : accept;
  
  const displayUrl = previewUrl || currentUrl;
  const hasMedia = !!displayUrl;

  const isVideo = (url: string | null | undefined) => {
    if (!url) return false;
    return url.match(/\.(mp4|webm|ogg|mov)$/i) !== null || url.includes("video");
  };

  const currentIsVideo = isVideo(displayUrl);

  useEffect(() => {
    if (videoRef.current && isHovering && currentIsVideo) {
      videoRef.current.play().catch(() => {});
    } else if (videoRef.current && !isHovering && currentIsVideo) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isHovering, currentIsVideo]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [onFileSelect]);

  if (compact) {
    return (
      <div className="flex items-center gap-2" data-testid={`${testId}-container`}>
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptTypes}
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
          data-testid={`${testId}-input`}
        />
        
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          className="border-[#00D9FF]/50 text-[#00D9FF] hover:bg-[#00D9FF]/10 gap-1"
          disabled={disabled}
          data-testid={`${testId}-button`}
        >
          <Upload className="w-4 h-4" />
          {hasMedia ? "Replace" : label}
        </Button>

        {hasMedia && (
          <>
            <div 
              className="w-10 h-10 rounded overflow-hidden cursor-pointer border border-[#2a2f4a]"
              onClick={() => setShowPreviewModal(true)}
              data-testid={`${testId}-thumbnail`}
            >
              {currentIsVideo ? (
                <video src={displayUrl || undefined} className="w-full h-full object-cover" muted data-testid={`${testId}-video-preview`} />
              ) : (
                <img src={displayUrl || undefined} alt="Preview" className="w-full h-full object-cover" data-testid={`${testId}-image-preview`} />
              )}
            </div>
            {onClear && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onClear}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1 h-auto"
                disabled={disabled}
                data-testid={`${testId}-clear`}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </>
        )}

        <Dialog open={showPreviewModal} onOpenChange={setShowPreviewModal}>
          <DialogContent className="sm:max-w-2xl bg-[#1a1f3a] border-[#2a2f4a]" data-testid={`${testId}-modal`}>
            <DialogHeader>
              <DialogTitle className="text-white flex items-center gap-2">
                {currentIsVideo ? <Video className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                Preview
              </DialogTitle>
            </DialogHeader>
            <div className="relative rounded-lg overflow-hidden bg-black/20 flex items-center justify-center" data-testid={`${testId}-modal-content`}>
              {currentIsVideo ? (
                <video src={displayUrl || undefined} className="max-h-[60vh] w-auto" controls autoPlay data-testid={`${testId}-modal-video`} />
              ) : (
                <img src={displayUrl || undefined} alt="Preview" className="max-h-[60vh] w-auto object-contain" data-testid={`${testId}-modal-image`} />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-2" data-testid={`${testId}-container`}>
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptTypes}
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
        data-testid={`${testId}-input`}
      />

      <div className="flex items-start gap-3">
        <div
          className={`relative w-32 h-32 rounded-lg overflow-hidden bg-[#0A0E27] border-2 border-dashed border-[#2a2f4a] flex items-center justify-center group cursor-pointer transition-all hover:border-[#00D9FF]/50`}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onClick={() => hasMedia ? setShowPreviewModal(true) : fileInputRef.current?.click()}
          data-testid={`${testId}-dropzone`}
        >
          {hasMedia ? (
            <>
              {currentIsVideo ? (
                <video
                  ref={videoRef}
                  src={displayUrl || undefined}
                  className="w-full h-full object-cover"
                  muted
                  loop
                  playsInline
                  data-testid={`${testId}-video-preview`}
                />
              ) : (
                <img
                  src={displayUrl || undefined}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  data-testid={`${testId}-image-preview`}
                />
              )}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" data-testid={`${testId}-hover-overlay`}>
                {currentIsVideo ? (
                  <Play className="w-8 h-8 text-white" />
                ) : (
                  <Eye className="w-6 h-6 text-white" />
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-500 p-2 text-center" data-testid={`${testId}-placeholder`}>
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
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="border-[#00D9FF]/50 text-[#00D9FF] hover:bg-[#00D9FF]/10"
            disabled={disabled}
            data-testid={`${testId}-button`}
          >
            {hasMedia ? (
              <>
                <RefreshCw className="w-4 h-4 mr-1" /> Replace
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-1" /> {label}
              </>
            )}
          </Button>

          {hasMedia && onClear && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onClear}
              className="border-red-500/50 text-red-400 hover:bg-red-500/10"
              disabled={disabled}
              data-testid={`${testId}-remove`}
            >
              <Trash2 className="w-4 h-4 mr-1" /> Remove
            </Button>
          )}
        </div>
      </div>

      <Dialog open={showPreviewModal} onOpenChange={setShowPreviewModal}>
        <DialogContent className="sm:max-w-2xl bg-[#1a1f3a] border-[#2a2f4a]" data-testid={`${testId}-modal`}>
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              {currentIsVideo ? <Video className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
              Preview
            </DialogTitle>
          </DialogHeader>
          <div className="relative rounded-lg overflow-hidden bg-black/20 flex items-center justify-center" data-testid={`${testId}-modal-content`}>
            {currentIsVideo ? (
              <video src={displayUrl || undefined} className="max-h-[60vh] w-auto" controls autoPlay data-testid={`${testId}-modal-video`} />
            ) : (
              <img src={displayUrl || undefined} alt="Preview" className="max-h-[60vh] w-auto object-contain" data-testid={`${testId}-modal-image`} />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
