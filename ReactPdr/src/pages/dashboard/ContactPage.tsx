import { motion } from "framer-motion";
import { Siren, Phone, Mail, Clock, ShieldAlert, UserCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
    <div className="max-w-4xl mx-auto space-y-8 p-4">
      {/* BAŞLIK */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-display font-bold text-foreground">Acil Destek ve İletişim</h1>
        <p className="text-muted-foreground">İhtiyacın olan her an yanındayız. Lütfen durumuna uygun kanalla iletişime geç.</p>
      </div>


      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="border-2 border-destructive bg-destructive/5 overflow-hidden">
          <CardHeader className="bg-destructive text-destructive-foreground p-6 flex flex-row items-center gap-4">
            <div className="p-3 bg-white/20 rounded-full">
              <Siren className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <CardTitle className="text-2xl">Hayati Tehlike Durumu</CardTitle>
              <CardDescription className="text-destructive-foreground/90 font-medium">
                Kendine veya bir başkasına zarar verme riski varsa hemen arayın.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-destructive" />
              <span className="text-3xl font-bold tracking-tighter">ACİL ÇAĞRI: 112</span>
            </div>
            <Button variant="destructive" size="lg" className="w-full sm:w-auto text-lg font-bold px-8 shadow-lg" asChild>
              <a href="tel:112">Şimdi Ara</a>
            </Button>
          </CardContent>
        </Card>
      </motion.div>


      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Clock className="w-5 h-5" /> Mesai Saatleri
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <p className="font-bold text-foreground">Arel PDR Birimi</p>
            <p className="text-muted-foreground">Hafta içi: 09:00 - 17:30</p>
            <p className="text-xs italic text-muted-foreground/80 mt-4 border-l-2 border-primary/30 pl-2">
              *Mesai saatleri dışında acil durumlar için 112'yi kullanınız.
            </p>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-4">
          {contacts.map((person, index) => (
            <motion.div
              key={index}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card hover:shadow-md transition-shadow">
                <CardContent className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-primary/10 rounded-xl text-primary">
                      {person.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">{person.name}</h3>
                      <p className="text-xs text-muted-foreground font-medium">{person.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button variant="outline" size="sm" className="flex-1 sm:flex-none gap-2 rounded-xl" asChild>
                      <a href={`tel:${person.phone}`}>
                        <Phone className="w-3.5 h-3.5" /> Dahili: {person.ext}
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 sm:flex-none gap-2 rounded-xl" asChild>
                      <a href={`mailto:${person.email}`}>
                        <Mail className="w-3.5 h-3.5" /> E-posta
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