import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { uploadMediaToCloudinary } from "../../services/adminApi";
import { safeUrl } from "../../utils/safeUrl";
import Icon from "../common/Icon";

export default function AdminMediaInput({
  id,
  label,
  value,
  kind = "image",
  required = false,
  maxLength = 400,
  onChange,
}) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const previewSrc = kind === "image" && value ? safeUrl(value, "") : "";
  const isVideo = kind === "video";

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const allowedMimes = isVideo
      ? ["video/mp4", "video/webm", "video/quicktime"]
      : ["image/jpeg", "image/png", "image/webp", "image/avif"];
    const maxBytes = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (!allowedMimes.includes(file.type)) {
      const msg = isVideo
        ? "Only MP4, WebM, or MOV video files are allowed."
        : "Only JPG, PNG, WebP, or AVIF images are allowed.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > maxBytes) {
      const msg = isVideo
        ? "Video clip must be 50 MB or smaller."
        : "Image must be 10 MB or smaller.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    setUploadError("");
    setUploading(true);
    try {
      const secureUrl = await uploadMediaToCloudinary(
        file,
        isVideo ? "video" : "image",
      );
      onChange(secureUrl);
      toast.success(isVideo ? "Video clip uploaded!" : "Photo uploaded!");
    } catch (err) {
      setUploadError(err.message || "Unable to upload file");
      toast.error(err.message || "Unable to upload file");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-media-box">
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span className="req-star">*</span>}
      </label>
      <div className="admin-media-row">
        {previewSrc && (
          <img src={previewSrc} alt={label} className="admin-media-thumb" />
        )}
        <div className="admin-media-controls">
          <input
            id={id}
            type="text"
            className="input"
            required={required}
            maxLength={maxLength}
            placeholder={
              isVideo
                ? "https://youtube.com/watch?v=... or upload short clip"
                : "/assets/... or https://res.cloudinary.com/..."
            }
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="flex-row--sm">
            <input
              ref={fileRef}
              type="file"
              accept={
                isVideo ? "video/mp4,video/webm,video/quicktime" : "image/*"
              }
              className="visually-hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="btn btn--sm btn--outline"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              <Icon name={isVideo ? "video" : "camera"} size={13} />{" "}
              {uploading
                ? "Uploading..."
                : isVideo
                  ? "Upload Short Clip (Cloudinary)"
                  : "Upload Photo / Cert (Cloudinary)"}
            </button>
          </div>
          <p className="text-xs text-muted">
            {isVideo
              ? "Recommended: Paste an Unlisted/Public YouTube link for full matches, or upload short highlight clips directly via Cloudinary."
              : "Upload PNG/JPG/WebP directly to Cloudinary CDN or paste any https:// / /assets/ path."}
          </p>
          {uploadError && (
            <p className="text-xs fw-bold" role="alert">
              {uploadError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
