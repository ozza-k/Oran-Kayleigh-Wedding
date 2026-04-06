import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function Gift() {
  const [amount, setAmount] = useState<string>("");
  const presets = [10, 25, 50, 100];

  const handlePresetClick = (val: number) => {
    setAmount(val.toString());
  };

  const handleDonate = () => {
    if (!amount || isNaN(Number(amount))) return;
    
    const url = `https://www.paypal.com/donate/?business=orankayleigh@example.com&amount=${amount}&currency_code=GBP&item_name=Wedding+Gift+for+Oran+%26+Kayleigh`;
    window.open(url, "_blank");
  };

  return (
    <div className="max-w-2xl mx-auto py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <Heart className="mx-auto text-secondary fill-secondary/20 w-12 h-12 mb-6" />
        <h1 className="text-4xl font-serif mb-6 text-foreground">Give a Gift</h1>
        <p className="text-lg text-muted-foreground font-serif leading-relaxed px-4">
          Your presence is our greatest gift, but if you'd like to contribute to our future adventures together, we would be forever grateful.
        </p>
      </motion.div>

      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl p-6 md:p-10 text-center">
        <CardContent className="space-y-8">
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {presets.map((preset) => (
              <Button
                key={preset}
                type="button"
                variant={amount === preset.toString() ? "default" : "outline"}
                onClick={() => handlePresetClick(preset)}
                className={`h-14 font-serif text-lg ${amount === preset.toString() ? 'bg-primary text-white' : 'border-primary/30 text-primary hover:bg-primary/5'}`}
              >
                £{preset}
              </Button>
            ))}
          </div>

          <div className="relative max-w-xs mx-auto">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground font-serif">£</span>
            <Input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Other amount"
              className="h-16 pl-10 text-xl font-serif bg-white/50 border-primary/30 text-center focus-visible:ring-primary"
            />
          </div>

          <Button 
            onClick={handleDonate}
            disabled={!amount || isNaN(Number(amount)) || Number(amount) <= 0}
            className="w-full md:w-auto md:px-12 h-14 bg-[#0070BA] hover:bg-[#003087] text-white font-sans font-bold tracking-wide text-lg rounded-full"
          >
            Give with PayPal
          </Button>

          <p className="text-sm text-muted-foreground/70 font-sans tracking-wide">
            Payments are processed securely via PayPal
          </p>

        </CardContent>
      </Card>
      
      <div className="mt-16 text-center text-primary opacity-30">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" className="mx-auto">
          <path d="M12 21C12 21 4 14 4 8C4 4.5 7 2 10 2C11.5 2 12 3 12 3C12 3 12.5 2 14 2C17 2 20 4.5 20 8C20 14 12 21 12 21Z" fill="currentColor"/>
        </svg>
      </div>
    </div>
  );
}
