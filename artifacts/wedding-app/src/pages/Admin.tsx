import { useEffect } from "react";
import { useLocation } from "wouter";
import { getAuthState } from "@/lib/auth";
import { 
  useListGuestbookEntries, 
  useGetAdminSettings, 
  useUpdateAdminSettings,
  useListPhotos,
  useListSongs,
  getListGuestbookEntriesQueryKey,
  getGetAdminSettingsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Camera, Music, Settings2 } from "lucide-react";
import { format } from "date-fns";

export default function Admin() {
  const [location, setLocation] = useLocation();
  const { role } = getAuthState();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (role !== "admin") {
      setLocation("/");
    }
  }, [role, setLocation]);

  const { data: entries, isLoading: entriesLoading } = useListGuestbookEntries(
    { isAdmin: true },
    { query: { enabled: role === "admin", queryKey: getListGuestbookEntriesQueryKey({ isAdmin: true }) } }
  );

  const { data: settings } = useGetAdminSettings({
    query: { enabled: role === "admin", queryKey: getGetAdminSettingsQueryKey() }
  });
  
  const { data: photos } = useListPhotos({ query: { enabled: role === "admin" } });
  const { data: songs } = useListSongs({ query: { enabled: role === "admin" } });

  const updateSettings = useUpdateAdminSettings();

  const handleToggleSongRequests = async (checked: boolean) => {
    await updateSettings.mutateAsync({
      data: { songRequestsEnabled: checked }
    });
    queryClient.invalidateQueries({ queryKey: getGetAdminSettingsQueryKey() });
  };

  if (role !== "admin") return null;

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="flex items-center gap-4 mb-8">
        <Settings2 className="text-primary w-8 h-8" />
        <h1 className="text-3xl font-serif text-foreground">Admin Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-sans uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
              <BookOpen size={14} /> Guestbook Messages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-serif text-foreground">{entries?.length ?? 0}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-sans uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
              <Camera size={14} /> Photos Shared
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-serif text-foreground">{photos?.length ?? 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-sans uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
              <Music size={14} /> Song Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-serif text-foreground">{songs?.length ?? 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-12 border-border">
        <CardHeader>
          <CardTitle className="font-serif text-xl">App Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 border rounded-lg border-border bg-muted/30">
            <div>
              <Label className="font-sans text-base font-medium">Enable Song Requests</Label>
              <p className="text-sm text-muted-foreground mt-0.5">Allow guests to search and submit songs. Turn off during the reception.</p>
            </div>
            <Switch 
              checked={settings?.songRequestsEnabled ?? true} 
              onCheckedChange={handleToggleSongRequests}
            />
          </div>
        </CardContent>
      </Card>

      <div>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-px flex-1 bg-border" />
          <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
            Private Messages
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>
        {entriesLoading ? (
          <div className="text-center py-10 font-sans text-sm text-muted-foreground">Loading entries...</div>
        ) : entries && entries.length > 0 ? (
          <div className="grid gap-5">
            {entries.map(entry => (
              <Card key={entry.id} className="border-border bg-card">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4 border-b border-border pb-4">
                    <span className="font-serif font-semibold text-lg text-foreground">{entry.guestName}</span>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-sans">
                      {format(new Date(entry.createdAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <p className="font-serif text-lg leading-relaxed whitespace-pre-wrap text-foreground/80">
                    {entry.message}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground border border-dashed border-foreground/15 rounded-lg font-sans text-sm">
            No guest messages yet.
          </div>
        )}
      </div>
    </div>
  );
}
