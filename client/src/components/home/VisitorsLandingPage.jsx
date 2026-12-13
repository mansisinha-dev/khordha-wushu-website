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
  return (
    <>
      <HeroSection onNavigate={onNavigate} />
      <NewsTickerBanner
        onOpenAnnouncement={(id) => setModal({ type: "announcement", id })}
        onOpenNews={(id) => setModal({ type: "news", id })}
      />
      <TrackRecordSection />
      <NewsPreviewSection
        limit={newsLimit}
        onOpenNews={(id) => setModal({ type: "news", id })}
        onNavigate={onNavigate}
      />
      <EventsPreviewSection
        onOpenCircular={(id) => setModal({ type: "circular", id })}
        onOpenSubEvents={(id) => setModal({ type: "subEvents", id })}
        onNavigate={onNavigate}
      />
      <GalleryPreviewSection
        onOpenPhoto={(albumId, photoIdx) =>
          setModal({ type: "photo", albumId, photoIdx })
        }
        onOpenVideo={(id) => setModal({ type: "video", id })}
        onNavigate={onNavigate}
      />
      <AchievementsPreviewSection hideIntl={hideIntl} onNavigate={onNavigate} />
      <DojosPreviewSection
        onOpenDojo={(id) => setModal({ type: "dojo", id })}
        onNavigate={onNavigate}
      />
      <GovernanceSection onNavigate={onNavigate} />
    </>
  );
}
