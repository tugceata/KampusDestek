import axios from 'axios';
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Heart, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react"; 
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const departments = [
    "Bilgisayar Mühendisliği",
    "Bilgisayar Mühendisliği (İngilizce)",
    "Yazılım Mühendisliği",
    "Elektrik-Elektronik Mühendisliği",
    "Elektrik-Elektronik Mühendisliği (İngilizce)",
    "Biyomedikal Mühendisliği",
    "Endüstri Mühendisliği (İngilizce)",
    "İnşaat Mühendisliği",
    "Makine Mühendisliği",
    "Mimarlık",
    "İç Mimarlık",
    "Psikoloji",
    "Sosyoloji",
    "Türk Dili ve Edebiyatı",
    "İngiliz Dili ve Edebiyatı",
    "İngilizce Mütercim ve Tercümanlık",
    "Moleküler Biyoloji ve Genetik (İngilizce)",
    "Bilgi Güvenliği Teknolojisi",
    "İşletme",
    "İşletme (İngilizce)",
    "Finans ve Bankacılık",
    "Muhasebe ve Finans Yönetimi",
    "Lojistik Yönetimi",
    "Havacılık Yönetimi",
    "Uluslararası İlişkiler",
    "Uluslararası İlişkiler (İngilizce)",
    "Uluslararası Ticaret ve Finansman (İngilizce)",
    "Siyaset Bilimi ve Kamu Yönetimi",
    "Yönetim Bilişim Sistemleri",
    "Gazetecilik",
    "Halkla İlişkiler ve Reklamcılık",
    "Sinema ve Televizyon",
    "Yeni Medya ve İletişim",
    "Görsel İletişim Tasarımı",
    "Grafik Tasarımı",
    "Çizgi Film ve Animasyon",
    "Gastronomi ve Mutfak Sanatları",
    "Hemşirelik",
    "Fizyoterapi ve Rehabilitasyon",
    "Beslenme ve Diyetetik",
    "Çocuk Gelişimi",
    "Sağlık Yönetimi",
    "Sosyal Hizmet",
    "Tıp",
    "MYO - Ağız ve Diş Sağlığı",
    "MYO - Anestezi",
    "MYO - Aşçılık",
    "MYO - Bankacılık ve Sigortacılık",
    "MYO - Bilgisayar Destekli Tasarım ve Animasyon",
    "MYO - Bilgisayar Programcılığı",
    "MYO - Biyomedikal Cihaz Teknolojisi",
    "MYO - CNC Programlama ve Operatörlüğü",
    "MYO - Çocuk Gelişimi",
    "MYO - Dış Ticaret",
    "MYO - Diş Protez Teknolojisi",
    "MYO - Eczane Hizmetleri",
    "MYO - Elektrik Enerjisi Üretim İletim ve Dağıtımı",
    "MYO - Elektronik Teknolojisi",
    "MYO - Fizyoterapi",
    "MYO - Grafik Tasarımı",
    "MYO - İlk ve Acil Yardım",
    "MYO - İmalat Yürütme Sistemleri Operatörlüğü",
    "MYO - İnsan Kaynakları Yönetimi",
    "MYO - İş Sağlığı ve Güvenliği",
    "MYO - İşletme Yönetimi",
    "MYO - Karbon Yönetimi Teknikerliği",
    "MYO - Kurumsal Bilişim Uzmanlığı",
    "MYO - Lojistik",
    "MYO - Mahkeme Büro Hizmetleri",
    "MYO - Mekatronik",
    "MYO - Mimari Restorasyon",
    "MYO - Moda Tasarımı",
    "MYO - Muhasebe ve Vergi Uygulamaları",
    "MYO - Optisyenlik",
    "MYO - Oyun Geliştirme ve Programlama",
    "MYO - Sivil Hava Ulaştırma İşletmeciliği",
    "MYO - Sivil Havacılık Kabin Hizmetleri",
    "MYO - Su ve Atık Yönetimi Teknikerliği",
    "MYO - Tıbbi Dokümantasyon ve Sekreterlik",
    "MYO - Tıbbi Görüntüleme Teknikleri",
    "MYO - Tıbbi Laboratuvar Teknikleri",
    "MYO - Tıbbi Veri İşleme Teknikerliği",
    "MYO - Turist Rehberliği",
    "MYO - Uçak Teknolojisi",
    "MYO - Yapı Tesisat Teknolojisi",
    "MYO - Yaşlı Bakımı",
    "Diğer",
];

