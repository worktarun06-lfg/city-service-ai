import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Chatbot } from "@/components/chat/Chatbot";
import { Cursor } from "@/components/fx/Cursor";
import { Outlet, useLocation } from "react-router";
import { useEffect } from "react";

export function SiteLayout() {
  const { pathname } = useLocation();

  // Scroll to top (or hash target) on navigation
  useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[#050508] text-white">
      <div className="grain-overlay" aria-hidden />
      <Cursor />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
}

export default SiteLayout;
