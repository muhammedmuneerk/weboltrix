import { useRef, useState, useEffect, useCallback } from "react";
import BeforeAfter from "../components/BeforeAfter.jsx";
import CTASection from "../components/CTASection.jsx";
import HeroSequence from "../components/HeroSequence.jsx";
import IconMark from "../components/IconMark.jsx";
import ProcessTimeline from "../components/ProcessTimeline.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import ServiceCard from "../components/ServiceCard.jsx";
import { useWhyChooseMotion } from "../hooks/useSiteMotion.js";
import { experiencePillars, processSteps, projects, resultStats, services, testimonials, uspItems } from "../data/siteData.js";
// import ProjectRow from "./ProjectRow .jsx";
import FeaturedWorkAccordion from "../components/Featuredworkaccordion.jsx";
import FeaturedWork from "../components/FeaturedWork.jsx";

export default function Home() {
  const whyChooseRef = useRef(null);
    // inside export default function Home() { ... }
  const testimonialTrackRef = useRef(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const testimonialResumeTimeout = useRef(null);
  const testimonialAutoScrolling = useRef(false);

  const handleTestimonialScroll = () => {
    const el = testimonialTrackRef.current;
    if (!el) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    setActiveTestimonial((prev) => (prev === index ? prev : index));

    // Only treat this as "manual" if we didn't trigger the scroll ourselves
    if (!testimonialAutoScrolling.current) {
      if (testimonialResumeTimeout.current) clearTimeout(testimonialResumeTimeout.current);
      testimonialPaused.current = true;
      testimonialResumeTimeout.current = setTimeout(() => {
        testimonialPaused.current = false;
      }, 5000);
    }
  };

  const testimonialPaused = useRef(false);

  useEffect(() => {
    const el = testimonialTrackRef.current;
    if (!el || testimonials.length <= 1) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const interval = setInterval(() => {
      if (testimonialPaused.current) return;
      if (document.visibilityState !== "visible") return;

      const nextIndex = (Math.round(el.scrollLeft / el.clientWidth) + 1) % testimonials.length;
      testimonialAutoScrolling.current = true;
      el.scrollTo({ left: nextIndex * el.clientWidth, behavior: "smooth" });
      setActiveTestimonial(nextIndex);

      // Clear the auto-scroll flag after the smooth-scroll settles
      window.setTimeout(() => {
        testimonialAutoScrolling.current = false;
      }, 500);
    }, 4500);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  useWhyChooseMotion(whyChooseRef);

  return (
    <>
      <HeroSequence />

      <section data-color-scope="home-marquee" className="above-fold-hint border-y border-line/10 bg-emphasis py-6 text-on-emphasis">
        <div className="container-premium overflow-hidden">
          <div className="flex min-w-max animate-marquee gap-12 text-xl font-black uppercase tracking-tight sm:text-2xl">
            {[0, 1, 2, 3].map((item) => (
              <span key={item}>
                Built for local businesses that want to look premium and grow
                faster.
              </span>
            ))}
          </div>
        </div>
      </section>

      <section data-color-scope="home-featured-work" className="section-padding">
        <div className="container-premium">
          <SectionHeading
            eyebrow="Featured work"
            title="Websites designed to look expensive and work hard."
            text="Every project starts with business clarity, then becomes a polished website that builds confidence fast."
          />
          <FeaturedWorkAccordion projects={projects} />
        </div>
      </section>

      <section data-color-scope="home-before-after" className="section-padding border-y border-line/10 bg-layer/[0.025]">
        <div className="container-premium grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <SectionHeading
            eyebrow="Before / after"
            title="Most websites lose customers before they even load properly."
            text="We rebuild them into fast, premium experiences that convert instantly."
          />
          <BeforeAfter />
        </div>
      </section>

      <section data-color-scope="home-signature" id="weboltrix-signature" className="py-20 lg:py-24">
  <div className="container-premium">
    <div className="max-w-5xl">
      <p className="eyebrow">Weboltrix signature</p>
      <h2 className="mt-5 max-w-4xl text-4xl font-black leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl">
        A scroll experience that feels premium, but still sells.
      </h2>
      <p className="mt-6 max-w-4xl text-lg leading-8 text-content/58 sm:text-xl sm:leading-9">
        The motion system is built to guide attention: reveal proof, slow
        down important decisions, and make each page feel custom.
      </p>
    </div>

    {/* Mobile — editorial numbered list, no card chrome */}
    <div className="mt-10 divide-y divide-line/10 border-t border-line/10 md:hidden">
      {experiencePillars.map(([title, text], index) => (
        <div key={title} className="flex gap-5 py-7">
          <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl border border-line/10 bg-layer/[0.055] text-xl font-black text-content/70 shadow-premium backdrop-blur-2xl">
            0{index + 1}
          </span>
          <div className="pt-1">
            <h3 className="text-2xl font-black leading-tight tracking-tight">{title}</h3>
            <p className="mt-3 text-base leading-7 text-content/58">{text}</p>
          </div>
        </div>
      ))}
    </div>

    {/* md+ — your original panel grid, untouched */}
    <div className="stagger-grid mt-8 hidden gap-5 md:grid md:grid-cols-2 xl:grid-cols-4">
      {experiencePillars.map(([title, text], index) => (
        <article
          key={title}
          className="signature-panel interactive-card flex min-h-[18rem] flex-col justify-between rounded-[2rem] border border-line/10 bg-layer/[0.055] p-7 shadow-premium backdrop-blur-2xl lg:min-h-[19rem]"
        >
          <span className="text-xs font-black uppercase tracking-[0.24em] text-content/38">
            0{index + 1}
          </span>
          <div>
            <h3 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl xl:text-3xl">
              {title}
            </h3>
            <p className="mt-5 text-base leading-8 text-content/58">
              {text}
            </p>
          </div>
        </article>
      ))}
    </div>
  </div>
</section>

      <section data-color-scope="home-why-choose"
        id="why-choose-us"
        ref={whyChooseRef}
        className="section-padding overflow-hidden"
        data-why-scroll
      >
        <div className="container-premium">
          <SectionHeading
            eyebrow="Why choose us"
            title="Built around design quality and customer action."
            align="center"
          />
          <div className="mx-auto mt-8 h-px max-w-2xl overflow-hidden bg-layer/10">
            <div className="h-full origin-left bg-emphasis" data-why-progress />
          </div>
          <div
            className="mt-14 w-screen -mx-[calc(50vw-50%)] overflow-x-auto snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:w-auto md:overflow-visible md:snap-none"
            data-why-viewport
          >
            <div
              className="flex w-max gap-5 pl-6 pr-6 md:gap-5 md:pl-0 md:pr-0"
              data-why-track
            >
              {uspItems.map(([title, text], index) => (
                <div
                  key={title}
                  className="why-scroll-card glass card-hover w-[82vw] shrink-0 snap-start rounded-[1.8rem] p-7 sm:w-[22rem] md:min-h-[22rem] md:w-[24rem] lg:w-[26rem]"
                >
                  <IconMark label={title} index={index} />
                  <h3 className="mt-6 text-xl font-black tracking-tight">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-content/55">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section data-color-scope="home-services" className="section-padding border-y border-line/10 bg-layer/[0.025]">
        <div className="container-premium">
          <SectionHeading
            eyebrow="Services"
            title="Choose the website level your business needs now."
            text="Simple packages, premium execution, and room to grow as your brand gets stronger."
          />
          <div className="stagger-grid mt-16 grid gap-8 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.name} service={service} />
            ))}
          </div>
        </div>
      </section>

      <section data-color-scope="home-process" className="section-padding">
        <div className="container-premium">
          <SectionHeading
            eyebrow="Process"
            title="A clean path from idea to launch."
            align="center"
          />
          <ProcessTimeline steps={processSteps} />
        </div>
      </section>

      <section data-color-scope="home-results" className="section-padding border-y border-line/10 bg-emphasis text-on-emphasis">
        <div className="container-premium">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.28em] text-on-emphasis-soft/45">
                Visual proof
              </p>
              <h2 className="mt-5 text-5xl font-black leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
                Results your customers can feel before they call.
              </h2>
            </div>
            <p className="max-w-2xl text-xl leading-10 text-on-emphasis-soft/58">
              A premium website should not only look better. It should make your
              business easier to trust, easier to contact, and easier to choose.
            </p>
          </div>
          <div className="stagger-grid mt-16 grid gap-6 lg:grid-cols-3">
            {resultStats.map((item, index) => (
              <div
                key={item.metric}
                className="interactive-card rounded-[2rem] border border-contrast-line/10 bg-emphasis-panel p-8 shadow-premium transition duration-500 hover:-translate-y-3"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-inverse-action text-sm font-black text-inverse-foreground">
                  0{index + 1}
                </span>
                <h3 className="mt-10 text-4xl font-black tracking-tight">
                  {item.metric}
                </h3>
                <p className="mt-4 text-base font-black text-on-emphasis-soft/60">
                  {item.label}
                </p>
                <p className="mt-5 text-sm leading-7 text-on-emphasis-soft/52">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section data-color-scope="home-pricing" className="section-padding">
        <div className="container-premium grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <SectionHeading
            eyebrow="Pricing"
            title="Premium websites with clear starting ranges."
            text="Flexible pricing based on your business needs. Final cost depends on pages, design depth, content, and integrations."
          />
          <div>
            {/* Mobile — one unified pricing block */}
            <div className="glass divide-y divide-line/10 rounded-[2rem] sm:hidden">
              <div className="p-7">
                <p className="eyebrow">Setup</p>
                <p className="mt-4 text-3xl font-black">
                  &#8377;5,000 &ndash; &#8377;25,000
                </p>
              </div>
              <div className="p-7">
                <p className="eyebrow">Maintenance</p>
                <p className="mt-4 text-3xl font-black">
                  &#8377;900 &ndash; &#8377;2700/year
                </p>
              </div>
            </div>
                
            {/* sm+ — your original two-tile grid, untouched */}
            <div className="stagger-grid hidden gap-5 sm:grid sm:grid-cols-2">
              <div className="glass rounded-[2rem] p-8">
                <p className="eyebrow">Setup</p>
                <p className="mt-5 text-4xl font-black">
                  &#8377;5,000 &ndash; &#8377;25,000
                </p>
              </div>
              <div className="glass rounded-[2rem] p-8">
                <p className="eyebrow">Maintenance</p>
                <p className="mt-5 text-4xl font-black">
                  &#8377;900 &ndash; &#8377;2700/year
                </p>
              </div>
            </div>
                
            <p className="mt-5 rounded-full border border-line/10 bg-layer/[0.045] px-5 py-3 text-center text-sm font-bold text-content/62">
              No hidden costs. No long-term lock-ins.
            </p>
          </div>
        </div>
      </section>

      <section data-color-scope="home-testimonials" className="section-padding border-y border-line/10 bg-layer/[0.025]">
        <div className="container-premium">
          <SectionHeading
            eyebrow="Testimonials"
            title="What business owners notice first."
            align="center"
          />

          {/* Mobile — single-quote spotlight carousel */}
          <div
            ref={testimonialTrackRef}
            onScroll={handleTestimonialScroll}
            className="mt-14 -mx-[calc(50vw-50%)] w-screen overflow-x-auto snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
          >
            <div className="flex w-max">
              {testimonials.map((testimonial) => (
                <figure
                  key={testimonial.author}
                  className="w-screen flex-none snap-center px-8 text-center"
                >
                  <span
                    aria-hidden="true"
                    className="block font-black leading-none text-content/12"
                    style={{ fontSize: "5rem" }}
                  >
                    &rdquo;
                  </span>
                  <blockquote className="-mt-6 text-2xl font-semibold leading-9 text-content/78">
                    {testimonial.quote}
                  </blockquote>
                  <figcaption className="mx-auto mt-7 w-fit border-t border-line/15 pt-4 text-sm font-black uppercase tracking-[0.18em] text-content/40">
                    {testimonial.author}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div
            className="mt-6 flex justify-center gap-2 md:hidden"
            aria-hidden="true"
          >
            {testimonials.map((testimonial, index) => (
              <span
                key={testimonial.author}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === activeTestimonial
                    ? "w-5 bg-layer/70"
                    : "w-1.5 bg-layer/25"
                }`}
              />
            ))}
          </div>

          {/* md+ — your original card grid, untouched */}
          <div className="stagger-grid mt-16 hidden gap-7 md:grid md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.author}
                className="glass card-hover rounded-[2rem] p-8 sm:p-9"
              >
                <blockquote className="text-xl font-semibold leading-9 text-content/78">
                  &quot;{testimonial.quote}&quot;
                </blockquote>
                <figcaption className="mt-8 text-sm font-black uppercase tracking-[0.18em] text-content/40">
                  {testimonial.author}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}