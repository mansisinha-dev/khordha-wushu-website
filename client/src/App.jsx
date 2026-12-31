import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Toaster } from "react-hot-toast";
import {
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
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

function EventsPageRoute({ onOpenCircular, onNavigate }) {
  const { subEventId } = useParams();
  return (
    <EventsPage
      subEventId={subEventId || null}
      onOpenCircular={onOpenCircular}
      onNavigate={onNavigate}
    />
  );
}

function GalleryPageRoute({ onOpenPhoto, onOpenVideo, onNavigate }) {
  const { albumId } = useParams();
  return (
    <GalleryPage
      albumId={albumId || null}
      onOpenPhoto={onOpenPhoto}
      onOpenVideo={onOpenVideo}
      onNavigate={onNavigate}
    />
  );
}

export default function App() {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const segments = location.pathname.split("/").filter(Boolean);
  const basePath = `/${segments[0] || ""}`;
  const hasParam = segments.length > 1;

  const [theme, setTheme] = useState(getInitialTheme);
  const { data: sectionMap } = useAsyncData(getPageSectionsMap, {});
  const sections = hasParam ? [] : sectionMap[basePath] || [];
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

  const isAdminRoute = basePath === "/admin";

  useDocumentTitle(basePath);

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
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const navigate = useCallback(
    (nextPath) => {
      const target = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
      if (basePath === "/admin" && !target.startsWith("/admin")) {
        clearServiceCache();
      }
      routerNavigate(target);
    },
    [basePath, routerNavigate],
  );

  const prevRouteRef = useRef(basePath);
  useEffect(() => {
    if (prevRouteRef.current === "/admin" && basePath !== "/admin") {
      clearServiceCache();
    }
    prevRouteRef.current = basePath;
  }, [basePath]);

  const appRoutes = (
    <Routes>
      <Route
        path="/"
        element={
          <VisitorsLandingPage
            newsLimit={newsLimit}
            hideIntl={hideIntl}
            setModal={setModal}
            onNavigate={navigate}
          />
        }
      />
      <Route path="/about" element={<AboutPage onNavigate={navigate} />} />
      <Route
        path="/news"
        element={
          <NewsPage
            newsLimit={newsLimit}
            onOpenAnnouncement={(id) => setModal({ type: "announcement", id })}
            onOpenNews={(id) => setModal({ type: "news", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route
        path="/events"
        element={
          <EventsPageRoute
            onOpenCircular={(id) => setModal({ type: "circular", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route
        path="/events/:subEventId"
        element={
          <EventsPageRoute
            onOpenCircular={(id) => setModal({ type: "circular", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route
        path="/gallery"
        element={
          <GalleryPageRoute
            onOpenPhoto={(albumId, photoIdx) =>
              setModal({ type: "photo", albumId, photoIdx })
            }
            onOpenVideo={(id) => setModal({ type: "video", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route
        path="/gallery/:albumId"
        element={
          <GalleryPageRoute
            onOpenPhoto={(albumId, photoIdx) =>
              setModal({ type: "photo", albumId, photoIdx })
            }
            onOpenVideo={(id) => setModal({ type: "video", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route
        path="/achievements"
        element={
          <AchievementsPage
            hideIntl={hideIntl}
            onOpenAchievement={(id) => setModal({ type: "achievement", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route
        path="/dojos"
        element={
          <DojosPage
            onOpenDojo={(id) => setModal({ type: "dojo", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route
        path="/members"
        element={
          <MembersPage
            onOpenMember={(id) => setModal({ type: "member", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route
        path="/recognitions"
        element={
          <RecognitionsPage
            onOpenCertificate={(id) => setModal({ type: "recognition", id })}
            onNavigate={navigate}
          />
        }
      />
      <Route path="/faqs" element={<FaqsPage onNavigate={navigate} />} />
      <Route path="/contact" element={<ContactPage onNavigate={navigate} />} />
      <Route
        path="/admin/*"
        element={
          <AdminWorkspace
            theme={theme}
            onToggleTheme={() =>
              setTheme((t) => (t === "dark" ? "light" : "dark"))
            }
            onNavigate={navigate}
          />
        }
      />
      <Route path="*" element={<NotFoundPage onNavigate={navigate} />} />
    </Routes>
  );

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
          {appRoutes}
        </Suspense>
      </>
    );
  }

  const isHome = basePath === "/";
  const partnerStrip = <PartnerStrip isHome={isHome} />;

  return (
    <>
      <Toaster position="top-right" />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Navbar
        activeRoute={basePath}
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
          {appRoutes}
        </Suspense>
      </main>
      <SectionDots activeRoute={basePath} sections={sections || []} />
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
