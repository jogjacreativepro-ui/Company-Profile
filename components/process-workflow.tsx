"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Code2, MessageCircle, PanelsTopLeft, Rocket } from "lucide-react";

const workSteps = [
  {
    icon: MessageCircle,
    title: "Diskusi kebutuhan",
    text: "Ceritakan bisnis, tujuan website, konten, serta fitur yang Anda perlukan.",
    output: "Cakupan & tujuan website",
  },
  {
    icon: PanelsTopLeft,
    title: "Struktur & desain",
    text: "Kami menyusun halaman dan tampilan website berdasarkan kebutuhan yang disepakati.",
    output: "Susunan halaman & tampilan",
  },
  {
    icon: Code2,
    title: "Pengembangan website",
    text: "Desain diwujudkan menjadi website responsif, lalu ditinjau bersama sebelum peluncuran.",
    output: "Website responsif siap ditinjau",
  },
  {
    icon: Rocket,
    title: "Peluncuran",
    text: "Website disiapkan untuk tayang dan kami membahas dukungan lanjutan sesuai kebutuhan.",
    output: "Website tayang & siap digunakan",
  },
];

interface CachedLayoutInfo {
  isSticky: boolean;
  headerHeight: number;
}

function getTimelineMetrics(
  section: HTMLElement,
  firstNode: HTMLButtonElement,
  lastNode: HTMLButtonElement,
  cachedLayout: CachedLayoutInfo,
) {
  const vh = window.innerHeight;
  const sectionRect = section.getBoundingClientRect();
  const firstRect = firstNode.getBoundingClientRect();
  const lastRect = lastNode.getBoundingClientRect();
  const firstCenter = firstRect.top + firstRect.height / 2;
  const lastCenter = lastRect.top + lastRect.height / 2;
  const { isSticky, headerHeight } = cachedLayout;

  const startCenterY = vh * 0.56;
  const spanByCards = Math.max(200, lastCenter - firstCenter + (startCenterY - vh * 0.45));
  const endSectionBottom = Math.min(vh, headerHeight + sectionRect.height);
  const spanByBottom = Math.max(
    160,
    startCenterY + (sectionRect.bottom - firstCenter) - (endSectionBottom + 24),
  );
  const totalSpan = isSticky ? Math.min(spanByBottom, spanByCards) : spanByCards;

  return { firstCenter, startCenterY, totalSpan, isSticky, endSectionBottom };
}

