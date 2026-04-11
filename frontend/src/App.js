import React, { useEffect } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppChat from "./components/WhatsAppChat";

import Home from "./pages/Home";
import Blogs from "./pages/Blogs";
import Dashboard from "./pages/Dashboard";
import AIAdvisorPage from "./pages/AIAdvisorPage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import AdminDashboard from "./pages/AdminDashboard";
import Signup from "./pages/Signup";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import LoginRedirect from "./components/LoginRedirect";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

function AppLayout() {
  const location = useLocation();

  const hideNavbarFooter =
    location.pathname === "/login" || location.pathname === "/signup";

  const showWhatsAppOnlyOnContact = location.pathname === "/contact";

  return (
    <>
      {!hideNavbarFooter && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route path="/ai-advisor" element={<AIAdvisorPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<LoginRedirect />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/blogs" element={<Blogs />} />
      </Routes>

      {!hideNavbarFooter && showWhatsAppOnlyOnContact && <WhatsAppChat />}

      {!hideNavbarFooter && <Footer />}
    </>
  );
}

function App() {
  useEffect(() => {
    const savedSettings =
      JSON.parse(localStorage.getItem("dashboardSettings")) || {
        theme: "dark",
      };

    document.body.classList.remove("light-theme", "dark-theme");
    document.body.classList.add(
      savedSettings.theme === "light" ? "light-theme" : "dark-theme"
    );
  }, []);

  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;