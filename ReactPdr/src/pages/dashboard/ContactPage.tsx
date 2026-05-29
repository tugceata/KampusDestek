import { motion } from "framer-motion";
import { Siren, Phone, Mail, Clock, ShieldAlert, UserCheck, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ContactPage() {
  const contacts = [
    {
      name: "Yeliz ARDA",
      role: "PDR Müdürü",
      phone: "08508502735",
      ext: "1082",
      email: "yelizarda@arel.edu.tr",
      icon: <UserCheck className="w-5 h-5" />,
    },
    {
      name: "Pelin ÇEKİÇ",
      role: "PDR Uzm. Yrd.",
      phone: "08508502735",
      ext: "1146",
      email: "pelincekic@arel.edu.tr",
      icon: <UserCheck className="w-5 h-5" />,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 p-4 pb-20">
      
      {/* BAŞLIK */}
      <div className="text-center space-y-3 pt-6">
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>7/24 Yanınızdayız</span>
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-display font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600 tracking-tight">
          Acil Destek ve İletişim
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          İhtiyacın olan her an yanındayız. Lütfen durumuna uygun kanalla iletişime geç.
        </p>
      </div>

      {/* 112 ACİL KARTI */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, type: "spring" }}
      >
        <Card className="border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10 overflow-hidden shadow-lg relative">
          
          {/* Arka plan dev ikon (Watermark) */}
          <div className="absolute -right-10 top-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
            <Siren className="w-[300px] h-[300px] text-red-800" />
          </div>

          <CardHeader className="p-6 pb-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 relative z-10">
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-2xl shadow-inner border border-red-200 dark:border-red-800/50">
              <Siren className="w-8 h-8 text-red-600 dark:text-red-500 animate-pulse" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-2xl font-display text-red-700 dark:text-red-400">
                Hayati Tehlike Durumu
              </CardTitle>
              <CardDescription className="text-foreground/80 font-medium text-sm">
                Kendine veya bir başkasına zarar verme riski varsa hemen arayın.
              </CardDescription>
            </div>
          </CardHeader>
          
          <CardContent className="p-6 pt-2 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-4 bg-white dark:bg-background px-6 py-4 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30 w-full sm:w-auto">
              <ShieldAlert className="w-8 h-8 text-red-600 dark:text-red-500 shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Acil Çağrı Merkezi</span>
                <span className="text-3xl font-extrabold text-foreground tracking-tighter">112</span>
              </div>
            </div>
            
            {/* Buton temanın azizliğine uğramasın diye özel renk sınıfları eklendi */}
            <Button 
              className="w-full sm:w-auto h-16 text-xl font-bold px-10 bg-red-600 hover:bg-red-700 text-white shadow-xl shadow-red-600/20 hover:scale-105 transition-all rounded-2xl border-none" 
              asChild
            >
              <a href="tel:112">Şimdi Ara</a>
            </Button>
          </CardContent>

        </Card>
      </motion.div>

      {/* İLETİŞİM & MESAİ SAATLERİ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* MESAİ SAATLERİ KARTI */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <Card className="h-full bg-gradient-to-b from-primary/10 to-primary/5 border-primary/20 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary font-display text-xl">
                <Clock className="w-6 h-6" /> Mesai Saatleri
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-4">
              <div className="bg-white/50 dark:bg-background/50 p-4 rounded-2xl border border-primary/10">
                <p className="font-bold text-foreground text-base mb-1">Arel PDR Birimi</p>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Hafta içi:</span>
                  <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">09:00 - 17:30</Badge>
                </div>
              </div>
              <p className="text-xs font-medium text-muted-foreground/80 bg-muted/50 p-3 rounded-xl border border-border">
                <strong className="text-foreground">Not:</strong> Mesai saatleri dışında acil durumlar için lütfen 112'yi kullanınız.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* KİŞİ KARTLARI */}
        <div className="md:col-span-2 space-y-4">
          {contacts.map((person, index) => (
            <motion.div
              key={index}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 + (index * 0.1) }}
            >
              <Card className="glass-card hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 border-border/50">
                <CardContent className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
                  
                  {/* Sol Kısım: İsim & Rol */}
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl text-primary shadow-inner border border-primary/10">
                      {person.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-foreground">{person.name}</h3>
                      <p className="text-sm text-primary font-medium">{person.role}</p>
                    </div>
                  </div>

                  {/* Sağ Kısım: Renkli Butonlar */}
                  <div className="flex gap-3 w-full sm:w-auto">
                    <Button 
                      variant="outline" 
                      className="flex-1 sm:flex-none gap-2 rounded-xl transition-colors shadow-sm 
                                 border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 
                                 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-600 dark:hover:border-emerald-600" 
                      asChild
                    >
                      <a href={`tel:${person.phone}`}>
                        <Phone className="w-4 h-4" /> Dahili: {person.ext}
                      </a>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 sm:flex-none gap-2 rounded-xl transition-colors shadow-sm 
                                 border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white hover:border-blue-500 
                                 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-600 dark:hover:border-blue-600" 
                      asChild
                    >
                      <a href={`mailto:${person.email}`}>
                        <Mail className="w-4 h-4" /> E-posta
                      </a>
                    </Button>
                  </div>
                  
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  );
}