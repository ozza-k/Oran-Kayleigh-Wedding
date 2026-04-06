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
        <Card className="bg-card border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-sans uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <BookOpen size={16} /> Guestbook Messages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-serif text-primary">{entries?.length || 0}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-sans uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Camera size={16} /> Photos Shared
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-serif text-primary">{photos?.length || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-card border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-sans uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Music size={16} /> Song Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-serif text-primary">{songs?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-12 border-primary/20">
        <CardHeader>
          <CardTitle className="font-serif text-xl">App Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 border rounded-lg border-primary/10 bg-background/50">
            <div>
              <Label className="font-serif text-lg">Enable Song Requests</Label>
              <p className="text-sm text-muted-foreground">Allow guests to search and submit songs. Turn off during the reception.</p>
            </div>
            <Switch 
              checked={settings?.songRequestsEnabled ?? true} 
              onCheckedChange={handleToggleSongRequests}
            />
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-serif mb-6 text-foreground">All Guestbook Messages (Private to you)</h2>
        {entriesLoading ? (
          <div className="text-center py-10 font-serif">Loading entries...</div>
        ) : entries && entries.length > 0 ? (
          <div className="grid gap-6">
            {entries.map(entry => (
              <Card key={entry.id} className="border-primary/20 bg-[#fdfbf7]">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4 border-b border-primary/10 pb-4">
                    <span className="font-serif font-bold text-lg">{entry.guestName}</span>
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
          <div className="text-center py-20 text-muted-foreground border border-dashed border-primary/20 rounded-xl font-serif">
            No guest messages yet.
          </div>
        )}
      </div>
    </div>
  );
}
