import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import OnboardingPage from "./pages/OnboardingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PermissionsPage from "./pages/PermissionsPage";
import MapPage from "./pages/MapPage";
import ReportPage from "./pages/ReportPage";
import ListPage from "./pages/ListPage";
import OccurrenceDetailPage from "./pages/OccurrenceDetailPage";
import ProfilePage from "./pages/ProfilePage";
import MyReportsPage from "./pages/MyReportsPage";
import AchievementsPage from "./pages/AchievementsPage";
import NotificationsPage from "./pages/NotificationsPage";
import SettingsPage from "./pages/SettingsPage";
import DevToolsPage from "./pages/DevToolsPage";
import AboutPage from "./pages/AboutPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  const { isAuthenticated, hasCompletedOnboarding } = useAuthStore();

  return (
    <Routes>
      
      <Route 
        path="/" 
        element={
          !hasCompletedOnboarding ? (
            <OnboardingPage />
          ) : !isAuthenticated ? (
            <Navigate to="/login" replace />
          ) : (
            <Navigate to="/map" replace />
          )
        } 
      />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/permissions" element={<PermissionsPage />} />

      
      <Route path="/map" element={<MapPage />} />
      <Route path="/report" element={<ReportPage />} />
      <Route path="/list" element={<ListPage />} />
    <Route path="/my-reports" element={<MyReportsPage />} />
    <Route path="/achievements" element={<AchievementsPage />} />
    <Route path="/notifications" element={<NotificationsPage />} />
    <Route path="/settings" element={<SettingsPage />} />
    <Route path="/about" element={<AboutPage />} />
      <Route path="/occurrence/:id" element={<OccurrenceDetailPage />} />
      <Route path="/profile" element={<ProfilePage />} />
  <Route path="/dev" element={<DevToolsPage />} />

      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
