import { useCallback, useEffect, useState } from "react";
import { LANDING_SECTIONS, SITE_SETTINGS } from "./data/siteConfig";
import Navbar from "./components/layout/Navbar";
import PartnerStrip from "./components/layout/PartnerStrip";
import Footer from "./components/layout/Footer";
import SectionDots from "./components/layout/SectionDots";
import LandingModals from "./components/layout/LandingModals";
import PreviewDock from "./components/layout/PreviewDock";
import VisitorsLandingPage from "./components/home/VisitorsLandingPage";
import AboutPage from "./components/pages/AboutPage";
import NewsPage from "./components/pages/NewsPage";
import EventsPage from "./components/pages/EventsPage";
import GalleryPage from "./components/pages/GalleryPage";
import AchievementsPage from "./components/pages/AchievementsPage";
import DojosPage from "./components/pages/DojosPage";
import MembersPage from "./components/pages/MembersPage";
import RecognitionsPage from "./components/pages/RecognitionsPage";
import FaqsPage from "./components/pages/FaqsPage";
import ContactPage from "./components/pages/ContactPage";

function readHashRoute() {
  const raw = (window.location.hash || "#/").replace(/^#/, "");
  const parts = raw.split("/").filter(Boolean);
  return { path: `/${parts[0] || ""}`, param: parts[1] || null };
}

export default function App() {
  const [route, setRoute] = useState(readHashRoute);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("kdwa_theme") || "dark"
  );
  const [partnerPos, setPartnerPos] = useState(SITE_SETTINGS.partnerStripPosition);
  const [hideWhiteBar, setHideWhiteBar] = useState(false);
  const [newsLimit, setNewsLimit] = useState("all");
  const [hideIntl, setHideIntl] = useState(false);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("kdwa_theme", theme);
  }, [theme]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const onHashChange = () => {
      setRoute(readHashRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((nextPath) => {
    const target = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
    window.location.hash = `#${target}`;
    const parts = target.split("/").filter(Boolean);
    setRoute({ path: `/${parts[0] || ""}`, param: parts[1] || null });
    window.scrollTo(0, 0);
  }, []);

  const resetDemoSettings = () => {
    setPartnerPos("top");
    setNewsLimit("all");
    setHideIntl(false);
    setHideWhiteBar(false);
  };

  const renderPage = () => {
    switch (route.path) {
      case "/about":
        return <AboutPage onNavigate={navigate} />;
      case "/news":
        return (
          <NewsPage
            newsLimit={newsLimit}
            onOpenAnnouncement={(id) => setModal({ type: "announcement", id })}
            onOpenNews={(id) => setModal({ type: "news", id })}
            onNavigate={navigate}
          />
        );
      case "/events":
        return (
          <EventsPage
            subEventId={route.param}
            onOpenCircular={(id) => setModal({ type: "circular", id })}
            onNavigate={navigate}
          />
        );
      case "/gallery":
        return (
          <GalleryPage
            albumId={route.param}
            onOpenPhoto={(albumId, photoIdx) => setModal({ type: "photo", albumId, photoIdx })}
            onOpenVideo={(id) => setModal({ type: "video", id })}
            onNavigate={navigate}
          />
        );
      case "/achievements":
        return <AchievementsPage hideIntl={hideIntl} onNavigate={navigate} />;
      case "/dojos":
        return <DojosPage onOpenDojo={(id) => setModal({ type: "dojo", id })} onNavigate={navigate} />;
      case "/members":
        return <MembersPage onOpenMember={(id) => setModal({ type: "member", id })} onNavigate={navigate} />;
      case "/recognitions":
        return <RecognitionsPage onOpenRecognition={(id) => setModal({ type: "recognition", id })} onNavigate={navigate} />;
      case "/faqs":
        return <FaqsPage onNavigate={navigate} />;
      case "/contact":
        return <ContactPage onNavigate={navigate} />;
      default:
        return (
          <VisitorsLandingPage
            newsLimit={newsLimit}
            hideIntl={hideIntl}
            setModal={setModal}
            onNavigate={navigate}
          />
        );
    }
  };

  const isHome = route.path === "/";
  const partnerStrip = (
    <PartnerStrip
      isHome={isHome}
      collapsed={hideWhiteBar}
      onToggleCollapse={() => setHideWhiteBar((prev) => !prev)}
    />
  );

  return (
    <>
      <Navbar
        activeRoute={route.path}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        onShare={() => setModal({ type: "share" })}
        onNavigate={navigate}
      />

      {partnerPos !== "bottom" && partnerStrip}
      <main>{renderPage()}</main>
      <SectionDots activeRoute={route.path} sections={LANDING_SECTIONS} />
      {partnerPos === "bottom" && partnerStrip}

      <Footer onNavigate={navigate} />
      <LandingModals modal={modal} setModal={setModal} onNavigate={navigate} />
      <PreviewDock
        partnerPos={partnerPos}
        onChangePartnerPos={setPartnerPos}
        newsLimit={newsLimit}
        onChangeNewsLimit={setNewsLimit}
        hideIntl={hideIntl}
        onChangeHideIntl={setHideIntl}
        onReset={resetDemoSettings}
      />
    </>
  );
}
