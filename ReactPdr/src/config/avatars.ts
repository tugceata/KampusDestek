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
  "darth-vader":   make("darth-vader",   "Darth Vader",      "Bilim Kurgu", "from-zinc-900 to-red-950"),
  "yoda":          make("yoda",          "Master Yoda",      "Bilim Kurgu", "from-green-700 to-amber-800"),
  "mandalorian":   make("mandalorian",   "The Mandalorian",  "Bilim Kurgu", "from-slate-600 to-slate-900"),
  "paul-atreides": make("paul-atreides", "Paul Atreides",    "Bilim Kurgu", "from-amber-600 to-orange-800"),
  "chani":         make("chani",         "Chani",            "Bilim Kurgu", "from-sky-500 to-indigo-700"),
  "neo":           make("neo",           "Neo",              "Bilim Kurgu", "from-zinc-800 to-emerald-900"),
  "trinity":       make("trinity",       "Trinity",          "Bilim Kurgu", "from-red-700 to-zinc-900"),
  "ellen-ripley":  make("ellen-ripley",  "Ellen Ripley",     "Bilim Kurgu", "from-slate-700 to-zinc-900"),
  "spock":         make("spock",         "Mr. Spock",        "Bilim Kurgu", "from-blue-700 to-yellow-600"),

  // ⚔️ FANTASTIK
  "legolas":       make("legolas",       "Legolas",          "Fantastik", "from-emerald-500 to-green-800"),
  "gandalf":       make("gandalf",       "Gandalf",          "Fantastik", "from-slate-300 to-slate-600"),
  "aragorn":       make("aragorn",       "Aragorn",          "Fantastik", "from-amber-800 to-stone-700"),
  "arya-stark":    make("arya-stark",    "Arya Stark",       "Fantastik", "from-slate-500 to-slate-800"),
  "jon-snow":      make("jon-snow",      "Jon Snow",         "Fantastik", "from-slate-400 to-blue-700"),
  "daenerys":      make("daenerys",      "Daenerys",         "Fantastik", "from-amber-300 to-red-700"),
  "harry-potter":  make("harry-potter",  "Harry Potter",     "Fantastik", "from-red-700 to-yellow-600"),
  "hermione":      make("hermione",      "Hermione Granger", "Fantastik", "from-amber-600 to-red-800"),
  "geralt":        make("geralt",        "Geralt of Rivia",  "Fantastik", "from-zinc-500 to-zinc-800"),

  // 🦸 KAHRAMANLAR
  "batman":        make("batman",        "Batman",           "Kahramanlar", "from-zinc-700 to-yellow-700"),
  "spider-man":    make("spider-man",    "Spider-Man",       "Kahramanlar", "from-red-600 to-blue-700"),
  "iron-man":      make("iron-man",      "Iron Man",         "Kahramanlar", "from-red-600 to-yellow-500"),
  "wonder-woman":  make("wonder-woman",  "Wonder Woman",     "Kahramanlar", "from-red-600 to-blue-700"),
  "wolverine":     make("wolverine",     "Wolverine",        "Kahramanlar", "from-yellow-500 to-blue-800"),
  "deadpool":      make("deadpool",      "Deadpool",         "Kahramanlar", "from-red-600 to-zinc-900"),

  // 🎌 ANIME
  "naruto":        make("naruto",        "Naruto Uzumaki",   "Anime & Animasyon", "from-orange-400 to-yellow-600"),
  "levi":          make("levi",          "Levi Ackerman",    "Anime & Animasyon", "from-zinc-400 to-zinc-700"),
  "mikasa":        make("mikasa",        "Mikasa Ackerman",  "Anime & Animasyon", "from-red-700 to-zinc-800"),
  "zuko":          make("zuko",          "Prince Zuko",      "Anime & Animasyon", "from-red-600 to-orange-700"),
  "rick-sanchez":  make("rick-sanchez",  "Rick Sanchez",     "Anime & Animasyon", "from-cyan-400 to-green-600"),
  "miles-morales": make("miles-morales", "Miles Morales",    "Anime & Animasyon", "from-red-700 to-zinc-900"),

  // 🎮 OYUN
  "kratos":        make("kratos",        "Kratos",           "Oyun Dunyasi", "from-red-800 to-zinc-700"),
  "lara-croft":    make("lara-croft",    "Lara Croft",       "Oyun Dunyasi", "from-teal-500 to-amber-700"),
  "arthur-morgan": make("arthur-morgan", "Arthur Morgan",    "Oyun Dunyasi", "from-amber-700 to-stone-800"),
  "ellie":         make("ellie",         "Ellie",            "Oyun Dunyasi", "from-emerald-600 to-stone-700"),
  "master-chief":  make("master-chief",  "Master Chief",     "Oyun Dunyasi", "from-green-700 to-zinc-800"),
  "mario":         make("mario",         "Super Mario",      "Oyun Dunyasi", "from-red-500 to-yellow-500"),

  // 🔍 GIZEM
  "sherlock":      make("sherlock",      "Sherlock Holmes",  "Gizem & Aksiyon", "from-stone-500 to-stone-800"),
  "john-wick":     make("john-wick",     "John Wick",        "Gizem & Aksiyon", "from-zinc-700 to-zinc-900"),
  "james-bond":    make("james-bond",    "James Bond",       "Gizem & Aksiyon", "from-zinc-800 to-slate-600"),

  // 🎓 KLASIK
  "default-student": make("default-student", "Klasik Ogrenci", "Klasikler", "from-primary to-purple-600"),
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