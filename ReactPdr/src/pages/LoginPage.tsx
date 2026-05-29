import axios from 'axios';
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { toast } = useToast();

const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.endsWith("@istanbularel.edu.tr") && !email.endsWith("@arel.edu.tr")) {
      toast({ title: "Hata", description: "Sadece @istanbularel.edu.tr veya @arel.edu.tr uzantılı mail adresleri ile giriş yapabilirsiniz.", variant: "destructive" });
      return;
    }

    setIsLoading(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      
      const response = await axios.post(`${apiUrl}/api/auth/login`, {
        email: email,
        password: password
      });

      const { token, role, department, user_id } = response.data;

      localStorage.setItem("token", token);
      if (role) localStorage.setItem("userRole", role);
      if (department) localStorage.setItem("userDepartment", department);
      if (user_id) localStorage.setItem("user_id", user_id); // Kimlik gizleme güvenliği için user_id'yi de ekledim

      toast({ title: "Giriş Başarılı", description: "Hoş geldin!", variant: "default" });

      // 🚀 ROL BAZLI YÖNLENDİRME (DÜZELTİLEN KISIM)
      if (role === "admin") {
        navigate("/admin-dashboard");
      } else if (role === "pdr_uzmani") {
        navigate("/pdr-dashboard");
      } else {
        navigate("/dashboard");
      }

    } catch (error: any) {
      console.error("Giriş hatası:", error);

      // Email doğrulanmamış: verify sayfasına yönlendir
      if (error.response?.data?.requires_verification) {
        toast({
          title: "E-posta Doğrulanmamış",
          description: "Hesabını aktive etmek için mailine gelen kodu gir.",
        });
        navigate("/email-dogrula", { state: { email } });
        return;
      }

      const errorMessage = error.response?.data?.error || error.response?.data?.message || "E-posta veya şifre hatalı!";
      toast({ title: "Giriş Başarısız", description: errorMessage, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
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
                disabled={isLoading}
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
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                disabled={isLoading}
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

          <Button variant="hero" className="w-full py-6" type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Giriş Yapılıyor...
              </>
            ) : (
              "Giriş Yap"
            )}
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