import { useState, useRef } from "react";
import { useListPhotos, useCreatePhoto, getListPhotosQueryKey } from "@workspace/api-client-react";
import { getAuthState } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, ImageIcon, X, Upload } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { motion } from "framer-motion";

interface PendingPhoto {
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

  const { data: photos, isLoading, error } = useListPhotos();
  const createPhoto = useCreatePhoto();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPendingPhotos((prev) => [
          ...prev,
          { file, previewUrl: reader.result as string, description: "" },
        ]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const updateDescription = (index: number, description: string) => {
    setPendingPhotos((prev) =>
      prev.map((p, i) => (i === index ? { ...p, description } : p))
    );
  };

  const removePending = (index: number) => {
    setPendingPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPhotos.length || !guestName) return;

    setIsUploading(true);
    let successCount = 0;

    for (const photo of pendingPhotos) {
      try {
        await createPhoto.mutateAsync({
          data: {
            guestName,
            description: photo.description || undefined,
            imageUrl: photo.previewUrl,
          },
        });
        successCount++;
      } catch (err) {
        toast({
          title: "Upload failed",
          description: `Could not upload one photo. Please try a smaller image.`,
          variant: "destructive",
        });
      }
    }

    if (successCount > 0) {
      setPendingPhotos([]);
      queryClient.invalidateQueries({ queryKey: getListPhotosQueryKey() });
      toast({
        title: successCount === 1 ? "Photo shared!" : `${successCount} photos shared!`,
        description: "Your memories are now in the gallery.",
      });
    }
    setIsUploading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-3">Photo Gallery</h1>
        <p className="font-serif italic text-muted-foreground">Share your favourite moments from the day</p>
      </div>

      {/* Upload Form */}
      <Card className="mb-12 border-primary/20 bg-card/80 backdrop-blur-sm shadow-lg">
        <CardContent className="p-6 md:p-8">
          <form onSubmit={handleUpload} className="space-y-6">
            {/* Drop / Choose area */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-primary/30 hover:border-primary/60 hover:bg-primary/5 rounded-xl transition-colors flex flex-col items-center justify-center gap-2 text-primary/60 hover:text-primary cursor-pointer"
            >
              <Camera size={28} />
              <span className="font-serif text-lg">Choose photos to share</span>
              <span className="text-xs text-muted-foreground">You can select multiple at once</span>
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

            {/* Pending photos */}
            {pendingPhotos.length > 0 && (
              <div className="space-y-4">
                {pendingPhotos.map((photo, index) => (
                  <div key={index} className="flex gap-4 p-4 bg-primary/5 rounded-xl border border-primary/10 relative">
                    <img
                      src={photo.previewUrl}
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded-lg shrink-0 shadow-sm"
                    />
                    <div className="flex-1 space-y-2">
                      <Textarea
                        placeholder="Add a caption or message..."
                        value={photo.description}
                        onChange={(e) => updateDescription(index, e.target.value)}
                        className="resize-none bg-white/70 border-primary/20 text-sm font-serif h-20"
                        data-testid={`textarea-photo-description-${index}`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removePending(index)}
                      className="absolute top-2 right-2 text-muted-foreground hover:text-destructive transition-colors"
                      data-testid={`button-remove-photo-${index}`}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                <Button
                  type="submit"
                  disabled={isUploading}
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-serif text-lg"
                  data-testid="button-submit-photos"
                >
                  <Upload size={18} className="mr-2" />
                  {isUploading
                    ? "Sharing..."
                    : `Share ${pendingPhotos.length === 1 ? "Photo" : `${pendingPhotos.length} Photos`}`}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Photo Feed */}
      {isLoading ? (
        <div className="text-center py-16 text-muted-foreground font-serif">
          <Camera size={32} className="mx-auto mb-4 opacity-20 animate-pulse" />
          Loading gallery...
        </div>
      ) : error ? (
        <div className="text-center py-16 text-muted-foreground font-serif">
          <p>Could not load photos right now. Please refresh to try again.</p>
        </div>
      ) : photos && photos.length > 0 ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {photos.map((photo, i) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              className="break-inside-avoid"
            >
              <Card className="border-primary/10 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <img
                  src={photo.imageUrl}
                  alt="Wedding moment"
                  className="w-full object-cover"
                  data-testid={`img-photo-${photo.id}`}
                />
                <CardContent className="p-4 bg-white">
                  {photo.description && (
                    <p className="font-serif text-base mb-3 leading-relaxed">{photo.description}</p>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-sans tracking-widest uppercase text-primary/70">
                      {photo.guestName}
                    </span>
                    <span className="text-xs italic text-muted-foreground">
                      {format(new Date(photo.createdAt), "d MMM, h:mm a")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground border-2 border-dashed border-primary/20 rounded-2xl">
          <ImageIcon size={48} className="mx-auto mb-4 opacity-20" />
          <p className="font-serif text-xl mb-2">No photos yet</p>
          <p className="text-sm">Be the first to share a memory from the day</p>
        </div>
      )}
    </div>
  );
}
