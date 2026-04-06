import { useState } from "react";
import {
  useListSongs,
  useCreateSongRequest,
  useUpvoteSong,
  useUnvoteSong,
  useGetAdminSettings,
  getListSongsQueryKey,
} from "@workspace/api-client-react";
import { getAuthState } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Heart, Music as MusicIcon, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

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

  const { data: settings } = useGetAdminSettings();
  const { data: songs, isLoading: songsLoading } = useListSongs();

  const createSong = useCreateSongRequest();
  const upvoteSong = useUpvoteSong();
  const unvoteSong = useUnvoteSong();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<iTunesSong[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  const songRequestsEnabled = settings?.songRequestsEnabled !== false;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResults([]);
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&entity=song&limit=8`
      );
      const data = await res.json();
      setSearchResults(data.results || []);
      if ((data.results || []).length === 0) {
        toast({ title: "No results found", description: "Try a different song or artist name." });
      }
    } catch {
      toast({
        title: "Search unavailable",
        description: "Could not connect to the music search. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleRequest = async (song: iTunesSong) => {
    if (!guestName) return;
    setSubmittingId(song.trackId);
    try {
      await createSong.mutateAsync({
        data: {
          guestName,
          trackName: song.trackName,
          artistName: song.artistName,
          albumName: song.collectionName || undefined,
          albumArt: song.artworkUrl100 || undefined,
          previewUrl: song.previewUrl || undefined,
        },
      });
      setSearchResults([]);
      setSearchQuery("");
      queryClient.invalidateQueries({ queryKey: getListSongsQueryKey() });
      toast({ title: "Song requested!", description: `"${song.trackName}" has been added to the list.` });
    } catch {
      toast({ title: "Could not add song", variant: "destructive" });
    } finally {
      setSubmittingId(null);
    }
  };

  const toggleUpvote = async (songId: number, hasUpvoted: boolean) => {
    if (!guestName) return;

    queryClient.setQueryData(getListSongsQueryKey(), (old: unknown) => {
      if (!Array.isArray(old)) return old;
      return old.map((s) => {
        if (s.id === songId) {
          const upvotedBy = Array.isArray(s.upvotedBy) ? s.upvotedBy : [];
          return {
            ...s,
            upvotes: hasUpvoted ? Math.max(0, s.upvotes - 1) : s.upvotes + 1,
            upvotedBy: hasUpvoted
              ? upvotedBy.filter((n: string) => n !== guestName)
              : [...upvotedBy, guestName],
          };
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
    } catch {
      queryClient.invalidateQueries({ queryKey: getListSongsQueryKey() });
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-3">Song Requests</h1>
        <p className="font-serif italic text-muted-foreground text-sm max-w-sm mx-auto">
          Suggestions for our DJ — requests are not guaranteed to be played, but we will do our very best!
        </p>
      </div>

      {/* Search — only shown when enabled */}
      {songRequestsEnabled ? (
        <div className="mb-10">
          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a song or artist..."
              className="bg-white/80 border-primary/30 h-12 font-serif text-base"
              data-testid="input-song-search"
            />
            <Button
              type="submit"
              disabled={isSearching || !searchQuery.trim()}
              className="h-12 px-5 bg-primary text-primary-foreground shrink-0"
              data-testid="button-song-search"
            >
              {isSearching ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
            </Button>
          </form>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-primary/20 rounded-xl overflow-hidden bg-white shadow-xl"
            >
              {searchResults.map((song) => (
                <div
                  key={song.trackId}
                  className="flex items-center justify-between p-3 border-b border-primary/10 last:border-0 hover:bg-primary/5 transition-colors"
                  data-testid={`song-result-${song.trackId}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {song.artworkUrl100 ? (
                      <img
                        src={song.artworkUrl100}
                        alt={song.trackName}
                        className="w-11 h-11 rounded shrink-0 shadow-sm"
                      />
                    ) : (
                      <div className="w-11 h-11 bg-primary/10 rounded flex items-center justify-center text-primary shrink-0">
                        <MusicIcon size={18} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-serif font-semibold text-foreground truncate">{song.trackName}</p>
                      <p className="text-xs text-muted-foreground truncate">{song.artistName}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRequest(song)}
                    disabled={submittingId === song.trackId}
                    className="shrink-0 ml-3 border-primary/30 text-primary hover:bg-primary hover:text-white font-serif"
                    data-testid={`button-request-song-${song.trackId}`}
                  >
                    {submittingId === song.trackId ? <Loader2 size={14} className="animate-spin" /> : "Request"}
                  </Button>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      ) : (
        <Card className="border-primary/20 bg-card/50 text-center py-10 mb-8">
          <CardContent>
            <MusicIcon size={40} className="mx-auto text-primary/40 mb-4" />
            <h3 className="font-serif text-2xl text-foreground mb-2">Song requests are paused</h3>
            <p className="text-muted-foreground font-serif italic">The DJ is spinning tracks — see you on the dancefloor!</p>
          </CardContent>
        </Card>
      )}

      {/* Song List — always visible to all guests */}
      <div>
        <h2 className="font-sans tracking-[0.2em] uppercase text-xs text-primary mb-5 border-b border-primary/20 pb-2">
          Requested Tracks
        </h2>

        {songsLoading ? (
          <div className="text-center py-12 text-muted-foreground font-serif flex items-center justify-center gap-2">
            <Loader2 size={20} className="animate-spin" />
            Loading requests...
          </div>
        ) : songs && songs.length > 0 ? (
          <div className="space-y-3">
            {songs.map((song, i) => {
              const upvotedBy = Array.isArray(song.upvotedBy) ? song.upvotedBy : [];
              const hasUpvoted = upvotedBy.includes(guestName || "");
              return (
                <motion.div
                  key={song.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  data-testid={`song-card-${song.id}`}
                >
                  <Card className="border-primary/10 hover:border-primary/30 transition-colors bg-white/70">
                    <CardContent className="p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {song.albumArt ? (
                          <img
                            src={song.albumArt}
                            alt={song.trackName}
                            className="w-14 h-14 rounded shadow-sm shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 bg-primary/10 rounded flex items-center justify-center text-primary shrink-0">
                            <MusicIcon size={22} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-serif font-semibold text-lg text-foreground truncate">
                            {song.trackName}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">{song.artistName}</p>
                          {song.albumName && (
                            <p className="text-xs text-muted-foreground/60 truncate">{song.albumName}</p>
                          )}
                          <p className="text-[10px] tracking-wider uppercase text-primary/60 mt-1">
                            Requested by {song.guestName}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleUpvote(song.id, hasUpvoted)}
                        className={`flex flex-col items-center gap-0.5 p-2 rounded-full transition-colors shrink-0 ${
                          hasUpvoted
                            ? "text-rose-500 bg-rose-50"
                            : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                        }`}
                        data-testid={`button-upvote-song-${song.id}`}
                      >
                        <Heart size={22} className={hasUpvoted ? "fill-current" : ""} />
                        <span className="text-[11px] font-semibold">{song.upvotes}</span>
                      </button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground border-2 border-dashed border-primary/20 rounded-2xl">
            <MusicIcon size={40} className="mx-auto mb-4 opacity-20" />
            <p className="font-serif text-lg">No song requests yet</p>
            <p className="text-sm mt-1">Search above to be the first!</p>
          </div>
        )}
      </div>
    </div>
  );
}
