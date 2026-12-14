import { getImageUrl } from "../../services/mediaService";

export default function SiteImage({
  src,
  alt,
  className = "",
  priority = false,
  fallback,
}) {
  return (
    <img
      src={getImageUrl(src, fallback)}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
    />
  );
}
