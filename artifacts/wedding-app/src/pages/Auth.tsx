import { useState, useEffect } from "react";
import { useVerifyPasscode } from "@workspace/api-client-react";
import { setAuthState, getAuthState } from "@/lib/auth";
import { Monogram } from "@/components/ui/Monogram";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

export const Auth = ({ onAuthenticated }: { onAuthenticated: () => void }) => {
  const [step, setStep] = useState<"passcode" | "name">("passcode");
  const [passcode, setPasscode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState<"guest" | "admin" | null>(null);

  const verifyPasscode = useVerifyPasscode();

  useEffect(() => {
    const { isAuthenticated } = getAuthState();
    if (isAuthenticated) {
      onAuthenticated();
    }
  }, [onAuthenticated]);

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!passcode.trim()) {
      setError("Please enter the passcode");
      return;
    }

    verifyPasscode.mutate(
      { data: { passcode: passcode.trim() } },
      {
        onSuccess: (res) => {
          if (res.valid) {
            setRole(res.role as "guest" | "admin");
            setStep("name");
          } else {
            setError("Incorrect passcode");
          }
        },
        onError: () => {
          setError("Failed to verify passcode");
        },
      }
    );
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }
    
    if (role) {
      setAuthState(name.trim(), role);
      onAuthenticated();
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNMODgzN0QiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMTIgMmMyLjY3IDIgMy44OSAzLjMzIDUgOGExMC4zOSAxMC4zOSAwIDAgMCAxMCAxMGMtMi42Ny0yLTMuODktMy4zMy01LThhMTAuMzkgMTAuMzkgMCAwIDAtMTAtdiIvPjwvc3ZnPg==')] bg-repeat" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md bg-card/80 backdrop-blur-sm p-8 md:p-12 rounded-xl border border-primary/20 shadow-xl text-center relative z-10"
      >
        <Monogram className="w-24 h-24 mx-auto text-primary mb-8" />
        
        <h1 className="text-3xl md:text-4xl font-serif text-foreground mb-2">Oran & Kayleigh</h1>
        <p className="text-muted-foreground font-sans text-lg mb-8 italic">7th November 2026</p>

        {step === "passcode" ? (
          <form onSubmit={handlePasscodeSubmit} className="space-y-6">
            <p className="text-sm text-foreground/80">Please enter your guest passcode to enter.</p>
            <div>
              <Input
                type="password"
                placeholder="Passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="text-center bg-background/50 border-primary/30 focus-visible:ring-primary h-12"
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg font-serif"
              disabled={verifyPasscode.isPending}
            >
              {verifyPasscode.isPending ? "Entering..." : "Enter"}
            </Button>
          </form>
        ) : (
          <motion.form 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={handleNameSubmit} 
            className="space-y-6"
          >
            <p className="text-sm text-foreground/80">Welcome. Please tell us your name as it appears on your invitation.</p>
            <div>
              <Input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-center bg-background/50 border-primary/30 focus-visible:ring-primary h-12"
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg font-serif"
            >
              Continue
            </Button>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
};
