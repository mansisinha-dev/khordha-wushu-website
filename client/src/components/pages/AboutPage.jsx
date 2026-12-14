import { getAboutContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";
import SiteImage from "../common/SiteImage";

export default function AboutPage({ onNavigate }) {
  const { data: about, loading, error, retry } = useAsyncData(getAboutContent);
  const { data: content } = usePageContent("about");
  const hero = content?.hero;
  const sections = content?.sections || {};
  const story = about?.story || {};
  const stats = about?.stats || [];
  const visionMission = about?.visionMission || {};
  const coreValues = about?.coreValues || [];
  const testimonials = about?.testimonials || [];

  return (
    <>
      <PageHero
        id="sec-about-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground id="sec-about-story" bgImage={sections.story?.bgImage}>
        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <div className="grid grid--2 items-center-grid">
            <div className="panel">
              {story.eyebrow && (
                <span className="eyebrow">{story.eyebrow}</span>
              )}
              {story.heading && <h2 className="mb-md">{story.heading}</h2>}
              {(story.paragraphs || []).map((para, idx) => (
                <p
                  key={para.id}
                  className={`text-md text-muted ${idx === 0 ? "mb-md" : ""}`}
                >
                  {para.text}
                </p>
              ))}
            </div>

            <div className="card">
              {story.image && (
                <div className="card__media">
                  <SiteImage src={story.image} alt={story.imageAlt || ""} />
                </div>
              )}
              <div className="card__body">
                {story.statsTitle && <h3>{story.statsTitle}</h3>}
                <div className="grid grid--2 mt-sm">
                  {stats.map((s) => (
                    <div key={s.id} className="about-stat-box">
                      <SampleBadge show={s.sample} />
                      <strong className="about-stat-box__num">{s.num}</strong>
                      <div className="about-stat-box__label">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </SectionBackground>

      <SectionBackground
        id="sec-about-vision"
        bgImage={sections.vision?.bgImage}
      >
        <SectionHead content={sections.vision} />
        <div className="grid grid--2">
          <div className="panel vision-panel">
            <div className="flex-row mb-sm">
              {sections.vision?.visionPill && (
                <span className="pill pill--gold">
                  {sections.vision.visionPill}
                </span>
              )}
              <SampleBadge show />
            </div>
            {sections.vision?.visionTitle && (
              <h3 className="mb-xs">{sections.vision.visionTitle}</h3>
            )}
            <p className="text-md text-muted lh-relaxed">
              {visionMission.vision || ""}
            </p>
          </div>
          <div className="panel mission-panel">
            <div className="flex-row mb-sm">
              {sections.vision?.missionPill && (
                <span className="pill pill--crimson">
                  {sections.vision.missionPill}
                </span>
              )}
              <SampleBadge show />
            </div>
            {sections.vision?.missionTitle && (
              <h3 className="mb-xs">{sections.vision.missionTitle}</h3>
            )}
            <p className="text-md text-muted lh-relaxed">
              {visionMission.mission || ""}
            </p>
          </div>
        </div>
      </SectionBackground>

      <SectionBackground
        id="sec-about-values"
        alt
        bgImage={sections.values?.bgImage}
      >
        <SectionHead content={sections.values} />
        <div className="grid grid--4">
          {coreValues.map((val, idx) => (
            <div key={val.id} className="panel text-center">
              <span className="pill pill--gold mb-sm align-self-center">
                0{idx + 1}
              </span>
              <h3 className="mb-xs text-md">{val.title}</h3>
              <p className="text-sm text-muted">{val.desc}</p>
            </div>
          ))}
        </div>
      </SectionBackground>

      <SectionBackground
        id="sec-about-testimonials"
        bgImage={sections.testimonials?.bgImage}
      >
        <SectionHead content={sections.testimonials} />
        <div className="grid grid--3">
          {testimonials.map((t) => (
            <div key={t.id} className="panel">
              <div className="mb-sm">
                <SampleBadge show={t.sample} />
              </div>
              <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
              <div className="testimonial-footer">
                <strong className="text-sm">{t.name}</strong>
                <div className="testimonial-role">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </SectionBackground>
    </>
  );
}
