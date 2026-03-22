import axios from 'axios';
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Heart, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react"; // Loader2 eklendi
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const departments = [
  "Bilgisayar Mühendisliği",
  "Psikoloji",
  "Hemşirelik",
  "İşletme",
  "Hukuk",
  "Mimarlık",
  "Tıp",
  "İletişim",
  "Mühendislik",
  "Diğer",
];

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    

    if (!email.endsWith("@istanbularel.edu.tr")) {
      toast({ title: "Hata", description: "Sadece @istanbularel.edu.tr uzantılı mail adresleri ile kayıt olabilirsiniz.", variant: "destructive" });
      return;
    }
    if (!department || !year) {
      toast({ title: "Hata", description: "Lütfen tüm alanları (Bölüm ve Sınıf) doldurun.", variant: "destructive" });
      return;
    }

    setIsLoading(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const response = await axios.post(`${apiUrl}/api/auth/register`, {
        email: email,
        password: password,
        department: department,
        year: year,
      });

      console.log("Backend'den Gelen Cevap:", response.data);

      toast({ 
        title: "Kayıt Başarılı! 🎉", 
        description: "Hesabın başarıyla oluşturuldu. Şimdi giriş yapabilirsin.", 
        variant: "default" 
      });

      navigate("/giris"); 

    } catch (error: any) {
      console.error("Kayıt hatası:", error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || "Kayıt olurken bir sorun oluştu.";
      
      toast({ 
        title: "Kayıt Başarısız", 
        description: errorMessage, 
        variant: "destructive" 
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
        <div className="text-center mb-8">
          <Link to="/" className="flex items-center justify-center gap-2 mb-6 mx-auto w-fit group">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/40">
              <Heart className="w-5 h-5 text-primary-foreground origin-center transition-colors duration-300 group-hover:text-red-300 group-hover:animate-heartbeat" />
            </div>
            <span className="font-display font-bold text-2xl text-foreground transition-colors duration-300 group-hover:text-primary">
             KampüsDestek
            </span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-foreground">Kayıt Ol</h1>
          <p className="text-muted-foreground text-sm mt-2">Anonim profilini oluştur</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Arel E-posta</Label>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Bölüm</Label>
              <Select value={department} onValueChange={setDepartment} disabled={isLoading}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Seçiniz" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Sınıf</Label>
              <Select value={year} onValueChange={setYear} disabled={isLoading}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Seçiniz" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4].map((y) => (
                    <SelectItem key={y} value={String(y)}>{y}. Sınıf</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reg-password">Şifre</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="reg-password"
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                className="pl-10 pr-10 rounded-xl"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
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

          <p className="text-xs text-muted-foreground text-center">
            🔒 E-posta adresin hiçbir yerde gösterilmeyecek. Kimliğin tamamen anonim kalacak.
          </p>

          <Button variant="hero" className="w-full py-6 font-bold" type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Hesap Oluşturuluyor...
              </>
            ) : (
              "Kayıt Ol"
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Zaten hesabın var mı?{" "}
          <Link to="/giris" className="text-primary font-semibold hover:underline">
            Giriş Yap
          </Link>
        </p>
      </motion.div>
    </div>
  );
}