import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// -- Sayfalar --
import PdrMotivationManager from "./pages/dashboard/PDR_dashboard/PdrMotivationManager";
import PdrBlogManager from "./pages/dashboard/PDR_dashboard/PdrBlogManager";
import PdrDashboard from "./pages/dashboard/PDR_dashboard/PdrDashboard";
import Index from "./pages/Index";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFound from "./pages/NotFound";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

// -- Öğrenci Sayfaları --
import DashboardLayout from "./components/dashboard/DashboardLayout";
import DashboardHome from "./pages/dashboard/ogrenci_dashboard/DashboardHome";
import ForumPage from "./pages/dashboard/ogrenci_dashboard/ForumPage";
import ContactPage from "./pages/dashboard/ContactPage";
import BlogPage from "./pages/dashboard/ogrenci_dashboard/BlogPage";
import EmergencyPage from "./pages/dashboard/ogrenci_dashboard/EmergencyPage";
import ProfilePage from "./pages/dashboard/ogrenci_dashboard/ProfilePage";

// -- Admin Sayfaları --
import AdminDashboard from "./pages/dashboard/admin_dashboard/AdminDashboard";

// -- Test / Quiz Sayfaları --
import QuizListPage from "@/pages/QuizListPage";
import QuizPage from "@/pages/QuizPage";

// -- Güvenlik Bileşeni --
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          
          {/* HERKESE AÇIK SAYFALAR */}
          <Route path="/" element={<Index />} />
          <Route path="/giris" element={<LoginPage />} />
          <Route path="/kayit" element={<RegisterPage />} />
          <Route path="/email-dogrula" element={<VerifyEmailPage />} />
          <Route path="/sifre-sifirla" element={<ForgotPasswordPage />} />
          <Route path="/sifre-yenile" element={<ResetPasswordPage />} />



          {/* ORTAK KORUMALI SAYFALAR (Öğrenci, PDR Uzmanı ve Admin Görebilir) */}
          <Route element={<ProtectedRoute allowedRoles={["ogrenci", "pdr_uzmani", "admin"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/testler" element={<QuizListPage />} />
              <Route path="/testler/:quizId" element={<QuizPage />} />
            </Route>
          </Route>

          {/* ÖĞRENCİLERE ÖZEL SAYFALAR */}
          <Route element={<ProtectedRoute allowedRoles={["ogrenci"]} />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardHome />} />
              <Route path="forum" element={<ForumPage />} />
              <Route path="blog" element={<BlogPage />} />
              <Route path="iletisim" element={<ContactPage />} />
              <Route path="acil-destek" element={<EmergencyPage />} />
              <Route path="profil" element={<ProfilePage />} />
            </Route>
          </Route>

          {/* PDR UZMANI VE ADMİN'E ÖZEL SAYFALAR */}
          <Route element={<ProtectedRoute allowedRoles={["pdr_uzmani", "admin"]} />}>
            <Route path="/pdr-dashboard" element={<DashboardLayout />}>
              <Route index element={<PdrDashboard />} />
              <Route path="forum" element={<ForumPage />} />
              <Route path="blog" element={<PdrBlogManager />} />
              <Route path="motivation" element={<PdrMotivationManager />} />
            </Route>
          </Route>

          {/* ADMİN'E ÖZEL SAYFALAR */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin-dashboard" element={<DashboardLayout />}>
              <Route index element={<AdminDashboard />} />
            </Route>
          </Route>

          {/* BULUNAMADI SAYFASI */}
          <Route path="*" element={<NotFound />} />
          
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;