export function ProcessWorkflow() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const layoutCacheRef = useRef<CachedLayoutInfo>({ isSticky: false, headerHeight: 88 });
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const headerEl = document.querySelector<HTMLElement>(".site-header");
    const lastFills = new Array<string>(workSteps.length).fill("");
    let isNearViewport = true;
    let rafId = 0;

    const measureLayout = () => {
      layoutCacheRef.current = {
        isSticky: window.getComputedStyle(section).position === "sticky",
        headerHeight: headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 88,
      };
    };

    const setFillIfChanged = (index: number, step: HTMLLIElement, value: string) => {
      if (lastFills[index] === value) return;
      lastFills[index] = value;
      step.style.setProperty("--segment-fill", value);
    };

    const syncTimeline = () => {
      rafId = 0;
      const steps = stepRefs.current.filter((el): el is HTMLLIElement => el !== null);
      const nodes = nodeRefs.current.filter((el): el is HTMLButtonElement => el !== null);
      if (steps.length === 0 || nodes.length === 0) return;

      if (reduceMotionQuery.matches) {
        steps.forEach((step, idx) => setFillIfChanged(idx, step, "1"));
        return;
      }

      const { firstCenter, startCenterY, totalSpan } = getTimelineMetrics(
        section,
        nodes[0],
        nodes[nodes.length - 1],
        layoutCacheRef.current,
      );
      const overallProgress = Math.max(0, Math.min(1, (startCenterY - firstCenter) / totalSpan));
      const segmentCount = Math.max(1, steps.length - 1);
      const scaled = overallProgress * segmentCount;

      let nextActive = 0;
      for (let i = 0; i < steps.length - 1; i++) {
        const fill = Math.max(0, Math.min(1, scaled - i));
        setFillIfChanged(i, steps[i], fill.toFixed(3));
        if (fill >= 0.86) {
          nextActive = i + 1;
        }
      }

      setFillIfChanged(steps.length - 1, steps[steps.length - 1], "0");
      setActiveIndex((prev) => (prev === nextActive ? prev : nextActive));
    };

    const scheduleSync = () => {
      if (!isNearViewport || rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncTimeline);
    };

    const handleResize = () => {
      measureLayout();
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncTimeline);
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          isNearViewport = entry.isIntersecting;
          if (isNearViewport) {
            measureLayout();
            scheduleSync();
          }
        },
        { rootMargin: "280px 0px" },
      );
      io.observe(section);
    }

    measureLayout();
    syncTimeline();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    reduceMotionQuery.addEventListener("change", handleResize);

    return () => {
      io?.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", handleResize);
      reduceMotionQuery.removeEventListener("change", handleResize);
    };
  }, []);

  const jumpToStep = (index: number) => {
    const section = sectionRef.current;
    const firstNode = nodeRefs.current[0];
    const lastNode = nodeRefs.current[nodeRefs.current.length - 1];
    if (!section || !firstNode || !lastNode) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const headerEl = document.querySelector<HTMLElement>(".site-header");
    const freshLayout: CachedLayoutInfo = {
      isSticky: window.getComputedStyle(section).position === "sticky",
      headerHeight: headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 88,
    };
    layoutCacheRef.current = freshLayout;

    const { firstCenter, startCenterY, totalSpan, isSticky, endSectionBottom } =
      getTimelineMetrics(section, firstNode, lastNode, freshLayout);
    const ratio = index === 0 ? 0 : index / Math.max(1, workSteps.length - 1);
    const targetFirstCenter = startCenterY - ratio * totalSpan;
    const projectsEl = document.querySelector<HTMLElement>(".projects");
    const stuckOverlap =
      isSticky && projectsEl
        ? Math.max(0, endSectionBottom - projectsEl.getBoundingClientRect().top)
        : 0;
    const deltaY = firstCenter - targetFirstCenter - (ratio < 1 ? stuckOverlap : 0);

    setActiveIndex(index);
    window.scrollBy({
      top: deltaY,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const activeStep = workSteps[activeIndex] ?? workSteps[0];
  const progressRatio = (activeIndex + 1) / workSteps.length;

  return (
    <section
      ref={sectionRef}
      className="process section"
      id="process"
      aria-labelledby="process-title"
    >
      <div className="wrap process-layout">
        <div className="process-aside">
          <div className="process-head-copy">
            <p className="process-eyebrow">
              <span aria-hidden="true" />
              CARA KERJA KAMI
            </p>
            <h2 id="process-title">
              Dari obrolan pertama
              <br />
              sampai <span>siap tayang.</span>
            </h2>
            <p className="process-summary">
              Tahapannya jelas dan Anda terlibat dalam setiap keputusan penting sebelum website diluncurkan.
            </p>
          </div>

          <div
            className={`process-tracker${activeIndex === workSteps.length - 1 ? " is-complete" : ""}`}
            aria-live="polite"
          >
            <div className="process-tracker-count">
              <strong>0{activeIndex + 1}</strong>
              <span>/ 0{workSteps.length}</span>
            </div>
            <p className="process-tracker-title">{activeStep.title}</p>
            <p className="process-tracker-output">{activeStep.output}</p>
            <div className="process-tracker-bar" aria-hidden="true">
              <span style={{ transform: `scaleX(${progressRatio})` }} />
            </div>
          </div>
        </div>

        <ol className="process-timeline">
          {workSteps.map(({ title, text, output, icon: Icon }, index) => {
            const isActive = index === activeIndex;
            const isPassed = index < activeIndex;
            const stateClass = isActive ? " is-active" : isPassed ? " is-passed" : "";

            return (
              <li
                ref={(el) => {
                  stepRefs.current[index] = el;
                }}
                className={`process-step${stateClass}`}
                key={title}
              >
                <button
                  ref={(el) => {
                    nodeRefs.current[index] = el;
                  }}
                  type="button"
                  className="process-step-node"
                  aria-label={`Tahap 0${index + 1}: ${title}`}
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => jumpToStep(index)}
                >
                  <Icon size={20} strokeWidth={2} aria-hidden="true" />
                </button>

                <article className="process-step-card">
                  <div className="process-step-head">
                    <h3>{title}</h3>
                    <span className="process-step-num" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>
                  <p className="process-step-desc">{text}</p>
                  <p className="process-step-output">
                    <span className="process-step-check" aria-hidden="true">
                      <Check size={11} strokeWidth={3} />
                    </span>
                    <span>{output}</span>
                  </p>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
