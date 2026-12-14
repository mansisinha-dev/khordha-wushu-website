import { getImageUrl } from "../../services/mediaService";

export default function PageHero({
  id,
  crumb,
  title,
  subtitle,
  bgImage,
  onNavigate,
}) {
  return (
    <section
      id={id}
      className="page-hero"
      style={
        bgImage
          ? { backgroundImage: `url('${getImageUrl(bgImage)}')` }
          : undefined
      }
    >
      <div className="container">
        <div className="page-hero__inner fade-in">
          <div className="breadcrumb">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/");
              }}
            >
              Home
            </a>
            {crumb && (
              <>
                <span>/</span>
                <span>{crumb}</span>
              </>
            )}
          </div>
          {title && <h1>{title}</h1>}
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
