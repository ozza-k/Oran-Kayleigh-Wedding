import { useState, useEffect, useRef } from "react";
import { 
  useListGuestbookEntries, 
  useCreateGuestbookEntry, 
  useUpdateGuestbookEntry,
  getListGuestbookEntriesQueryKey
} from "@workspace/api-client-react";
import { getAuthState } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { BookOpen } from "lucide-react";

export default function Notebook() {
  const { guestName } = getAuthState();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: entries, isLoading } = useListGuestbookEntries(
    { guestName: guestName || undefined, isAdmin: false },
    { query: { enabled: !!guestName, queryKey: getListGuestbookEntriesQueryKey({ guestName: guestName || undefined, isAdmin: false }) } }
  );

  const existingEntry = entries?.[0];

  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const initialized = useRef(false);

  const createEntry = useCreateGuestbookEntry();
  const updateEntry = useUpdateGuestbookEntry();

  useEffect(() => {
    if (existingEntry && !initialized.current) {
      setMessage(existingEntry.message);
      initialized.current = true;
    }
  }, [existingEntry]);

  const handleSave = async () => {
    if (!guestName || !message.trim()) return;

    setIsSaving(true);
    try {
      if (existingEntry) {
        await updateEntry.mutateAsync({
          id: existingEntry.id,
          data: { guestName, message }
        });
      } else {
        await createEntry.mutateAsync({
          data: { guestName, message }
        });
      }
      
      queryClient.invalidateQueries({ queryKey: getListGuestbookEntriesQueryKey({ guestName, isAdmin: false }) });
      toast({ title: "Saved", description: "Your private message to the couple has been saved." });
    } catch (err) {
      toast({ title: "Error", description: "Could not save your message.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="py-20 text-center font-serif">Opening notebook...</div>;

  return (
    <div className="max-w-3xl mx-auto py-12">
      <div className="text-center mb-10">
        <BookOpen className="mx-auto text-primary w-12 h-12 mb-4 opacity-70" />
        <h1 className="text-4xl font-serif mb-4 text-foreground">Your Private Message</h1>
        <p className="text-muted-foreground font-serif text-lg leading-relaxed max-w-xl mx-auto">
          Leave a personal message for Oran and Kayleigh. Your message is entirely private — only you can see it, and the couple will read it after the wedding.
        </p>
      </div>

      <Card className="border-primary/20 bg-[#fdfbf7] shadow-xl relative overflow-hidden">
        {/* Notebook paper lines effect */}
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, rgba(201,168,76,0.1) 31px, rgba(201,168,76,0.1) 32px)', backgroundPositionY: '40px' }} />
        
        <CardContent className="p-8 md:p-12 relative z-10">
          <h3 className="font-serif text-2xl mb-8 text-foreground/80">Dear Oran & Kayleigh,</h3>
          
          <Textarea 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your wishes, advice, or memories here..."
            className="min-h-[300px] bg-transparent border-0 focus-visible:ring-0 text-xl font-serif leading-[32px] p-0 resize-none text-foreground placeholder:text-muted-foreground/40"
          />
          
          <div className="mt-8 flex justify-between items-center border-t border-primary/10 pt-6">
            <span className="font-serif text-xl text-primary/80">Love, {guestName}</span>
            <Button 
              onClick={handleSave} 
              disabled={isSaving || !message.trim() || message === existingEntry?.message}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-serif px-8"
            >
              {isSaving ? "Saving..." : existingEntry ? "Update Message" : "Seal Message"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
