import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Toaster } from "react-hot-toast";
import { getPageSectionsMap } from "./services/siteService";
import { clearServiceCache } from "./services/serviceUtils";
import { useAsyncData } from "./hooks/useAsyncData";
import { useDemoSettings } from "./hooks/useDemoSettings";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import { getStorageItem, setStorageItem } from "./utils/storage";
import AsyncState from "./components/common/AsyncState";
import NotFoundPage from "./components/common/NotFoundPage";
import Navbar from "./components/layout/Navbar";
import PartnerStrip from "./components/layout/PartnerStrip";
import Footer from "./components/layout/Footer";
import SectionDots from "./components/layout/SectionDots";
import LandingModals from "./components/layout/LandingModals";
import PreviewDock from "./components/layout/PreviewDock";
import VisitorsLandingPage from "./components/home/VisitorsLandingPage";

const AboutPage = lazy(() => import("./components/pages/AboutPage"));
const NewsPage = lazy(() => import("./components/pages/NewsPage"));
const EventsPage = lazy(() => import("./components/pages/EventsPage"));
const GalleryPage = lazy(() => import("./components/pages/GalleryPage"));
const AchievementsPage = lazy(
  () => import("./components/pages/AchievementsPage"),
);
const DojosPage = lazy(() => import("./components/pages/DojosPage"));
const MembersPage = lazy(() => import("./components/pages/MembersPage"));
const RecognitionsPage = lazy(
  () => import("./components/pages/RecognitionsPage"),
);
const FaqsPage = lazy(() => import("./components/pages/FaqsPage"));
const ContactPage = lazy(() => import("./components/pages/ContactPage"));
const AdminWorkspace = lazy(() => import("./components/admin/AdminWorkspace"));

function readHashRoute() {
  const raw = (window.location.hash || "#/").replace(/^#/, "");
  const parts = raw.split("/").filter(Boolean);
  return { path: `/${parts[0] || ""}`, param: parts[1] || null };
}

function getInitialTheme() {
  const saved = getStorageItem("kdwa_theme");
  if (saved === "light" || saved === "dark") return saved;
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: light)")?.matches
  ) {
    return "light";
  }
  return "dark";
}

export default function App() {
  const [route, setRoute] = useState(readHashRoute);
  const [theme, setTheme] = useState(getInitialTheme);
  const { data: sectionMap } = useAsyncData(getPageSectionsMap, {});
  const sections = route.param ? [] : sectionMap[route.path] || [];
  const {
    partnerPos,
    setPartnerPos,
    newsLimit,
    setNewsLimit,
    hideIntl,
    setHideIntl,
    resetDemoSettings,
  } = useDemoSettings();
  const [modal, setModal] = useState(null);

  const isAdminRoute = route.path === "/admin";

  useDocumentTitle(route.path);

  useEffect(() => {
    document.body.classList.toggle("is-admin-route", isAdminRoute);
    return () => document.body.classList.remove("is-admin-route");
  }, [isAdminRoute]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    setStorageItem("kdwa_theme", theme);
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

  const navigate = useCallback(
    (nextPath) => {
      const target = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
      if (route.path === "/admin" && !target.startsWith("/admin")) {
        clearServiceCache();
      }
      window.location.hash = `#${target}`;
      const parts = target.split("/").filter(Boolean);
      setRoute({ path: `/${parts[0] || ""}`, param: parts[1] || null });
      window.scrollTo(0, 0);
    },
    [route.path],
  );

  const prevRouteRef = useRef(route.path);
  useEffect(() => {
    if (prevRouteRef.current === "/admin" && route.path !== "/admin") {
      clearServiceCache();
    }
    prevRouteRef.current = route.path;
  }, [route.path]);

  const renderPage = () => {
    switch (route.path) {
      case "/":
        return (
          <VisitorsLandingPage
            newsLimit={newsLimit}
            hideIntl={hideIntl}
            setModal={setModal}
            onNavigate={navigate}
          />
        );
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
            onOpenPhoto={(albumId, photoIdx) =>
              setModal({ type: "photo", albumId, photoIdx })
            }
            onOpenVideo={(id) => setModal({ type: "video", id })}
            onNavigate={navigate}
          />
        );
      case "/achievements":
        return (
          <AchievementsPage
            hideIntl={hideIntl}
            onOpenAchievement={(id) => setModal({ type: "achievement", id })}
            onNavigate={navigate}
          />
        );
      case "/dojos":
        return (
          <DojosPage
            onOpenDojo={(id) => setModal({ type: "dojo", id })}
            onNavigate={navigate}
          />
        );
      case "/members":
        return (
          <MembersPage
            onOpenMember={(id) => setModal({ type: "member", id })}
            onNavigate={navigate}
          />
        );
      case "/recognitions":
        return (
          <RecognitionsPage
            onOpenCertificate={(id) => setModal({ type: "recognition", id })}
            onNavigate={navigate}
          />
        );
      case "/faqs":
        return <FaqsPage onNavigate={navigate} />;
      case "/contact":
        return <ContactPage onNavigate={navigate} />;
      case "/admin":
        return (
          <AdminWorkspace
            subRoute={route.param}
            theme={theme}
            onToggleTheme={() =>
              setTheme((t) => (t === "dark" ? "light" : "dark"))
            }
            onNavigate={navigate}
          />
        );
      default:
        return <NotFoundPage onNavigate={navigate} />;
    }
  };

  if (isAdminRoute) {
    return (
      <>
        <Toaster position="top-right" />
        <Suspense
          fallback={
            <div className="admin-shell admin-login-wrap">
              <AsyncState loading loadingText="Loading admin workspace..." />
            </div>
          }
        >
          {renderPage()}
        </Suspense>
      </>
    );
  }

  const isHome = route.path === "/";
  const partnerStrip = <PartnerStrip isHome={isHome} />;

  return (
    <>
      <Toaster position="top-right" />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Navbar
        activeRoute={route.path}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        onShare={() => setModal({ type: "share" })}
        onNavigate={navigate}
      />

      {partnerPos !== "bottom" && partnerStrip}
      <main id="main" tabIndex={-1}>
        <Suspense
          fallback={
            <section className="section">
              <div className="container">
                <AsyncState loading loadingText="Loading page..." />
              </div>
            </section>
          }
        >
          {renderPage()}
        </Suspense>
      </main>
      <SectionDots activeRoute={route.path} sections={sections || []} />
      {partnerPos === "bottom" && partnerStrip}

      <Footer onNavigate={navigate} />
      <LandingModals modal={modal} setModal={setModal} onNavigate={navigate} />
      {import.meta.env.DEV && (
        <PreviewDock
          partnerPos={partnerPos}
          onChangePartnerPos={setPartnerPos}
          newsLimit={newsLimit}
          onChangeNewsLimit={setNewsLimit}
          hideIntl={hideIntl}
          onChangeHideIntl={setHideIntl}
          onReset={resetDemoSettings}
        />
      )}
    </>
  );
}
