import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "./ui/button"

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme")
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark")
      setIsDark(true)
    } else {
      document.documentElement.classList.remove("dark")
      setIsDark(false)
    }
  }, [])

  const toggleTheme = () => {
    const html = document.documentElement
    if (html.classList.contains("dark")) {
      html.classList.remove("dark")
      localStorage.setItem("theme", "light")
      setIsDark(false)
    } else {
      html.classList.add("dark")
      localStorage.setItem("theme", "dark")
      setIsDark(true)
    }
  }

  return (
<Button
  variant="hero-outline"
  size="icon"
  onClick={toggleTheme}
  className="relative flex items-center justify-center w-10 h-10 rounded-full bg-background border-2 border-primary/500 overflow-hidden group hover:border-primary hover:bg-primary/10 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-1 transition-all duration-300"
>
  <Sun 
    className={`absolute h-[1.2rem] w-[1.2rem] text-yellow-500 transition-all duration-500 group-hover:scale-125 ${
      isDark ? "-rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
    }`} 
  />
  
  <Moon 
    className={`absolute h-[1.2rem] w-[1.2rem] transition-all duration-500 group-hover:scale-125 ${
      isDark ? "rotate-0 scale-100 opacity-100 text-slate-200" : "rotate-90 scale-0 opacity-0 text-slate-700" 
    }`} 
  />
  
  <span className="sr-only">Temayı Değiştir</span>
</Button>
  )
}