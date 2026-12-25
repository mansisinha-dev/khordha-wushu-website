import { getImageUrl } from "../../services/mediaService";

export default function PageHero({ id, title, subtitle, bgImage }) {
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
          {title && <h1>{title}</h1>}
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
