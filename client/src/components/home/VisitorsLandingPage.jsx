import { getSiteSettings } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import HeroSection from "./HeroSection";
import NewsTickerBanner from "./NewsTickerBanner";
import TrackRecordSection from "./TrackRecordSection";
import NewsPreviewSection from "./NewsPreviewSection";
import EventsPreviewSection from "./EventsPreviewSection";
import GalleryPreviewSection from "./GalleryPreviewSection";
import AchievementsPreviewSection from "./AchievementsPreviewSection";
import DojosPreviewSection from "./DojosPreviewSection";
import GovernanceSection from "./GovernanceSection";

export default function VisitorsLandingPage({
  newsLimit,
  hideIntl,
  setModal,
  onNavigate,
}) {
  const { data: settings } = useAsyncData(getSiteSettings);
  const show = settings?.showSection || {};

  return (
    <>
      <HeroSection onNavigate={onNavigate} />
      <NewsTickerBanner
        onOpenAnnouncement={(id) => setModal({ type: "announcement", id })}
        onOpenNews={(id) => setModal({ type: "news", id })}
      />
      {show.trackRecord !== false && <TrackRecordSection />}
      {show.news !== false && (
        <NewsPreviewSection
          limit={newsLimit}
          onOpenNews={(id) => setModal({ type: "news", id })}
          onNavigate={onNavigate}
        />
      )}
      {show.events !== false && (
        <EventsPreviewSection
          onOpenCircular={(id) => setModal({ type: "circular", id })}
          onOpenSubEvents={(id) => setModal({ type: "subEvents", id })}
          onNavigate={onNavigate}
        />
      )}
      {show.gallery !== false && (
        <GalleryPreviewSection
          onOpenPhoto={(albumId, photoIdx) =>
            setModal({ type: "photo", albumId, photoIdx })
          }
          onOpenVideo={(id) => setModal({ type: "video", id })}
          onNavigate={onNavigate}
        />
      )}
      {show.achievements !== false && (
        <AchievementsPreviewSection
          hideIntl={hideIntl}
          onNavigate={onNavigate}
        />
      )}
      {show.dojos !== false && (
        <DojosPreviewSection
          onOpenDojo={(id) => setModal({ type: "dojo", id })}
          onNavigate={onNavigate}
        />
      )}
      {show.governance !== false && (
        <GovernanceSection onNavigate={onNavigate} />
      )}
    </>
  );
}
