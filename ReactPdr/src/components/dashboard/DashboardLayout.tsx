import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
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
  Home, MessageSquare, BookOpen, User, Heart, AlertTriangle,
  ChevronLeft, ChevronRight, PieChart, LogOut, MessageCircleHeart,
  ShieldAlert, AlertOctagon, CheckCircle2, Loader2, Bell, Clock, XCircle
} from "lucide-react";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/* --- Navigation Configuration --- */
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

const adminNavItems = [
  { title: "Sistem Yönetimi", url: "/admin-dashboard", icon: ShieldAlert },
  { title: "PDR İstatistikleri", url: "/pdr-dashboard", icon: PieChart }, 
  { title: "Anonim Destek", url: "/pdr-dashboard/forum", icon: MessageSquare },
];

function DashboardSidebar() {
  const { state, toggleSidebar } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  const userRole = localStorage.getItem("userRole");
  const isAdmin = userRole === "admin";
  const isPdr = userRole === "pdr_uzmani";
  
  let navItems = studentNavItems;
  if (isAdmin) navItems = adminNavItems;
  else if (isPdr) navItems = pdrNavItems;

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
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

  /* --- Student Warning System States --- */
  const [warningData, setWarningData] = useState<any>(null);
  const [warningOpen, setWarningOpen] = useState(false);
  const [isAcknowledging, setIsAcknowledging] = useState(false);

  /* --- PDR Notification States --- */
  const [pdrNotificationsOpen, setPdrNotificationsOpen] = useState(false);
  const [pdrRequests, setPdrRequests] = useState<any[]>([]);
  const [loadingPdrRequests, setLoadingPdrRequests] = useState(false);

  /* --- Check for Unread Warnings on Mount (For Students) --- */
  useEffect(() => {
    if (!isAdmin && !isPdr) {
      checkWarnings();
    }
  }, [location.pathname]);

  const checkWarnings = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axios.get(`${apiUrl}/api/auth/warnings/unread`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.has_unread) {
        setWarningData({
          warning: res.data.warning,
          totalWarnings: res.data.total_warnings
        });
        setWarningOpen(true);
      }
    } catch (e) {
      console.error("Failed to check user warnings", e);
    }
  };

  const handleAcknowledgeWarning = async () => {
    if (!warningData) return;
    setIsAcknowledging(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${apiUrl}/api/auth/warnings/${warningData.warning.id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWarningOpen(false);
      setWarningData(null);
      setTimeout(() => checkWarnings(), 500); 
    } catch (e) {
      console.error("Failed to acknowledge warning", e);
    } finally {
      setIsAcknowledging(false);
    }
  };

  /* --- Fetch PDR Notifications (Identity Requests) --- */
  const fetchPdrNotifications = async () => {
    setLoadingPdrRequests(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${apiUrl}/api/pdr/identity-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPdrRequests(res.data.identity_requests || []);
    } catch (e) {
      console.error("Bildirimler çekilemedi.", e);
    } finally {
      setLoadingPdrRequests(false);
    }
  };

  const openPdrNotifications = () => {
    setPdrNotificationsOpen(true);
    fetchPdrNotifications();
  };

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
              
              {/* Emergency Support Button (Student Only) */}
              {!(isAdmin || isPdr) && (
                <Link
                  to="/dashboard/acil-destek"
                  className="flex px-4 py-2 bg-emergency/10 hover:bg-emergency/20 text-emergency font-bold rounded transition-all ring-3 ring-emergency/50 hover:ring-emergency/100 hover:shadow-lg hover:shadow-emergency/20 hover:-translate-y-0.5 group"
                >
                  <AlertTriangle className="mx-1 w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                  <span className="hidden sm:inline-block text-sm group-hover:scale-110">Destek</span>
                </Link>
              )}

              {/* 🚀 YENİ: PDR UZMANI İÇİN BİLDİRİM ÇANI */}
              {isPdr && (
                <button
                  onClick={openPdrNotifications}
                  className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-primary/10 transition-colors group"
                >
                  <Bell className="w-5 h-5 text-foreground group-hover:text-primary transition-transform group-hover:scale-110" />
                  {/* Eğer gösterişli bir kırmızı nokta istersen buraya div koyabiliriz */}
                </button>
              )}

              {/* Profile or Logout Button */}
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
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors border border-destructive/20 hover:border-destructive/50 ml-2"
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

      {/* --- 🚀 PDR UZMANI BİLDİRİMLER MODALI --- */}
      <Dialog open={pdrNotificationsOpen} onOpenChange={setPdrNotificationsOpen}>
        <DialogContent className="rounded-3xl max-w-2xl max-h-[85vh] flex flex-col p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl text-primary font-display">
              <Bell className="w-5 h-5" /> Kimlik Taleplerim
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar mt-4">
            {loadingPdrRequests ? (
              <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : pdrRequests.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground bg-muted/30 rounded-2xl border border-dashed">
                Henüz admine gönderilmiş bir kimlik talebiniz bulunmuyor.
              </div>
            ) : (
              pdrRequests.map((req) => {
                const isApproved = req.status === "onaylandi";
                const isRejected = req.status === "reddedildi";
                const isPending = req.status === "beklemede";

                return (
                  <div key={req.id} className={`p-4 rounded-2xl border transition-colors ${
                    isApproved ? "border-green-500/50 bg-green-500/5" : 
                    isRejected ? "border-red-500/50 bg-red-500/5" : 
                    "border-border bg-background"
                  }`}>
                    
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        {isApproved && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                        {isRejected && <XCircle className="w-5 h-5 text-red-500" />}
                        {isPending && <Clock className="w-5 h-5 text-yellow-500" />}
                        <span className={`font-bold uppercase text-xs tracking-wider ${
                          isApproved ? "text-green-500" : isRejected ? "text-red-500" : "text-yellow-500"
                        }`}>
                          {req.status}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        Talep Tarihi: {new Date(req.created_at).toLocaleDateString('tr-TR')}
                      </span>
                    </div>

                    <p className="text-sm text-foreground/80 italic mb-3">"{req.reason}"</p>

                    {/* EĞER ONAYLANDIYSA ÖĞRENCİ BİLGİLERİNİ GÖSTER */}
                    {isApproved && req.student_info && (
                      <div className="mt-4 p-3 bg-background border border-green-500/30 rounded-xl space-y-2 shadow-inner">
                        <h4 className="text-xs font-bold text-green-600 mb-2 border-b border-green-500/20 pb-1">KİMLİK BİLGİLERİ DEŞİFRE EDİLDİ</h4>
                        <div className="text-sm grid grid-cols-2 gap-2">
                          <div><span className="text-muted-foreground text-xs">Email:</span> <br/><b>{req.student_info.email}</b></div>
                          <div><span className="text-muted-foreground text-xs">Bölüm:</span> <br/><b>{req.student_info.department}</b></div>
                          <div><span className="text-muted-foreground text-xs">Sınıf:</span> <br/><b>{req.student_info.grade}. Sınıf</b></div>
                          <div><span className="text-muted-foreground text-xs">Sistem Adı:</span> <br/><b>{req.student_info.anonymous_name}</b></div>
                        </div>
                      </div>
                    )}

                    {isRejected && (
                      <div className="mt-2 text-xs text-red-500/80">Admin bu talebi yeterli görmediği için reddetti.</div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* --- 🚀 ZORUNLU ÖĞRENCİ UYARI MODALI --- */}
      <Dialog open={warningOpen} onOpenChange={setWarningOpen}>
        <DialogContent 
          onInteractOutside={(e) => e.preventDefault()} 
          onEscapeKeyDown={(e) => e.preventDefault()}
          className="rounded-3xl border-2 border-orange-500/50 shadow-2xl shadow-orange-500/20 max-w-md [&>button]:hidden outline-none"
        >
          <DialogHeader className="flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center animate-pulse">
              <AlertOctagon className="w-10 h-10 text-orange-500" />
            </div>
            <DialogTitle className="text-2xl font-black text-foreground tracking-tight">Sistem Uyarısı</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4 text-center">
            <div className="bg-muted/50 p-4 rounded-2xl border border-border">
              <p className="text-sm font-medium text-foreground mb-2 uppercase tracking-widest text-muted-foreground">İhlal Nedeni</p>
              <p className="text-base text-foreground/90 font-semibold italic">"{warningData?.warning?.reason}"</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Topluluk kurallarımızı ihlal ettiğiniz için yönetici tarafından uyarıldınız. Kuralları ihlal etmeye devam etmeniz durumunda hesabınız <b>kalıcı olarak askıya alınacaktır.</b>
              </p>
              
              <div className="flex justify-center gap-1 mt-4">
                {[1, 2, 3].map((num) => (
                  <div 
                    key={num} 
                    className={`h-2 w-12 rounded-full transition-colors ${
                      num <= (warningData?.totalWarnings || 0) ? 'bg-orange-500' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs font-bold text-orange-500 uppercase mt-2 tracking-widest">
                Uyarı Durumu: {warningData?.totalWarnings} / 3
              </p>
            </div>

            <Button 
              size="lg" 
              className="w-full h-14 text-base font-bold rounded-2xl bg-orange-500 hover:bg-orange-600 text-white shadow-lg hover:shadow-orange-500/30 transition-all hover:-translate-y-1"
              onClick={handleAcknowledgeWarning}
              disabled={isAcknowledging}
            >
              {isAcknowledging ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Okudum ve Anladım
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </SidebarProvider>
  );
}