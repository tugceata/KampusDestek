import { Outlet, Link, useLocation } from "react-router-dom";
import {
  SidebarProvider,
  SidebarTrigger,
  Sidebar,
  SidebarContent,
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
  Sparkles,
  CalendarDays,
  AlertTriangle,
  User,
  Heart,
} from "lucide-react";
import { EmergencyButton } from "@/components/dashboard/EmergencyButton";

const navItems = [
  { title: "Ana Sayfa", url: "/dashboard", icon: Home },
  { title: "Anonim Destek", url: "/dashboard/forum", icon: MessageSquare },
  { title: "Blog", url: "/dashboard/blog", icon: BookOpen },
  { title: "Motivasyon", url: "/dashboard/motivasyon", icon: Sparkles },
  { title: "Ajanda", url: "/dashboard/ajanda", icon: CalendarDays },
  { title: "Acil Destek", url: "/dashboard/acil-destek", icon: AlertTriangle },
  { title: "Profil", url: "/dashboard/profil", icon: User },
];

function DashboardSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <div className="p-4 flex items-center gap-2">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="font-display font-bold text-lg text-foreground">KampüsDestek</span>
          )}
        </Link>
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location.pathname === item.url;
                const isEmergency = item.url.includes("acil-destek");
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === "/dashboard"}
                        className={`rounded-xl transition-colors ${isEmergency ? "text-emergency hover:bg-emergency/10" : "hover:bg-muted"}`}
                        activeClassName="bg-primary/10 text-primary font-semibold"
                      >
                        <item.icon className={`mr-2 h-4 w-4 shrink-0 ${isEmergency && !isActive ? "text-emergency" : ""}`} />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export default function DashboardLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b border-border px-4 bg-background/80 backdrop-blur-sm sticky top-0 z-40">
            <SidebarTrigger className="mr-4" />
            <span className="text-sm text-muted-foreground font-medium">KampüsDestek</span>
          </header>
          <main className="flex-1 p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
        <EmergencyButton />
      </div>
    </SidebarProvider>
  );
}
