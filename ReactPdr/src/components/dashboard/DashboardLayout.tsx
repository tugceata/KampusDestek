import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  SidebarProvider,
  SidebarTrigger,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import { NavLink } from "@/components/NavLink";
import {
  Home,
  MessageSquare,
  BookOpen,
  User,
  Heart,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  PieChart,
  LogOut,
  MessageCircleHeart,
  ShieldAlert
} from "lucide-react";

import { ThemeToggle } from "@/components/ThemeToggle";

// --- AKILLI MENÜ ÖĞELERİ ---
const studentNavItems = [
  { title: "Ana Sayfa", url: "/dashboard", icon: Home },
  { title: "Anonim Destek", url: "/dashboard/forum", icon: MessageSquare },
  { title: "Blog", url: "/dashboard/blog", icon: BookOpen },
];

const pdrNavItems = [
  { title: "Genel İstatistikler", url: "/pdr-dashboard", icon: PieChart },
  { title: "Anonim Destek", url: "/pdr-dashboard/forum", icon: MessageSquare },
  { title: "Blog Yönetimi", url: "/pdr-dashboard/blog", icon: BookOpen }, 
  { title: "Motivasyon Mesajları", url: "/pdr-dashboard/motivation", icon: MessageCircleHeart },
];

// 🚀 YENİ: ADMİN MENÜSÜ EKLENDİ
const adminNavItems = [
  { title: "Sistem Yönetimi", url: "/admin-dashboard", icon: ShieldAlert },
  { title: "PDR İstatistikleri", url: "/pdr-dashboard", icon: PieChart }, // Admin PDR'yi de görebilsin
  { title: "Anonim Destek", url: "/pdr-dashboard/forum", icon: MessageSquare },
];

function DashboardSidebar() {
  const { state, toggleSidebar } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  // KİM GİRİŞ YAPMIŞ ÖĞRENİYORUZ
  const userRole = localStorage.getItem("userRole");
  const isAdmin = userRole === "admin";
  const isPdr = userRole === "pdr_uzmani";
  
  // Hangi menü gösterilecek (DÜZELTİLEN KISIM)
  let navItems = studentNavItems;
  if (isAdmin) navItems = adminNavItems;
  else if (isPdr) navItems = pdrNavItems;

  // Logoya Tıklayınca Nereye Gidecek?
  let homeLink = "/dashboard";
  if (isAdmin) homeLink = "/admin-dashboard";
  else if (isPdr) homeLink = "/pdr-dashboard";

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border z-50 bg-background">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="group hover:bg-transparent">
              <Link to={homeLink}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/40 shrink-0">
                  <Heart className="size-5 origin-center transition-colors duration-300 group-hover:text-red-300 group-hover:animate-heartbeat" />
                </div>
                {!collapsed && (
                  <div className="flex flex-col gap-0.5 leading-none truncate transition-all duration-300">
                    <span className="font-display font-bold text-lg transition-colors duration-300 group-hover:text-primary">
                      KampüsDestek
                    </span>
                    {/* Badge Güncellendi */}
                    {(isAdmin || isPdr) && (
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                        {isAdmin ? "Admin Paneli" : "PDR Paneli"}
                      </span>
                    )}
                  </div>
                )}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className={`transition-all duration-300 ${collapsed ? "mt-4" : "mt-2"}`}>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === "/dashboard" || item.url === "/pdr-dashboard" || item.url === "/admin-dashboard"}
                        className={`group flex items-center rounded-xl p-2 transition-all duration-300 hover:bg-muted ${
                          isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground"
                        }`}
                        activeClassName="bg-primary/10 text-primary font-semibold"
                      >
                        <item.icon 
                          className={`mr-3 h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110 ${
                            isActive ? "text-primary" : ""
                          }`} 
                        />
                        {!collapsed && <span className="text-base">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 mt-auto">
        <button
          onClick={toggleSidebar}
          className="flex items-center w-full p-2 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all group mb-2"
        >
          <div className="flex items-center justify-center w-6 h-6 shrink-0">
            {collapsed ? (
              <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
            ) : (
              <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
            )}
          </div>
          {!collapsed && <span className="ml-2 text-sm font-medium">Menüyü Küçült</span>}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function DashboardLayout() {
  const navigate = useNavigate();
  const userRole = localStorage.getItem("userRole");
  const isAdmin = userRole === "admin";
  const isPdr = userRole === "pdr_uzmani";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userDepartment");
    localStorage.removeItem("user_id");
    navigate("/");
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">

          <header className="h-14 flex items-center justify-between border-b border-border px-4 bg-background/80 backdrop-blur-sm sticky top-0 z-40">
            
            <div className="flex items-center gap-3">
              <div className="md:hidden flex items-center">
                <SidebarTrigger />
              </div>
            </div>

            <div className="flex items-center gap-3">
              
              {/* Acil Destek Butonu Sadece Öğrencilerde Çıksın */}
              {!(isAdmin || isPdr) && (
                <Link
                  to="/dashboard/acil-destek"
                  className="flex px-4 py-2 bg-emergency/10 hover:bg-emergency/20 text-emergency font-bold rounded transition-all ring-3 ring-emergency/50 hover:ring-emergency/100 hover:shadow-lg hover:shadow-emergency/20 hover:-translate-y-0.5 group"
                >
                  <AlertTriangle className="mx-1 w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                  <span className="hidden sm:inline-block text-sm group-hover:scale-110">Destek</span>
                </Link>
              )}

              {/* Profil Butonu (PDR veya Admin ise Çıkış Butonu göster) */}
              {!(isAdmin || isPdr) ? (
                <Link 
                  to="/dashboard/profil"
                  className="relative flex items-center justify-center w-10 h-10 rounded-full bg-background border-2 border-primary overflow-hidden group hover:border-primary hover:bg-primary/10 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-1 transition-all duration-300"
                  title="Profilim"
                >
                  <User className="w-5 h-5 text-foreground transition-transform duration-300 group-hover:scale-110 group-hover:text-primary" />
                </Link>
              ) : (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors border border-destructive/20 hover:border-destructive/50"
                >
                  <LogOut className="w-4 h-4" />
                  Çıkış Yap
                </button>
              )}

              <ThemeToggle />

            </div>
          </header>
          
          <main className="flex-1 p-6 overflow-auto">
            <Outlet />
          </main>

        </div>
      </div>
    </SidebarProvider>
  );
}