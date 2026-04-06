import { getAuthState } from "@/lib/auth";
import { Monogram } from "@/components/ui/Monogram";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Camera, Music, Gift, Info, Book } from "lucide-react";

const quickLinks = [
  { href: "/info", label: "Information", sub: "Timings, menu & venue", icon: Info },
  { href: "/photos", label: "Photo Gallery", sub: "Share your moments", icon: Camera },
  { href: "/songs", label: "Song Requests", sub: "Suggest a track", icon: Music },
  { href: "/gift", label: "Give a Gift", sub: "For our adventures", icon: Gift },
  { href: "/notebook", label: "Leave a Note", sub: "Private message for us", icon: Book },
];

export default function Home() {
  const { guestName } = getAuthState();

  return (
    <div className="flex flex-col items-center text-center space-y-14 py-10">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="flex flex-col items-center"
      >
        <Monogram width={180} height={180} className="text-primary mx-auto mb-6" />
        <h1 className="text-5xl md:text-7xl font-serif text-foreground mb-3">Oran & Kayleigh</h1>
        <p className="font-serif italic text-muted-foreground text-xl">are getting married</p>
        <div className="mt-5 space-y-1">
          <p className="font-sans tracking-[0.25em] uppercase text-primary text-base">
            7th November 2026
          </p>
          <p className="font-serif italic text-muted-foreground text-sm">
            Whirlow Brook Hall, Sheffield
          </p>
        </div>
      </motion.div>

      {/* Welcome card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.8 }}
        className="max-w-lg w-full bg-white/60 backdrop-blur-sm p-8 rounded-2xl border border-primary/20 shadow-sm"
      >
        <p className="font-serif text-2xl text-foreground mb-3">
          Welcome, {guestName}.
        </p>
        <p className="font-serif text-muted-foreground leading-relaxed">
          We are so glad to have you here to celebrate with us.
          Use this app to find all the information you need about the day,
          share your photos, suggest songs for our DJ, and leave us a private note.
        </p>
      </motion.div>

      {/* Quick links */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8 }}
        className="w-full max-w-2xl grid grid-cols-2 md:grid-cols-3 gap-3"
      >
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex flex-col items-center gap-2 p-5 bg-white/50 hover:bg-white/80 border border-primary/15 hover:border-primary/35 rounded-xl transition-all group text-center"
            data-testid={`link-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <link.icon size={22} className="text-primary/60 group-hover:text-primary transition-colors" />
            <span className="font-serif text-base text-foreground">{link.label}</span>
            <span className="text-xs text-muted-foreground italic">{link.sub}</span>
          </Link>
        ))}
      </motion.div>

      {/* Access codes */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="w-full max-w-lg pt-10 border-t border-primary/10 mt-10"
      >
        <p className="font-sans uppercase tracking-[0.2em] text-xs text-muted-foreground mb-4">
          Access Codes
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center text-sm">
          <div className="bg-white/50 border border-primary/10 rounded-lg p-3 px-5 font-mono text-muted-foreground">
            <span className="text-xs uppercase tracking-widest text-primary/50 block mb-1">Guest</span>
            ORANKAYLEIGH2025
          </div>
          <div className="bg-white/50 border border-primary/10 rounded-lg p-3 px-5 font-mono text-muted-foreground">
            <span className="text-xs uppercase tracking-widest text-primary/50 block mb-1">Admin</span>
            WEDDING_ADMIN_2025
          </div>
        </div>
      </motion.div>
    </div>
  );
}