const kvkkSections = [
  {
    title: "1. Veri Sorumlusu",
    content: `İstanbul Arel Üniversitesi Bilgisayar Mühendisliği Bölümü bünyesinde geliştirilen KampüsDestek platformu ("Platform"), 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında veri sorumlusu sıfatıyla hareket etmektedir.\n\nVeri Sorumlusu: KampüsDestek Geliştirme Ekibi\nKurum: İstanbul Arel Üniversitesi\nİletişim: kampusdestek@istanbularel.edu.tr`
  },
  {
    title: "2. İşlenen Kişisel Veriler",
    content: `Platform tarafından işlenen kişisel veriler aşağıda kategorize edilmiştir:\n\na) Kimlik Doğrulama Verileri:\n   • E-posta adresi (@istanbularel.edu.tr uzantılı)\n   • Şifre (bcrypt algoritması ile hashlenmiş halde saklanır; düz metin olarak saklanmaz)\n\nb) Profil Verileri:\n   • Bölüm bilgisi\n   • Sınıf bilgisi\n   • Sistem tarafından atanan anonim kullanıcı adı (Kullanıcı_XXXXX)\n\nc) Ruh Sağlığı Verileri (Özel Nitelikli Kişisel Veri):\n   • Günlük ruh hali kayıtları (1-5 arası değer)\n   • Ruh hali notları (kullanıcının isteğe bağlı olarak girdiği metin)\n   • 7+ gün olumsuz mood uyarı kayıtları\n\nd) Platform Kullanım Verileri:\n   • Forum paylaşımları ve yorumları (anonim)\n   • Upvote kayıtları\n   • Şikayet bildirimleri\n   • Kişilik testi sonuçları\n\ne) Teknik Veriler:\n   • JWT token bilgileri (oturum yönetimi)\n   • Erişim logları`
  },
  {
    title: "3. Kişisel Verilerin İşlenme Amaçları",
    content: `Kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:\n\n• Platforma güvenli kayıt ve giriş işlemlerinin gerçekleştirilmesi\n• Anonim akran destek hizmetinin sunulması\n• Ruh hali takibi ve kişiselleştirilmiş önerilerin sağlanması\n• Olumsuz ruh hali tespitinde profesyonel destek yönlendirmesi\n• Forum moderasyonu ve güvenli ortam sağlanması\n• PDR birimi tarafından anonim istatistiksel analizlerin yapılması\n• Platform güvenliğinin ve bütünlüğünün korunması\n• Yasal yükümlülüklerin yerine getirilmesi`
  },
  {
    title: "4. Özel Nitelikli Kişisel Verilerin Korunması",
    content: `Ruh hali kayıtları, KVKK'nın 6. maddesi kapsamında "sağlık verisi" olarak özel nitelikli kişisel veri kategorisindedir. Bu veriler:\n\n• Açık rızanız doğrultusunda işlenmektedir.\n• Üç katmanlı veritabanı mimarisiyle kimlik bilgilerinden fiziksel olarak ayrı tutulmaktadır.\n• Şifrelenmiş bağlantılar üzerinden iletilmektedir.\n• Yalnızca anonim istatistiksel analiz amacıyla PDR birimine sunulmaktadır.\n• Bireysel ruh hali verileri hiçbir koşulda üçüncü kişilerle paylaşılmamaktadır.\n• Yalnızca ciddi güvenlik vakalarında (şiddet tehdidi, intihar riski) admin tarafından, yazılı gerekçe ile ve erişim logu tutularak kimlik bilgisine erişilebilir.`
  },
  {
    title: "5. Anonimlik Mimarisi",
    content: `Platform, kullanıcı gizliliğini en üst düzeyde korumak amacıyla üç katmanlı bir anonimlik mimarisi kullanmaktadır:\n\nKatman 1 — Kimlik Doğrulama (auth_users):\n   E-posta adresi ve hashlenmiş şifre. Yalnızca giriş işlemi için kullanılır.\n\nKatman 2 — Kullanıcı Profili (users):\n   Rol, bölüm ve sınıf bilgileri. Forum ve mood verilerine bu tablo üzerinden bağlanır.\n\nKatman 3 — Anonim Profil (anonymous_profiles):\n   Sistem tarafından atanan anonim kullanıcı adı. Kullanıcı bu adı seçemez veya değiştiremez.\n\nBu yapı sayesinde:\n• Forumda yalnızca bölüm bilgisi görünür; isim, soyisim, e-posta ve sınıf bilgisi görünmez.\n• Veritabanı yöneticisi bile kimlik bilgisini forum paylaşımına doğrudan bağlayamaz.\n• Kimlik erişimi yalnızca admin rolü tarafından, gerekçe belirtilerek ve erişim logu oluşturularak gerçekleştirilebilir.`
  },
  {
    title: "6. Kişisel Verilerin Paylaşılması",
    content: `Kişisel verileriniz aşağıdaki durumlar dışında üçüncü kişilerle paylaşılmaz:\n\n• Yasal zorunluluk halinde yetkili kamu kurum ve kuruluşlarıyla\n• Ciddi güvenlik tehdidi durumunda (şiddet, intihar riski) üniversite PDR birimi ile (yalnızca admin onayı ve erişim logu kaydı ile)\n\nVerileriniz hiçbir koşulda:\n• Reklam veya pazarlama amacıyla kullanılmaz\n• Üçüncü parti şirketlerle paylaşılmaz\n• Yurt dışına aktarılmaz`
  },
  {
    title: "7. Kişisel Verilerin Saklanma Süresi",
    content: `• Kimlik doğrulama verileri: Hesap aktif olduğu sürece\n• Ruh hali kayıtları: Hesap aktif olduğu sürece (kullanıcı tarafından silinebilir)\n• Forum paylaşımları: Kullanıcı silmediği veya moderasyon nedeniyle kaldırılmadığı sürece\n• Erişim logları: 1 yıl\n• Hesap silindiğinde: Tüm kişisel veriler 30 gün içinde kalıcı olarak silinir`
  },
  {
    title: "8. Veri Güvenliği Tedbirleri",
    content: `Kişisel verilerinizin güvenliğini sağlamak amacıyla aşağıdaki teknik ve idari tedbirler uygulanmaktadır:\n\nTeknik Tedbirler:\n• Şifreler bcrypt algoritması ile hashlenmiş olarak saklanır (düz metin saklanmaz)\n• JWT (JSON Web Token) ile stateless kimlik doğrulama (24 saat geçerli)\n• HTTPS üzerinden şifreli veri iletimi\n• Üç katmanlı veritabanı mimarisi ile veri ayrıştırması\n• .env dosyası ile hassas bilgilerin kod tabanından ayrılması\n• Rol bazlı erişim kontrolü (öğrenci, PDR, admin)\n• Otomatik içerik moderasyonu (3+ şikayet ile gizleme)\n• Kimlik erişim loglama sistemi\n\nİdari Tedbirler:\n• Geliştirme ekibinin veri güvenliği farkındalık eğitimi\n• Erişim yetkilerinin minimum yetki prensibiyle düzenlenmesi\n• Admin kimlik erişimlerinde gerekçe zorunluluğu\n• Düzenli güvenlik kontrolleri`
  },
  {
    title: "9. Veri Sahibi Olarak Haklarınız",
    content: `KVKK'nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:\n\na) Kişisel verilerinizin işlenip işlenmediğini öğrenme\nb) Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme\nc) Kişisel verilerinizin işlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme\nd) Yurt içinde veya yurt dışında kişisel verilerinizin aktarıldığı üçüncü kişileri bilme\ne) Kişisel verilerinizin eksik veya yanlış işlenmiş olması hâlinde bunların düzeltilmesini isteme\nf) KVKK'nın 7. maddesinde öngörülen şartlar çerçevesinde kişisel verilerinizin silinmesini veya yok edilmesini isteme\ng) Düzeltme ve silme işlemlerinin, kişisel verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme\nh) İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme\ni) Kişisel verilerinizin kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme\n\nHaklarınızı kullanmak için: kampusdestek@istanbularel.edu.tr`
  },
  {
    title: "10. Açık Rıza",
    content: `KampüsDestek platformuna kayıt olarak:\n\n• Bu aydınlatma metnini okuduğunuzu ve anladığınızı,\n• Kişisel verilerinizin yukarıda belirtilen amaçlarla işlenmesine açık rıza gösterdiğinizi,\n• Özel nitelikli kişisel verileriniz olan ruh hali kayıtlarınızın anonim istatistiksel analiz amacıyla işlenmesine açık rıza gösterdiğinizi\n\nkabul ve beyan etmiş olursunuz.\n\nAçık rızanızı istediğiniz zaman, herhangi bir gerekçe göstermeksizin geri çekme hakkına sahipsiniz. Açık rızanızın geri çekilmesi halinde hesabınız ve tüm verileriniz 30 gün içinde kalıcı olarak silinecektir.`
  },
  {
    title: "11. Değişiklikler",
    content: `Bu aydınlatma metni, yasal düzenlemeler veya platform güncellemeleri doğrultusunda değiştirilebilir. Değişiklikler platform üzerinden duyurulacak ve güncellenen metin yayımlandığı tarihte yürürlüğe girecektir.\n\nSon güncelleme: Mayıs 2026`
  }
];

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");

  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [kvkkModalOpen, setKvkkModalOpen] = useState(false);
  const [isScrolledToBottom, setIsScrolledToBottom] = useState(false); // 🆕 Eklendi
  
  const scrollRef = useRef<HTMLDivElement>(null); // 🆕 Eklendi
  const navigate = useNavigate();
  const { toast } = useToast();

  // 🆕 Kaydırma işlemini takip eden fonksiyon
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    // Matematiksel hata payına karşı +5 pixel tampon bırakıyoruz
    if (scrollHeight - scrollTop <= clientHeight + 5) {
      setIsScrolledToBottom(true);
    }
  };

  // 🆕 Modal açıldığında metin ekrana sığıyorsa (kaydırmaya gerek yoksa) direkt onaya aç
  useEffect(() => {
    if (kvkkModalOpen && scrollRef.current) {
      const { scrollHeight, clientHeight } = scrollRef.current;
      if (scrollHeight <= clientHeight + 5) {
        setIsScrolledToBottom(true);
      }
    }
  }, [kvkkModalOpen]);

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

    if (password !== confirmPassword) {
      toast({ title: "Hata", description: "Şifreler eşleşmiyor.", variant: "destructive" });
      return;
    }

    if (!kvkkAccepted) {
      setKvkkModalOpen(true);
      return;
    }


    setIsLoading(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const response = await axios.post(`${apiUrl}/api/auth/register`, {
        email,
        password,
        department,
        year,
      });

      console.log("Register response:", response.data);

      toast({
        title: "Kayıt Başarılı! 🎉",
        description: "Mailinize gelen kodu girerek hesabınızı doğrulayın.",
      });

      navigate("/email-dogrula", { state: { email }, replace: true });

    } catch (error: any) {
      console.error("Kayıt hatası:", error);

      if (error.response?.data?.requires_verification) {
        toast({ description: "Hesabın var ama doğrulanmamış. Kod tekrar gönderildi." });
        navigate("/email-dogrula", { state: { email }, replace: true });
        return;
      }

      const errorMessage = error.response?.data?.error || "Kayıt olurken bir sorun oluştu.";
      toast({ title: "Kayıt Başarısız", description: errorMessage, variant: "destructive" });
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2 sm:col-span-2">
              <Label>Bölüm</Label>
              <Select value={department} onValueChange={setDepartment} disabled={isLoading}>
                <SelectTrigger className="rounded-xl text-left [&>span]:text-left [&>span]:w-full">
                  <SelectValue placeholder="Seçiniz" />
                </SelectTrigger>
                <SelectContent position="popper" side="bottom" className="max-h-[250px]">
                  {departments.map((d) => (
                    <SelectItem key={d} value={d} className="text-left justify-start">
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-1">
              <Label>Sınıf</Label>
              <Select value={year} onValueChange={setYear} disabled={isLoading}>
                <SelectTrigger className="rounded-xl text-left [&>span]:text-left [&>span]:w-full">
                  <SelectValue placeholder="Seçiniz" />
                </SelectTrigger>
                <SelectContent position="popper" side="bottom">
                  {[1, 2, 3, 4].map((y) => (
                    <SelectItem key={y} value={String(y)} className="text-left justify-start">
                      {y}. Sınıf
                    </SelectItem>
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

          <div className="space-y-2">
          <Label htmlFor="reg-password-confirm">Şifre Tekrar</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="reg-password-confirm"
              type={showPass ? "text" : "password"}
              placeholder="••••••••"
              className="pl-10 rounded-xl"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              disabled={isLoading}
            />
          </div>
        </div>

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

          <p className="text-xs text-muted-foreground text-center mt-3">
            🔒 E-posta adresin hiçbir yerde gösterilmeyecek. Kimliğin tamamen anonim kalacak.
          </p>

      </motion.div>

      {/* KVKK ONAY MODALI */}
      {/* 🆕 Kapanışta isScrolledToBottom'u sıfırlıyoruz ki tekrar açıldığında sıfırdan başlasın */}
      <Dialog open={kvkkModalOpen} onOpenChange={(val) => {
        setKvkkModalOpen(val);
        if (!val) setIsScrolledToBottom(false);
      }}>
        <DialogContent className="rounded-3xl max-w-3xl max-h-[85vh] flex flex-col p-6">
          <DialogHeader className="border-b border-border pb-4 mb-2">
            <DialogTitle className="font-display text-xl text-primary font-bold">
              Kişisel Verilerin Korunması Hakkında Aydınlatma Metni
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-1 font-medium">
              6698 Sayılı Kişisel Verilerin Korunması Kanunu Kapsamında
            </p>
          </DialogHeader>

          {/* 🆕 onScroll eklendi ve referans bağlandı */}
          <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto custom-scrollbar pr-4 text-sm text-muted-foreground space-y-6 leading-relaxed"
          >
            {kvkkSections.map((section, index) => (
              <section key={index}>
                <h3 className="text-foreground font-bold text-base mb-2">
                  {section.title}
                </h3>
                <p className="whitespace-pre-wrap bg-muted/30 p-4 rounded-2xl border border-border/50">
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          <div className="flex gap-3 pt-4 border-t border-border mt-2">
            <Button
              variant="outline"
              className="flex-1 rounded-2xl h-12"
              onClick={() => setKvkkModalOpen(false)}
            >
              İptal
            </Button>
            
            {/* 🆕 disabled şartı ve buton içindeki yazı değiştirildi */}
            <Button
              disabled={!isScrolledToBottom}
              className={`flex-1 rounded-2xl h-12 font-bold transition-all duration-300 ${
                isScrolledToBottom 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 active:scale-95" 
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              }`}
              onClick={() => {
                setKvkkAccepted(true);
                setKvkkModalOpen(false);
                toast({
                  description: "Aydınlatma metnini onayladınız. Kayıt için tekrar 'Kayıt Ol' butonuna basın.",
                });
              }}
            >
              {isScrolledToBottom ? "Okudum, Onaylıyorum" : "Lütfen Metni Sona Kadar Okuyun"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}