import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle"

export function LandingNav() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 group">
         <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-primary/40">
         <Heart className="w-5 h-5 text-white origin-center transition-colors duration-300 group-hover:text-red-300 group-hover:animate-heartbeat" />
        </div>
        <span className="font-display font-bold text-xl text-foreground transition-colors duration-300 group-hover:text-primary">
        KampüsDestek
        </span>
        </Link>
        <div className="flex items-center gap-3">
          <Button variant="hero-outline" size="lg" className="group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1" asChild>
              <Link to="/giris">Giriş Yap</Link>
            </Button>
          <Button variant="hero" size="lg" className="group hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1" asChild>
            <Link to="/kayit">Kayıt Ol</Link>
          </Button>
          <Button variant="hero-outline" size="lg" className="group hover:border-primary/50 hover:bg-primary/5 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1" asChild>
            <ThemeToggle />
          </Button>
        </div>
      </div>
    </nav>
  );
}
