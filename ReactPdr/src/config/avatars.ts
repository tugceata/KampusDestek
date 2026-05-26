// Her avatar icin: ileride eklenecek gorsel path + fallback (gradient + bas harfler)
// Resimler eklenince /public/avatars/<id>.png olarak konulacak, otomatik kullanilacak

export interface AvatarConfig {
  image: string;     // Ornek: "/avatars/darth-vader.png"
  gradient: string;  // Fallback arkaplan (resim yokken ya da yuklenemezse)
  name: string;
  category: string;
}

const make = (id: string, name: string, category: string, gradient: string): AvatarConfig => ({
  image: `/avatars/${id}.png`,
  gradient,
  name,
  category,
});

export const AVATAR_CONFIG: Record<string, AvatarConfig> = {
  // 🚀 BILIM KURGU
  "darth-vader":   make("darth-vader",   "Darth Vader",      "Bilim Kurgu",       "from-red-600 to-slate-500"),
  "yoda":          make("yoda",          "Master Yoda",      "Bilim Kurgu",       "from-green-400 to-lime-500"),
  "mandalorian":   make("mandalorian",   "The Mandalorian",  "Bilim Kurgu",       "from-slate-400 to-blue-400"),
  "paul-atreides": make("paul-atreides", "Paul Atreides",    "Bilim Kurgu",       "from-amber-300 to-orange-400"),
  "chani":         make("chani",         "Chani",            "Bilim Kurgu",       "from-sky-300 to-indigo-400"),
  "neo":           make("neo",           "Neo",              "Bilim Kurgu",       "from-emerald-400 to-teal-500"),
  "trinity":       make("trinity",       "Trinity",          "Bilim Kurgu",       "from-red-400 to-pink-500"),
  "ellen-ripley":  make("ellen-ripley",  "Ellen Ripley",     "Bilim Kurgu",       "from-slate-400 to-zinc-500"),

  // ⚔️ FANTASTIK
  "legolas":       make("legolas",       "Legolas",          "Fantastik",         "from-emerald-400 to-green-500"),
  "gandalf":       make("gandalf",       "Gandalf",          "Fantastik",         "from-slate-300 to-blue-400"),
  "aragorn":       make("aragorn",       "Aragorn",          "Fantastik",         "from-amber-400 to-orange-500"),
  "arya-stark":    make("arya-stark",    "Arya Stark",       "Fantastik",         "from-slate-400 to-blue-500"),
  "jon-snow":      make("jon-snow",      "Jon Snow",         "Fantastik",         "from-blue-300 to-slate-400"),
  "daenerys":      make("daenerys",      "Daenerys",         "Fantastik",         "from-amber-300 to-red-400"),
  "harry-potter":  make("harry-potter",  "Harry Potter",     "Fantastik",         "from-red-400 to-yellow-400"),
  "malfoy":        make("malfoy",        "Draco Malfoy",     "Fantastik",         "from-green-400 to-emerald-500"),
  "hermione":      make("hermione",      "Hermione Granger", "Fantastik",         "from-amber-400 to-red-400"),
  "geralt":        make("geralt",        "Geralt of Rivia",  "Fantastik",         "from-zinc-400 to-slate-500"),

  // 🦸 KAHRAMANLAR
  "batman":        make("batman",        "Batman",           "Kahramanlar",       "from-yellow-400 to-slate-500"),
  "star-man":      make("star-man",      "Superman",         "Kahramanlar",       "from-red-400 to-blue-500"),
  "wonder-woman":  make("wonder-woman",  "Wonder Woman",     "Kahramanlar",       "from-red-400 to-yellow-500"),
  "flash":         make("flash",         "Flash",            "Kahramanlar",       "from-red-500 to-yellow-400"),
  "spider-man":    make("spider-man",    "Spider-Man",       "Kahramanlar",       "from-red-400 to-blue-500"),
  "iron-man":      make("iron-man",      "Iron Man",         "Kahramanlar",       "from-red-400 to-yellow-400"),
  "wolverine":     make("wolverine",     "Wolverine",        "Kahramanlar",       "from-yellow-400 to-orange-500"),
  "deadpool":      make("deadpool",      "Deadpool",         "Kahramanlar",       "from-red-400 to-slate-400"),
  "rider":         make("rider",         "Ghost Rider",      "Kahramanlar",       "from-red-400 to-yellow-400"),

  // 🎌 ANIME
  "naruto":        make("naruto",        "Naruto Uzumaki",   "Anime & Animasyon", "from-orange-300 to-yellow-400"),
  "sakura":        make("sakura",        "Sakura",           "Anime & Animasyon", "from-pink-400 to-white-500"),
  "sasuke":        make("sasuke",        "Sasuke Uchiha",    "Anime & Animasyon", "from-blue-400 to-stale-500"),
  "levi":          make("levi",          "Levi Ackerman",    "Anime & Animasyon", "from-green-300 to-zinc-400"),
  "mikasa":        make("mikasa",        "Mikasa Ackerman",  "Anime & Animasyon", "from-red-400 to-slate-400"),
  "rick-sanchez":  make("rick-sanchez",  "Rick Sanchez",     "Anime & Animasyon", "from-cyan-300 to-green-400"),
  "satoru-gojo":   make("satoru-gojo",     "Gojo Satoru",    "Anime & Animasyon", "from-cyan-300 to-blue-400"),
  "toji-fushiguro": make("toji-fushiguro", "Toji Fushiguro", "Anime & Animasyon", "from-gray-400 to-slate-400"),
  "megumi-fushiguro": make("megumi-fushiguro", "Megumi Fushiguro",  "Anime & Animasyon", "from-gray-400 to-slate-400"),
  "nobara":       make("nobara",         "nobara",           "Anime & Animasyon", "from-red-400 to-blue-500"),
  "jotaro":       make("jotaro",         "Jotaro Kujo",      "Anime & Animasyon", "from-blue-300 to-stale-400"),
  "dio":          make("dio",            "Dio Brando",       "Anime & Animasyon", "from-yellow-300 to-zinc-400"),
  "jonathan":     make("jonathan",       "Jonathan Joestar", "Anime & Animasyon", "from-blue-300 to-zinc-400"),

  // 🎮 OYUN
  "kratos":        make("kratos",        "Kratos",           "Oyun Dunyasi",      "from-red-400 to-orange-500"),
  "lara-croft":    make("lara-croft",    "Lara Croft",       "Oyun Dunyasi",      "from-teal-400 to-amber-400"),
  "arthur-morgan": make("arthur-morgan", "Arthur Morgan",    "Oyun Dunyasi",      "from-amber-400 to-orange-400"),
  "ellie":         make("ellie",         "Ellie",            "Oyun Dunyasi",      "from-emerald-400 to-lime-400"),
  "joel":          make("joel",          "Joel",             "Oyun Dunyasi",      "from-emerald-400 to-lime-400"),
  "slayer":        make("slayer",        "Doom Guy",         "Oyun Dunyasi",     "from-red-400 to-teal-400"),
  "dante":         make("dante",         "Dante",            "Oyun Dunyasi",     "from-red-400 to-blue-400"),
  "vergil":        make("vergil",        "Vergil",           "Oyun Dunyasi",     "from-blue-400 to-red-400"),
  "james":         make("james",         "James Sunderland", "Oyun Dunyasi",      "from-green-400 to-stale-400"),
  "ada-wong":      make("ada-wong",      "Ada Wong",         "Oyun Dunyasi",      "from-red-400 to-stale-400"),
  "leon":          make("leon",          "Leon S. Kennedy",  "Oyun Dunyasi",      "from-yellow-400 to-green-400"),

  // 🔍 GIZEM
  "sherlock":      make("sherlock",      "Sherlock Holmes",  "Gizem & Aksiyon",   "from-stone-400 to-amber-400"),
  "john-wick":     make("john-wick",     "John Wick",        "Gizem & Aksiyon",   "from-slate-400 to-zinc-400"),
  "007":           make("007",           "James Bond",       "Gizem & Aksiyon",   "from-zinc-400 to-blue-400"),

  // 🎓 KLASIK
  "default-student": make("default-student", "Klasik Ogrenci", "Klasikler",       "from-violet-400 to-white-600"),
};

export const getAvatarConfig = (id: string | null | undefined): AvatarConfig => {
  return AVATAR_CONFIG[id || "default-student"] || AVATAR_CONFIG["default-student"];
};

// "Darth Vader" -> "DV", "Yoda" -> "Y", "Iron Man" -> "IM"
export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

export const AVATAR_CATEGORIES = Array.from(
  new Set(Object.values(AVATAR_CONFIG).map((a) => a.category))
);