import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Mail, Loader2, ArrowLeft, KeyRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.endsWith("@istanbularel.edu.tr") && !email.endsWith("@arel.edu.tr")) {
      toast({
        title: "Hata",
        description: "Sadece Arel mail adresleri için şifre sıfırlanabilir.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(`${apiUrl}/api/auth/forgot-password`, { email });
      toast({ description: "Eğer e-posta kayıtlıysa kod gönderildi. Mailini kontrol et." });
      navigate("/sifre-yenile", { state: { email } });
    } catch (error: any) {
      toast({
        description: error.response?.data?.error || "İşlem başarısız.",
        variant: "destructive",
      });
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
          <h1 className="font-display text-2xl font-bold text-foreground">Şifremi Unuttum</h1>
          <p className="text-muted-foreground text-sm mt-2">
            E-posta adresini gir, sana sıfırlama kodu gönderelim
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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

          <Button variant="hero" className="w-full py-6 font-bold" type="submit" disabled={isLoading}>
            {isLoading ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Gönderiliyor...</>
            ) : (
              "Kod Gönder"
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