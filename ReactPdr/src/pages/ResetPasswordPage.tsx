import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Lock, Eye, EyeOff, Loader2, ArrowLeft, KeyRound } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const initialEmail = (location.state as any)?.email || "";
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (code.length !== 6) {
      toast({ description: "Lütfen 6 haneli kodu girin.", variant: "destructive" });
      return;
    }
    if (newPassword.length < 8) {
      toast({ description: "Şifre en az 8 karakter olmalıdır.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(`${apiUrl}/api/auth/reset-password`, {
        email,
        code,
        new_password: newPassword,
      });
      toast({
        title: "Şifre Güncellendi! 🎉",
        description: "Yeni şifrenle giriş yapabilirsin.",
      });
      navigate("/giris");
    } catch (error: any) {
      toast({
        title: "Hata",
        description: error.response?.data?.error || "Şifre güncellenemedi.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center px-4 py-8">
      <motion.div
        className="w-full max-w-md glass-card rounded-2xl p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-6">
          <Link to="/" className="flex items-center justify-center gap-2 mb-6 mx-auto w-fit group">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/40">
              <Heart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-2xl text-foreground">KampüsDestek</span>
          </Link>

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-3">
            <KeyRound className="w-7 h-7 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">Yeni Şifre Belirle</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Mailine gelen kodu ve yeni şifreni gir
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!initialEmail && (
            <div className="space-y-2">
              <Label htmlFor="email">E-posta</Label>
              <Input
                id="email"
                type="email"
                placeholder="ornek@istanbularel.edu.tr"
                className="rounded-xl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="code">Doğrulama Kodu</Label>
            <Input
              id="code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              className="rounded-xl text-center text-2xl font-bold tracking-[0.5em] font-mono h-14"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password">Yeni Şifre</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="new-password"
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                className="pl-10 pr-10 rounded-xl"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">En az 8 karakter</p>
          </div>

          <Button variant="hero" className="w-full py-6 font-bold" type="submit" disabled={isLoading}>
            {isLoading ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Güncelleniyor...</>
            ) : (
              "Şifreyi Güncelle"
            )}
          </Button>
        </form>

        <Link to="/giris" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mt-6 mx-auto w-fit">
          <ArrowLeft className="w-3 h-3" /> Giriş sayfasına dön
        </Link>
      </motion.div>
    </div>
  );
}