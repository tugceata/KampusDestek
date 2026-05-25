import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    text: "Sınav döneminde çok bunaldım, anonim forumda yazdığım soruya gelen cevaplar inanılmaz iyi geldi. Yalnız olmadığımı hissettim.",
    dept: "Psikoloji",
    year: "3. Sınıf",
  },
  {
    text: "Mood tracker sayesinde kendimi daha iyi tanımaya başladım. Hangi günler daha iyi hissettiğimi fark ettim.",
    dept: "Bilgisayar Mühendisliği",
    year: "2. Sınıf",
  },
  {
    text: "Acil destek sayfasındaki nefes egzersizi panik atak anımda çok yardımcı oldu. Teşekkürler KampüsDestek!",
    dept: "Hemşirelik",
    year: "4. Sınıf",
  },
];

export function LandingTestimonials() {
  return (
    <section className="py-24 md:py-32 px-4 md:px-6 bg-background-50/50 dark:bg-background/50 relative overflow-hidden transition-colors duration-500">
      
      {/* Şık Ayırıcı Çizgi (Features bölümü ile yumuşak ayrım için) */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-primary/30 dark:via-primary/40 to-transparent" />

      <div className="container mx-auto max-w-7xl">
        
        {/* Başlık Kısmı - Scroll Animasyonu Eklendi */}
        <motion.div 
          className="text-center mb-16 md:mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Öğrenciler Ne Diyor?
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto">
            Anonim paylaşımlardan alıntılar
          </p>
        </motion.div>

        {/* Kartlar - Mobil Uyumu (gap-6) ve Kademeli Yüklenme */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              className="group glass-card rounded-3xl p-6 md:p-8 relative flex flex-col justify-between hover:shadow-hover hover:-translate-y-2 transition-all duration-300 cursor-default dark:bg-card/40"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.15, duration: 0.5, type: "spring", stiffness: 100 }}
            >
              <div>
                {/* İkon karanlık modda daha şık dursun diye ufak bir opacity ayarı */}
                <Quote className="w-8 h-8 md:w-10 md:h-10 text-primary/20 dark:text-primary/30 mb-6 group-hover:scale-110 group-hover:text-primary/40 dark:group-hover:text-primary/50 transition-all duration-300" />
                <p className="text-foreground/90 leading-relaxed mb-8 italic text-base md:text-lg font-body">
                  "{t.text}"
                </p>
              </div>
              
              <div className="text-sm text-muted-foreground font-medium flex items-center gap-3">
                <div className="w-8 h-[2px] rounded-full bg-primary/30 dark:bg-primary/50 group-hover:bg-primary/60 dark:group-hover:bg-primary transition-colors"></div>
                {t.dept} · {t.year}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}