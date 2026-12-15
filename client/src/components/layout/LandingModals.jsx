import {
  AchievementModal,
  AnnouncementModal,
  EventCircularModal,
  NewsModal,
  RecognitionCertificateModal,
} from "./modals/InfoModals";
import { PhotoModal, VideoModal } from "./modals/MediaModals";
import { DojoModal, MemberModal, ShareModal } from "./modals/DirectoryModals";

export default function LandingModals({ modal, setModal, onNavigate }) {
  if (!modal) return null;
  const close = () => setModal(null);

  if (modal.type === "announcement") {
    return <AnnouncementModal id={modal.id} onClose={close} />;
  }
  if (modal.type === "news") {
    return <NewsModal id={modal.id} onClose={close} />;
  }
  if (modal.type === "circular" || modal.type === "subEvents") {
    return (
      <EventCircularModal id={modal.id} mode={modal.type} onClose={close} />
    );
  }
  if (modal.type === "photo") {
    return (
      <PhotoModal
        albumId={modal.albumId}
        photoIdx={modal.photoIdx}
        onSelectPhoto={(albumId, photoIdx) =>
          setModal({ type: "photo", albumId, photoIdx })
        }
        onClose={close}
      />
    );
  }
  if (modal.type === "video") {
    return <VideoModal id={modal.id} onClose={close} />;
  }
  if (modal.type === "dojo") {
    return <DojoModal id={modal.id} onClose={close} onNavigate={onNavigate} />;
  }
  if (modal.type === "member") {
    return <MemberModal id={modal.id} onClose={close} />;
  }
  if (modal.type === "recognition") {
    return (
      <RecognitionCertificateModal
        id={modal.id}
        onClose={close}
        onNavigate={onNavigate}
      />
    );
  }
  if (modal.type === "achievement") {
    return (
      <AchievementModal id={modal.id} onClose={close} onNavigate={onNavigate} />
    );
  }
  return <ShareModal onClose={close} />;
}
