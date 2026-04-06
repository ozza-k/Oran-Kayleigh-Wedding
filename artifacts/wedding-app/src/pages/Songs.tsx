import { useState } from "react";
import { 
  useListSongs, 
  useCreateSongRequest, 
  useUpvoteSong, 
  useUnvoteSong, 
  useGetAdminSettings,
  getListSongsQueryKey
} from "@workspace/api-client-react";
import { getAuthState } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Heart, Music as MusicIcon, AlertCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface iTunesSong {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName: string;
  artworkUrl100: string;
  previewUrl: string;
}

export default function Songs() {
  const { guestName } = getAuthState();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: settings, isLoading: settingsLoading } = useGetAdminSettings();
  const { data: songs, isLoading: songsLoading } = useListSongs();
  
  const createSong = useCreateSongRequest();
  const upvoteSong = useUpvoteSong();
  const unvoteSong = useUnvoteSong();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<iTunesSong[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&entity=song&limit=5`);
      const data = await res.json();
      setSearchResults(data.results);
    } catch (err) {
      toast({ title: "Search failed", description: "Could not fetch songs from iTunes", variant: "destructive" });
    } finally {
      setIsSearching(false);
    }
  };

  const handleRequest = async (song: iTunesSong) => {
    if (!guestName) return;
    try {
      await createSong.mutateAsync({
        data: {
          guestName,
          trackName: song.trackName,
          artistName: song.artistName,
          albumName: song.collectionName,
          albumArt: song.artworkUrl100,
          previewUrl: song.previewUrl,
        }
      });
      setSearchResults([]);
      setSearchQuery("");
      queryClient.invalidateQueries({ queryKey: getListSongsQueryKey() });
      toast({ title: "Song requested!", description: "Your song has been added to the list." });
    } catch (err) {
      toast({ title: "Failed to request", variant: "destructive" });
    }
  };

  const toggleUpvote = async (songId: number, hasUpvoted: boolean) => {
    if (!guestName) return;
    
    // Optimistic update
    queryClient.setQueryData(getListSongsQueryKey(), (old: any) => {
      if (!old) return old;
      return old.map((s: any) => {
        if (s.id === songId) {
          const newUpvotes = hasUpvoted ? s.upvotes - 1 : s.upvotes + 1;
          const newUpvotedBy = hasUpvoted 
            ? s.upvotedBy.filter((n: string) => n !== guestName)
            : [...s.upvotedBy, guestName];
          return { ...s, upvotes: newUpvotes, upvotedBy: newUpvotedBy };
        }
        return s;
      });
    });

    try {
      if (hasUpvoted) {
        await unvoteSong.mutateAsync({ id: songId, data: { guestName } });
      } else {
        await upvoteSong.mutateAsync({ id: songId, data: { guestName } });
      }
    } catch (err) {
      // Revert on error
      queryClient.invalidateQueries({ queryKey: getListSongsQueryKey() });
    }
  };

  if (settingsLoading || songsLoading) return <div className="py-20 text-center font-serif text-muted-foreground">Loading playlist...</div>;

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-serif mb-4 text-foreground">Song Requests</h1>
        <p className="text-muted-foreground font-serif italic">
          Song requests are suggestions and may not all be played. Our DJ will do their best!
        </p>
      </div>

      {!settings?.songRequestsEnabled ? (
        <Card className="border-primary/20 bg-card/50 text-center py-12">
          <CardContent>
            <AlertCircle size={48} className="mx-auto text-primary/50 mb-4" />
            <h3 className="font-serif text-2xl text-foreground mb-2">The playlist is locked</h3>
            <p className="text-muted-foreground">The DJ is currently spinning tracks. See you on the dancefloor!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="mb-12">
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a song or artist..."
              className="bg-white/80 border-primary/30 h-12 text-lg font-serif"
            />
            <Button type="submit" disabled={isSearching} className="h-12 px-6 bg-primary text-primary-foreground">
              <Search size={20} />
            </Button>
          </form>

          {searchResults.length > 0 && (
            <div className="mt-4 border border-primary/20 rounded-xl overflow-hidden bg-card/90 backdrop-blur shadow-xl">
              {searchResults.map((song) => (
                <div key={song.trackId} className="flex items-center justify-between p-4 border-b border-primary/10 last:border-0 hover:bg-primary/5 transition-colors">
                  <div className="flex items-center gap-4">
                    {song.artworkUrl100 ? (
                      <img src={song.artworkUrl100} alt={song.trackName} className="w-12 h-12 rounded shadow-sm" />
                    ) : (
                      <div className="w-12 h-12 bg-primary/10 rounded flex items-center justify-center text-primary"><MusicIcon size={20}/></div>
                    )}
                    <div>
                      <h4 className="font-serif font-bold text-foreground">{song.trackName}</h4>
                      <p className="text-sm text-muted-foreground">{song.artistName}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleRequest(song)} className="font-serif border-primary/30 text-primary hover:bg-primary hover:text-white">
                    Request
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-4 mt-8">
        <h2 className="font-sans tracking-[0.2em] uppercase text-sm text-primary mb-6 border-b border-primary/20 pb-2">Requested Tracks</h2>
        {songs && songs.length > 0 ? (
          songs.map((song) => {
            const hasUpvoted = song.upvotedBy.includes(guestName || "");
            return (
              <Card key={song.id} className="border-primary/10 hover:border-primary/30 transition-colors bg-white/60">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {song.albumArt ? (
                      <img src={song.albumArt} alt={song.trackName} className="w-14 h-14 rounded shadow-sm" />
                    ) : (
                      <div className="w-14 h-14 bg-primary/10 rounded flex items-center justify-center text-primary"><MusicIcon size={24}/></div>
                    )}
                    <div>
                      <h4 className="font-serif font-bold text-lg text-foreground">{song.trackName}</h4>
                      <p className="text-sm text-muted-foreground">{song.artistName}</p>
                      <p className="text-[10px] tracking-wider uppercase text-primary/70 mt-1">Requested by {song.guestName}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <button 
                      onClick={() => toggleUpvote(song.id, hasUpvoted)}
                      className={`p-2 rounded-full transition-colors ${hasUpvoted ? 'text-destructive bg-destructive/10' : 'text-muted-foreground hover:bg-primary/10 hover:text-primary'}`}
                    >
                      <Heart size={24} className={hasUpvoted ? 'fill-current' : ''} />
                    </button>
                    <span className="text-xs font-bold text-muted-foreground">{song.upvotes}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <p className="text-center font-serif text-muted-foreground py-8">No requests yet. Be the first!</p>
        )}
      </div>
    </div>
  );
}
