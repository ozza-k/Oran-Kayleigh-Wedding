import { useState, useRef } from "react";
import { useListPhotos, useCreatePhoto, getListPhotosQueryKey } from "@workspace/api-client-react";
import { getAuthState } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, ImageIcon, X, Upload, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

interface PendingPhoto {
  id: string;
  file: File;
  previewUrl: string;
  description: string;
}

export default function Photos() {
  const { guestName } = getAuthState();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const { data: photos, isLoading } = useListPhotos();
  const createPhoto = useCreatePhoto();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPendingPhotos((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            file,
            previewUrl: reader.result as string,
            description: "",
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const updateDescription = (id: string, description: string) => {
    setPendingPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, description } : p)));
  };

  const removePending = (id: string) => {
    setPendingPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPhotos.length || !guestName) return;
    setIsUploading(true);

    const toUpload = [...pendingPhotos];
    setPendingPhotos([]); // clear form immediately so it feels responsive

    let successCount = 0;
    for (const photo of toUpload) {
      try {
        const newPhoto = await createPhoto.mutateAsync({
          data: {
            guestName,
            description: photo.description || undefined,
            imageUrl: photo.previewUrl,
          },
        });

        // Add the real server response to the top of the feed immediately
        queryClient.setQueryData(getListPhotosQueryKey(), (old: unknown) => {
          if (!Array.isArray(old)) return [newPhoto];
          // Avoid duplicates if query already refetched
          if (old.some((p) => p.id === newPhoto.id)) return old;
          return [newPhoto, ...old];
        });

        successCount++;
      } catch {
        toast({
          title: "Upload failed",
          description: "One photo could not be saved. Try a smaller image.",
          variant: "destructive",
        });
      }
    }

    if (successCount > 0) {
      toast({
        title: successCount === 1 ? "Photo shared!" : `${successCount} photos shared!`,
        description: "Your memories are now visible in the gallery.",
      });
    }

    setIsUploading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-2">Photo Gallery</h1>
        <p className="font-sans text-xs tracking-[0.2em] uppercase text-muted-foreground">
          Share your favourite moments
        </p>
      </div>

      {/* Upload Card */}
      <Card className="mb-10 border-border bg-card shadow-sm">
        <CardContent className="p-6 md:p-8">
          <form onSubmit={handleUpload} className="space-y-5">
            {/* Choose button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-28 border border-dashed border-foreground/20 hover:border-foreground/50 hover:bg-foreground/[0.02] rounded-lg transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer"
              data-testid="button-choose-photos"
            >
              <Camera size={26} />
              <span className="font-sans text-sm tracking-wide">Choose photos</span>
              <span className="text-xs opacity-60">Select one or more</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*"
              multiple
              className="hidden"
              data-testid="input-photo-file"
            />

            {/* Pending previews */}
            <AnimatePresence>
              {pendingPhotos.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  {pendingPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      className="flex gap-4 p-3 bg-background rounded-lg border border-border relative"
                    >
                      <img
                        src={photo.previewUrl}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded shrink-0"
                      />
                      <div className="flex-1">
                        <Textarea
                          placeholder="Add a caption..."
                          value={photo.description}
                          onChange={(e) => updateDescription(photo.id, e.target.value)}
                          className="resize-none border-border bg-card text-sm h-20 font-sans"
                          data-testid={`textarea-caption-${photo.id}`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removePending(photo.id)}
                        className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
                        data-testid={`button-remove-${photo.id}`}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}

                  <Button
                    type="submit"
                    disabled={isUploading}
                    className="w-full h-11 bg-primary text-primary-foreground font-sans tracking-wide text-sm"
                    data-testid="button-submit-photos"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 size={16} className="animate-spin mr-2" />
                        Sharing...
                      </>
                    ) : (
                      <>
                        <Upload size={16} className="mr-2" />
                        Share {pendingPhotos.length === 1 ? "photo" : `${pendingPhotos.length} photos`}
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </CardContent>
      </Card>

      {/* Feed */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground gap-2 font-sans text-sm">
          <Loader2 size={18} className="animate-spin" />
          Loading gallery...
        </div>
      ) : photos && photos.length > 0 ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          <AnimatePresence>
            {photos.map((photo, i) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.4 }}
                className="break-inside-avoid"
                data-testid={`photo-card-${photo.id}`}
              >
                <Card className="overflow-hidden border-border shadow-sm hover:shadow-md transition-shadow">
                  <img
                    src={photo.imageUrl}
                    alt="Wedding moment"
                    className="w-full object-cover"
                    loading="lazy"
                  />
                  <CardContent className="p-4 bg-card">
                    {photo.description && (
                      <p className="font-sans text-sm leading-relaxed mb-3 text-foreground">
                        {photo.description}
                      </p>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-sans tracking-[0.15em] uppercase text-foreground/60">
                        {photo.guestName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(photo.createdAt), "d MMM, h:mm a")}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground border border-dashed border-foreground/15 rounded-lg">
          <ImageIcon size={40} className="mx-auto mb-4 opacity-20" />
          <p className="font-serif text-xl mb-1">No photos yet</p>
          <p className="font-sans text-xs tracking-wide">Be the first to share a memory</p>
        </div>
      )}
    </div>
  );
}
