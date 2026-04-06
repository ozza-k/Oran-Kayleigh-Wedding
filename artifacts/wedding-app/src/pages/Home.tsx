import { getAuthState } from "@/lib/auth";
import { Monogram } from "@/components/ui/Monogram";
import { motion } from "framer-motion";
import { Link } from "wouter";

export default function Home() {
  const { guestName } = getAuthState();

  return (
    <div className="flex flex-col items-center text-center space-y-16 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <Monogram width={200} height={200} className="text-primary mx-auto mb-8" />
        <h1 className="text-5xl md:text-7xl font-serif text-foreground mb-4">Oran & Kayleigh</h1>
        <p className="text-xl md:text-2xl font-serif italic text-muted-foreground">Are getting married</p>
        <p className="text-lg md:text-xl font-sans tracking-[0.2em] uppercase mt-6 text-primary">6th June 2025</p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="max-w-xl mx-auto space-y-6 bg-white/50 backdrop-blur-sm p-8 rounded-2xl border border-primary/20"
      >
        <p className="text-xl font-serif text-foreground">Welcome, {guestName}.</p>
        <p className="text-muted-foreground leading-relaxed">
          We are so thrilled to share our special day with you. This app is your guide to our wedding. 
          Here you'll find the schedule, menus, and places to share photos and messages with us.
        </p>
        <div className="pt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/info" className="p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-colors border border-primary/10 flex flex-col items-center gap-2">
            <span className="font-serif">Info Hub</span>
          </Link>
          <Link href="/photos" className="p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-colors border border-primary/10 flex flex-col items-center gap-2">
            <span className="font-serif">Photos</span>
          </Link>
          <Link href="/songs" className="p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-colors border border-primary/10 flex flex-col items-center gap-2">
            <span className="font-serif">Songs</span>
          </Link>
          <Link href="/gift" className="p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-colors border border-primary/10 flex flex-col items-center gap-2">
            <span className="font-serif">Gift</span>
          </Link>
        </div>
      </motion.div>

      <div className="pt-24 pb-12 w-full text-center border-t border-primary/10 mt-24">
        <h3 className="font-serif text-lg mb-4 text-muted-foreground">Access Codes</h3>
        <div className="flex flex-col md:flex-row gap-4 justify-center text-sm font-mono text-muted-foreground">
          <div className="bg-white/40 p-4 rounded border border-primary/10">Guest: ORANKAYLEIGH2025</div>
          <div className="bg-white/40 p-4 rounded border border-primary/10">Admin: WEDDING_ADMIN_2025</div>
        </div>
      </div>
    </div>
  );
}
