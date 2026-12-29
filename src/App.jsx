import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Quiz from "./pages/Quiz";
import Results from "./pages/Results";
import History from "./pages/History";
import Profile from "./pages/Profile";
import Favorites from "./pages/Favorites";
import FaceCapturePage from "./pages/FaceCapturePage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function NativeLifecycleBridge() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const isDark = document.documentElement.classList.contains("dark");
    StatusBar.setStyle({ style: isDark ? Style.Light : Style.Dark }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let listenerHandle = null;
    CapApp.addListener("backButton", ({ canGoBack }) => {
      if (location.pathname === "/" || !canGoBack) {
        CapApp.exitApp();
      } else {
        navigate(-1);
      }
    }).then((handle) => {
      listenerHandle = handle;
    });
    return () => {
      listenerHandle?.remove();
    };
  }, [location.pathname, navigate]);

  return null;
}

const App = () => (<QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <NativeLifecycleBridge />
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Index />}/>
              <Route path="/auth" element={<Auth />}/>

              {/* Protected routes — redirect to /auth when not signed in */}
              <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>}/>
              <Route path="/results/:assessmentId" element={<ProtectedRoute><Results /></ProtectedRoute>}/>
              <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>}/>
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>}/>
              <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>}/>
              <Route path="/face-capture" element={<ProtectedRoute><FaceCapturePage /></ProtectedRoute>}/>

              <Route path="*" element={<NotFound />}/>
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>);
export default App;
