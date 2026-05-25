import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";

export function LandingNav() {
  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
      className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50 transition-colors duration-500"
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-4 md:px-6">
        
        {/* Logo Kısmı */}
        <Link to="/" className="flex items-center gap-2 md:gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-primary/40">
            <Heart className="w-5 h-5 text-white origin-center transition-colors duration-300 group-hover:text-red-300 group-hover:animate-heartbeat" />
          </div>
          <span className="font-display font-bold text-xl md:text-2xl text-foreground transition-colors duration-300 group-hover:text-primary">
            KampüsDestek
          </span>
        </Link>

        {/* Butonlar ve Tema Şalteri */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobilde ekranı daraltmamak için Giriş Yap butonunu sadece sm (tablet/pc) ve üzeri ekranlarda gösteriyoruz */}
          <Button variant="hero-outline" size="lg" className="hidden sm:inline-flex group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1 transition-all" asChild>
            <Link to="/giris">Giriş Yap</Link>
          </Button>
          
          <Button variant="hero" size="lg" className="group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1 transition-all" asChild>
            <Link to="/kayit">Kayıt Ol</Link>
          </Button>
          
          {/* ThemeToggle butonu */}
          <div className="hover:-translate-y-1 transition-transform">
            <ThemeToggle />
          </div>
        </div>

      </div>
    </motion.nav>
  );
}