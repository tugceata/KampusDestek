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

    <section className="py-24 px-4 bg-purple-50">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Öğrenciler Ne Diyor?
          </h2>
          <p className="text-muted-foreground text-lg">
            Anonim paylaşımlardan alıntılar
          </p>
        </div>


        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}

              className="group glass-card rounded-3xl p-8 relative flex flex-col justify-between hover:shadow-hover hover:-translate-y-2 transition-all duration-300 cursor-default"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
            >
              <div>

                <Quote className="w-10 h-10 text-primary/20 mb-6 group-hover:scale-110 group-hover:text-primary/40 transition-all duration-300" />
                <p className="text-foreground leading-relaxed mb-8 italic text-lg">
                  "{t.text}"
                </p>
              </div>
              

              <div className="text-sm text-muted-foreground font-medium flex items-center gap-3">
                <div className="w-8 h-[2px] rounded-full bg-primary/30 group-hover:bg-primary/60 transition-colors"></div>
                {t.dept} · {t.year}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}