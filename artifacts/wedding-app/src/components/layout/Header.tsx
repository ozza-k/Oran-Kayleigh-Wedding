import { Link, useLocation } from "wouter";
import { Monogram } from "@/components/ui/Monogram";
import { getAuthState, clearAuthState } from "@/lib/auth";
import { Home, Info, Camera, Music, Gift, Book, Settings, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const Header = () => {
  const [location] = useLocation();
  const { role } = getAuthState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    clearAuthState();
    window.location.reload();
  };

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/info", label: "Info", icon: Info },
    { href: "/photos", label: "Photos", icon: Camera },
    { href: "/songs", label: "Songs", icon: Music },
    { href: "/gift", label: "Gift", icon: Gift },
    { href: "/notebook", label: "Notebook", icon: Book },
  ];

  if (role === "admin") {
    navItems.push({ href: "/admin", label: "Admin", icon: Settings });
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-primary/10">
        <div className="max-w-5xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Monogram width={40} height={40} className="text-primary" />
            <span className="font-serif text-xl hidden sm:inline-block">O & K</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "font-sans text-sm tracking-wide uppercase transition-colors hover:text-primary",
                  location === item.href ? "text-primary border-b border-primary" : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
            <button 
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive transition-colors ml-4"
              title="Log out"
            >
              <LogOut size={18} />
            </button>
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 right-0 bg-background border-b border-primary/10 p-4 shadow-lg flex flex-col gap-4">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg font-serif text-lg",
                  location === item.href ? "bg-primary/10 text-primary" : "text-foreground"
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                <item.icon size={20} className={location === item.href ? "text-primary" : "text-muted-foreground"} />
                {item.label}
              </Link>
            ))}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 p-3 text-destructive font-serif text-lg mt-4 border-t border-border"
            >
              <LogOut size={20} />
              Log out
            </button>
          </div>
        )}
      </header>

      {/* Mobile Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-primary/10 flex justify-around p-2 pb-safe z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {navItems.slice(0, 5).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center p-2 rounded-lg gap-1",
              location === item.href ? "text-primary" : "text-muted-foreground"
            )}
          >
            <item.icon size={20} />
            <span className="text-[10px] uppercase tracking-wider">{item.label}</span>
          </Link>
        ))}
      </div>
    </>
  );
};
