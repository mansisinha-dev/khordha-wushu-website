import { getImageUrl } from "../../services/mediaService";

export default function PageHero({
  crumb,
  title,
  subtitle,
  bgImage = "/assets/hero-wushu.webp",
  onNavigate,
}) {
  return (
    <section
      className="page-hero"
      style={{ backgroundImage: `url('${getImageUrl(bgImage)}')` }}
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
            <span>/</span>
            <span>{crumb}</span>
          </div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
    </section>
  );
}
