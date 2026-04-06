import { useEffect, useState } from "react";
import { Auth } from "@/pages/Auth";
import { getAuthState } from "@/lib/auth";
import { Header } from "@/components/layout/Header";
import { motion, AnimatePresence } from "framer-motion";

export const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const { isAuthenticated: isAuth } = getAuthState();
    setIsAuthenticated(isAuth);
    setIsLoading(false);
  }, []);

  if (isLoading) return <div className="min-h-screen bg-background" />;

  if (!isAuthenticated) {
    return <Auth onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background relative selection:bg-primary/20">
      <Header />
      <AnimatePresence mode="wait">
        <motion.main 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.5 }}
          className="flex-1 pt-24 pb-20 md:pb-0 px-4 md:px-8 max-w-5xl mx-auto w-full"
        >
          {children}
        </motion.main>
      </AnimatePresence>
    </div>
  );
};
