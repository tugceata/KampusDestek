import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Mail, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Email state'ten gelir (RegisterPage'den) ya da kullanıcı manuel girer
  const initialEmail = (location.state as any)?.email || "";
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast({ description: "Lütfen 6 haneli kodu girin.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(`${apiUrl}/api/auth/verify-email`, { email, code });
      toast({ title: "Doğrulandı! 🎉", description: "Artık giriş yapabilirsin." });
      navigate("/giris");
    } catch (error: any) {
      toast({
        title: "Doğrulama Başarısız",
        description: error.response?.data?.error || "Kod yanlış veya süresi dolmuş.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast({ description: "Önce e-posta adresinizi girin.", variant: "destructive" });
      return;
    }
    setIsResending(true);
    try {
      await axios.post(`${apiUrl}/api/auth/resend-verification`, { email });
      toast({ description: "Yeni kod gönderildi. Mailini kontrol et." });
      setResendCooldown(120); // 2 dk
    } catch (error: any) {
      const status = error.response?.status;
      if (status === 429) {
        const retry = error.response?.data?.retry_after_seconds || 120;
        setResendCooldown(retry);
        toast({
          description: `Çok sık talep ettin. ${retry} saniye sonra tekrar dene.`,
          variant: "destructive",
        });
      } else {
        toast({
          description: error.response?.data?.error || "Kod gönderilemedi.",
          variant: "destructive",
        });
      }
    } finally {
      setIsResending(false);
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
            <CheckCircle2 className="w-7 h-7 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">E-postanı Doğrula</h1>
          <p className="text-muted-foreground text-sm mt-2">
            {email ? (
              <>
                <span className="font-semibold text-foreground">{email}</span>
                <br />adresine 6 haneli kod gönderdik
              </>
            ) : (
              "E-posta adresine gelen 6 haneli kodu gir"
            )}
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-5">
          {!initialEmail && (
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
          )}

          <div className="space-y-2">
            <Label htmlFor="code">Doğrulama Kodu</Label>
            <Input
              id="code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              className="rounded-xl text-center text-3xl font-bold tracking-[0.8em] font-mono h-16"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              autoFocus
              disabled={isLoading}
            />
          </div>

          <Button variant="hero" className="w-full py-6 font-bold" type="submit" disabled={isLoading || code.length !== 6}>
            {isLoading ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Doğrulanıyor...</>
            ) : (
              "Doğrula"
            )}
          </Button>
        </form>

        <div className="text-center text-sm text-muted-foreground mt-6 space-y-3">
          <p>
            Kod gelmedi mi?{" "}
            <button
              onClick={handleResend}
              disabled={isResending || resendCooldown > 0}
              className="text-primary font-semibold hover:underline disabled:opacity-50 disabled:no-underline"
            >
              {isResending
                ? "Gönderiliyor..."
                : resendCooldown > 0
                  ? `Tekrar gönder (${resendCooldown}s)`
                  : "Tekrar gönder"}
            </button>
          </p>
          <Link to="/giris" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
            <ArrowLeft className="w-3 h-3" /> Giriş sayfasına dön
          </Link>
        </div>
      </motion.div>
    </div>
  );
}