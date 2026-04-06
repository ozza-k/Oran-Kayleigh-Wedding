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
import { motion, AnimatePresence } from "framer-motion";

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
      const newSong = await createSong.mutateAsync({
        data: {
          guestName,
          trackName: song.trackName,
          artistName: song.artistName,
          albumName: song.collectionName || undefined,
          albumArt: song.artworkUrl100 || undefined,
          previewUrl: song.previewUrl || undefined,
        },
      });

      // Immediately insert the new song at the top of the list — no refetch delay
      queryClient.setQueryData(getListSongsQueryKey(), (old: unknown) => {
        if (!Array.isArray(old)) return [newSong];
        if (old.some((s) => s.id === newSong.id)) return old;
        return [newSong, ...old];
      });

      setSearchResults([]);
      setSearchQuery("");
      toast({ title: "Song requested!", description: `"${song.trackName}" has been added to the list.` });
    } catch {
      toast({ title: "Could not add song", variant: "destructive" });
    } finally {
      setSubmittingId(null);
    }
  };

  const toggleUpvote = async (songId: number, hasUpvoted: boolean) => {
    if (!guestName) return;

    // Optimistic upvote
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
      // Roll back optimistic update on failure
      queryClient.invalidateQueries({ queryKey: getListSongsQueryKey() });
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-3">Song Requests</h1>
        <p className="font-sans text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">
          Help build the dancefloor soundtrack
        </p>
        <p className="font-sans text-sm italic text-muted-foreground max-w-sm mx-auto">
          Suggestions for our DJ — requests are not guaranteed, but we will do our very best!
        </p>
      </div>

      {/* Search form — shown when requests are enabled */}
      {songRequestsEnabled ? (
        <div className="mb-10">
          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a song or artist..."
              className="bg-card border-border h-12 font-sans text-base"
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

          {/* Search results dropdown */}
          <AnimatePresence>
            {searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="border border-border rounded-lg overflow-hidden bg-card shadow-md mb-6"
              >
                {searchResults.map((song) => (
                  <div
                    key={song.trackId}
                    className="flex items-center justify-between p-3 border-b border-border last:border-0 hover:bg-muted/40 transition-colors"
                    data-testid={`song-result-${song.trackId}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {song.artworkUrl100 ? (
                        <img
                          src={song.artworkUrl100}
                          alt={song.trackName}
                          className="w-11 h-11 rounded shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 bg-muted rounded flex items-center justify-center text-muted-foreground shrink-0">
                          <MusicIcon size={18} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-sans font-semibold text-foreground truncate text-sm">{song.trackName}</p>
                        <p className="text-xs text-muted-foreground truncate">{song.artistName}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRequest(song)}
                      disabled={submittingId === song.trackId}
                      className="shrink-0 ml-3 border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary font-sans text-xs"
                      data-testid={`button-request-song-${song.trackId}`}
                    >
                      {submittingId === song.trackId ? <Loader2 size={14} className="animate-spin" /> : "Request"}
                    </Button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <Card className="border-border bg-card text-center py-10 mb-8">
          <CardContent>
            <MusicIcon size={36} className="mx-auto text-foreground/20 mb-4" />
            <h3 className="font-serif text-2xl text-foreground mb-2">Song requests are paused</h3>
            <p className="text-muted-foreground font-sans italic text-sm">
              The DJ is spinning tracks — see you on the dancefloor!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Song list — always visible */}
      <div>
        <div className="flex items-center gap-3 mb-5">
          <div className="h-px flex-1 bg-border" />
          <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
            Requested Tracks
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {songsLoading ? (
          <div className="text-center py-12 text-muted-foreground font-sans text-sm flex items-center justify-center gap-2">
            <Loader2 size={18} className="animate-spin" />
            Loading requests...
          </div>
        ) : songs && songs.length > 0 ? (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {songs.map((song, i) => {
                const upvotedBy = Array.isArray(song.upvotedBy) ? song.upvotedBy : [];
                const hasUpvoted = upvotedBy.includes(guestName || "");
                return (
                  <motion.div
                    key={song.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.35 }}
                    data-testid={`song-card-${song.id}`}
                  >
                    <Card className="border-border bg-card hover:shadow-sm transition-shadow">
                      <CardContent className="p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {song.albumArt ? (
                            <img
                              src={song.albumArt}
                              alt={song.trackName}
                              className="w-14 h-14 rounded shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 bg-muted rounded flex items-center justify-center text-muted-foreground shrink-0">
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
                            <p className="font-sans text-[10px] tracking-[0.15em] uppercase text-muted-foreground mt-1">
                              by {song.guestName}
                            </p>
                          </div>
                        </div>

                        {/* Upvote button */}
                        <button
                          onClick={() => toggleUpvote(song.id, hasUpvoted)}
                          className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded transition-colors shrink-0 ${
                            hasUpvoted
                              ? "text-rose-500 bg-rose-50"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted"
                          }`}
                          data-testid={`button-upvote-song-${song.id}`}
                        >
                          <Heart size={20} className={hasUpvoted ? "fill-current" : ""} />
                          <span className="text-[11px] font-semibold tabular-nums">{song.upvotes}</span>
                        </button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground border border-dashed border-foreground/15 rounded-lg">
            <MusicIcon size={36} className="mx-auto mb-4 opacity-20" />
            <p className="font-serif text-lg mb-1">No requests yet</p>
            <p className="font-sans text-xs tracking-wide">Search above to be the first!</p>
          </div>
        )}
      </div>
    </div>
  );
}
