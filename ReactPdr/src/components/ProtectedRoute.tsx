import { Navigate, Outlet } from "react-router-dom";

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("userRole"); 

  // 1. Token yoksa (Giriş yapmamışsa) direkt login'e şutla
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 2. Bu sayfa için özel roller belirlenmişse ve kullanıcının yetkisi yetmiyorsa
  if (allowedRoles && userRole && !allowedRoles.includes(userRole)) {
    // Öğrenciyse kendi paneline, yetkiliyse kendi paneline geri gönder
    return <Navigate to={userRole === "ogrenci" ? "/dashboard" : "/pdr-dashboard"} replace />;
  }

  // 3. Her şey yolundaysa sayfanın içeriğini göster
  return <Outlet />;
}