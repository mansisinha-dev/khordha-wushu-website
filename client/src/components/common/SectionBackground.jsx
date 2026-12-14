import { getImageUrl } from "../../services/mediaService";

export default function SectionBackground({
  id,
  alt = false,
  bgImage,
  className = "",
  children,
}) {
  const classes = [
    "section",
    alt ? "section--alt" : "",
    bgImage ? "section--bg" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      id={id}
      className={classes}
      style={
        bgImage
          ? { backgroundImage: `url('${getImageUrl(bgImage)}')` }
          : undefined
      }
    >
      <div className="container">{children}</div>
    </section>
  );
}
