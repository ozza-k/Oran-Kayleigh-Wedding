import { useState, useRef } from "react";
import { useListPhotos, useCreatePhoto, getListPhotosQueryKey } from "@workspace/api-client-react";
import { getAuthState } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Image as ImageIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";

export default function Photos() {
  const { guestName } = getAuthState();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { data: photos, isLoading } = useListPhotos();
  const createPhoto = useCreatePhoto();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl || !guestName) return;

    setIsUploading(true);
    try {
      await createPhoto.mutateAsync({
        data: {
          guestName,
          description,
          imageUrl: previewUrl, // Storing base64 for MVP
        }
      });
      
      // Reset form
      setSelectedFile(null);
      setPreviewUrl(null);
      setDescription("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      
      // Invalidate to fetch new photos
      queryClient.invalidateQueries({ queryKey: getListPhotosQueryKey() });
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-4xl font-serif text-center mb-8 text-foreground">Photo Gallery</h1>
      
      {/* Upload Form */}
      <Card className="mb-12 border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="flex items-center gap-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => fileInputRef.current?.click()}
                className="w-full md:w-auto h-24 border-dashed border-2 border-primary/30 hover:border-primary/50 hover:bg-primary/5 font-serif"
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="h-full w-full object-cover rounded" />
                ) : (
                  <span className="flex flex-col items-center gap-2 text-primary">
                    <Camera size={24} />
                    Choose a Photo
                  </span>
                )}
              </Button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            
            {previewUrl && (
              <div className="space-y-4">
                <Textarea 
                  placeholder="Add a message..." 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="resize-none bg-background/50 border-primary/20 focus-visible:ring-primary font-serif"
                />
                <Button 
                  type="submit" 
                  disabled={isUploading}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-serif"
                >
                  {isUploading ? "Sharing..." : "Share Photo"}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Photo Feed */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground font-serif">Loading gallery...</div>
      ) : photos && photos.length > 0 ? (
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {photos.map((photo) => (
            <Card key={photo.id} className="break-inside-avoid border-primary/10 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <img src={photo.imageUrl} alt="Wedding moment" className="w-full object-cover" />
              <CardContent className="p-4 bg-white">
                {photo.description && <p className="font-serif text-lg mb-2">{photo.description}</p>}
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span className="font-sans font-medium tracking-wide uppercase">{photo.guestName}</span>
                  <span className="italic">{format(new Date(photo.createdAt), 'MMM d, h:mm a')}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground border border-dashed border-primary/20 rounded-2xl">
          <ImageIcon size={48} className="mx-auto mb-4 opacity-20" />
          <p className="font-serif text-xl">Be the first to share a memory</p>
        </div>
      )}
    </div>
  );
}
