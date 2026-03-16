import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";


export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.endsWith("@istanbularel.edu.tr")) {
      toast({ title: "Hata", description: "Sadece @istanbularel.edu.tr uzantılı mail adresleri ile giriş yapabilirsiniz.", variant: "destructive" });
      return;
    }
    // Mock login - navigate to dashboard
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center px-4">
      <motion.div
        className="w-full max-w-md glass-card rounded-2xl p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-8">
        <Link to="/" className="flex items-center justify-center gap-2 mb-6 mx-auto w-fit group">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/40">
        <Heart className="w-5 h-5 text-primary-foreground origin-center transition-colors duration-300 group-hover:text-red-300 group-hover:animate-heartbeat" />
        </div>
        <span className="font-display font-bold text-2xl text-foreground transition-colors duration-300 group-hover:text-primary">
         KampüsDestek
        </span>
        </Link>
       
          <h1 className="font-display text-2xl font-bold text-foreground">Giriş Yap</h1>
          <p className="text-muted-foreground text-sm mt-2">Arel Mail adresinle giriş yap</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">E-posta</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="ornek@istanbularel.edu.tr"
                className="pl-10 rounded-xl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Şifre</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                className="pl-10 pr-10 rounded-xl"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link to="/sifre-sifirla" className="text-sm text-primary hover:underline">
              Şifremi Unuttum
            </Link>
          </div>

          <Button variant="hero" className="w-full py-6" type="submit">
            Giriş Yap
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Hesabın yok mu?{" "}
          <Link to="/kayit" className="text-primary font-semibold hover:underline">
            Kayıt Ol
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
