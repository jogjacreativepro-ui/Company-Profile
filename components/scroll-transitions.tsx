"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { animate, inView, scroll } from "motion";

let lastPathname: string | null = null;

const revealSelectors = [
  ".section-head-main",
  ".section-summary",
  ".service-card",
  ".advantage-card",
  ".package-card",
  ".project-card",
  ".faq-intro",
  ".faq-item",
  ".contact-intro",
  ".contact-map-wrap",
  ".service-detail-panel",
  ".service-reference-card",
];

export function ScrollTransitions() {
  const pathname = usePathname();

  useEffect(() => {
    const isClientTransition = lastPathname !== null && lastPathname !== pathname;
    lastPathname = pathname;

    if (isClientTransition && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const reduceMotion = reduceMotionQuery.matches;

    const items = Array.from(
      document.querySelectorAll<HTMLElement>(revealSelectors.join(",")),
    );
    const heroSection = document.querySelector<HTMLElement>(".hero");
    const processSection = document.querySelector<HTMLElement>(".process");
    const guideSection = document.querySelector<HTMLElement>(".service-guide-section");
    const headerEl = document.querySelector<HTMLElement>(".site-header");
    const root = document.documentElement;
    const cleanups: VoidFunction[] = [];

    // Read viewport geometry in one pass before mutating classes to avoid forced layout thrashing.
    const viewportThreshold = window.innerHeight * 0.96;
    const deferredItems: HTMLElement[] = [];
    if (!reduceMotion) {
      for (const item of items) {
        if (item.getBoundingClientRect().top >= viewportThreshold) {
          deferredItems.push(item);
        }
      }
    }

    if (deferredItems.length > 0) {
      root.classList.add("has-scroll-reveal");

      const groups = new Map<HTMLElement, HTMLElement[]>();
      deferredItems.forEach((item) => {
        item.classList.add("scroll-reveal-item");
        const groupRoot = item.closest<HTMLElement>(".service-reference-grid") ?? item.parentElement;
        if (!groupRoot) return;
        const siblings = groups.get(groupRoot) ?? [];
        siblings.push(item);
        groups.set(groupRoot, siblings);
      });

      groups.forEach((siblings) => {
        siblings.forEach((item, index) => {
          item.style.setProperty("--reveal-delay", `${Math.min(index * 55, 220)}ms`);
        });
      });

      const revealed = new WeakSet<Element>();
      const revealItem = (element: HTMLElement) => {
        if (revealed.has(element)) return;
        revealed.add(element);

        const delay = Number.parseFloat(element.style.getPropertyValue("--reveal-delay")) || 0;
        const controls = animate(
          element,
          { opacity: 1, translate: "0px 0px" },
          {
            duration: 0.65,
            delay: delay / 1000,
            ease: [0.16, 1, 0.3, 1],
          },
        );
        cleanups.push(() => controls.stop());
        controls.finished
          .then(() => {
            if (!element.isConnected) return;
            element.classList.remove("scroll-reveal-item");
            element.style.removeProperty("opacity");
            element.style.removeProperty("translate");
            element.style.removeProperty("--reveal-delay");
          })
          .catch(() => {});
      };

      cleanups.push(
        inView(
          deferredItems,
          (element) => {
            revealItem(element as HTMLElement);
          },
          { amount: 0.04, margin: "0px 0px -36px 0px" },
        ),
      );
    }

    // Apply sticky stacking only to key focal transitions on desktop.
    const syncStickyOffsets = () => {
      if (reduceMotion || !desktopQuery.matches) {
        root.classList.remove("has-sticky-hero", "has-sticky-process", "has-sticky-service-guide");
        heroSection?.style.removeProperty("--sticky-top");
        processSection?.style.removeProperty("--sticky-top");
        guideSection?.style.removeProperty("--sticky-top");
        return;
      }

      const vh = window.innerHeight;
      const headerHeight = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 88;
      const heroHeight = heroSection ? Math.round(heroSection.getBoundingClientRect().height) : 0;
      const processHeight = processSection ? Math.round(processSection.getBoundingClientRect().height) : 0;
      const guideHeight = guideSection ? Math.round(guideSection.getBoundingClientRect().height) : 0;

      if (heroSection) {
        heroSection.style.setProperty("--sticky-top", `${Math.min(0, vh - heroHeight)}px`);
        root.classList.add("has-sticky-hero");
      }

      if (processSection) {
        processSection.style.setProperty("--sticky-top", `${Math.min(headerHeight, vh - processHeight)}px`);
        root.classList.add("has-sticky-process");
      }

      if (guideSection) {
        guideSection.style.setProperty("--sticky-top", `${Math.min(headerHeight, vh - guideHeight)}px`);
        root.classList.add("has-sticky-service-guide");
      }
    };

    syncStickyOffsets();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(syncStickyOffsets);
      if (heroSection) observer.observe(heroSection);
      if (processSection) observer.observe(processSection);
      if (guideSection) observer.observe(guideSection);
      cleanups.push(() => observer.disconnect());
    }

    window.addEventListener("resize", syncStickyOffsets, { passive: true });
    desktopQuery.addEventListener("change", syncStickyOffsets);
    cleanups.push(() => {
      window.removeEventListener("resize", syncStickyOffsets);
      desktopQuery.removeEventListener("change", syncStickyOffsets);
    });

    // Compositor-only transform/opacity scroll transitions (zero clip-path repaints).
    if (!reduceMotion) {
      const compact = window.matchMedia("(max-width: 767px)").matches;
      const factor = compact ? 0.5 : 1;

      const servicesSection = document.querySelector<HTMLElement>(".services");
      const heroCopy = document.querySelector<HTMLElement>(".hero-copy");

      if (servicesSection && heroCopy) {
        cleanups.push(
          scroll(
            animate(
              heroCopy,
              { y: [0, Math.round(-36 * factor)], opacity: [1, 0.35] },
              { ease: "linear" },
            ),
            { target: servicesSection, offset: ["start end", "start 88px"] },
          ),
          () => {
            heroCopy.style.removeProperty("transform");
            heroCopy.style.removeProperty("opacity");
          },
        );
      }

      const bindSurfaceScaleReveal = (sectionSelector: string, surfaceSelector: string) => {
        const sectionEl = document.querySelector<HTMLElement>(sectionSelector);
        const surfaceEl = document.querySelector<HTMLElement>(surfaceSelector);
        if (!sectionEl || !surfaceEl) return;

        cleanups.push(
          scroll(
            animate(
              surfaceEl,
              {
                y: [compact ? 12 : 20, 0],
                scale: [compact ? 0.99 : 0.985, 1],
              },
              { ease: "linear" },
            ),
            { target: sectionEl, offset: ["start 94%", "start 26%"] },
          ),
          () => {
            surfaceEl.style.removeProperty("transform");
          },
        );
      };

      const bindCardScaleReveal = (
        sectionSelector: string,
        cardSelector: string,
        yOffset: number,
        startScale: number,
        startOpacity: number,
        endOffset: "start 46%" | "start 54%",
      ) => {
        const sectionEl = document.querySelector<HTMLElement>(sectionSelector);
        const cardEl = document.querySelector<HTMLElement>(cardSelector);
        if (!sectionEl || !cardEl) return;

        cleanups.push(
          scroll(
            animate(
              cardEl,
              {
                y: [Math.round(yOffset * factor), 0],
                scale: [startScale, 1],
                opacity: [startOpacity, 1],
              },
              { ease: "linear" },
            ),
            { target: sectionEl, offset: ["start 96%", endOffset] },
          ),
          () => {
            cardEl.style.removeProperty("transform");
            cardEl.style.removeProperty("opacity");
          },
        );
      };

      bindSurfaceScaleReveal(".projects", ".projects .projects-surface");
      bindSurfaceScaleReveal(".service-reference-section", ".service-reference-section .service-reference-surface");
      bindCardScaleReveal(".contact", ".contact .contact-card", 22, compact ? 0.985 : 0.975, 0.88, "start 46%");
      bindCardScaleReveal(
        ".service-cta-section",
        ".service-cta-section .service-cta-card",
        16,
        compact ? 0.985 : 0.978,
        0.9,
        "start 54%",
      );

      const referenceSection = document.querySelector<HTMLElement>(".service-reference-section");
      const referenceHeading = document.querySelector<HTMLElement>(".service-reference-heading");
      const referenceSlots = Array.from(document.querySelectorAll<HTMLElement>(".service-reference-slot"));

      if (referenceSection && referenceHeading) {
        cleanups.push(
          scroll(
            animate(
              referenceHeading,
              { y: [Math.round(24 * factor), 0] },
              { ease: "linear" },
            ),
            { target: referenceSection, offset: ["start 96%", "start 32%"] },
          ),
        );
      }

      if (referenceSection && referenceSlots.length > 0) {
        const wideQuery = window.matchMedia("(min-width: 1024px)");
        let slotStops: VoidFunction[] = [];

        const bindReferenceSlots = () => {
          slotStops.forEach((stop) => stop());
          slotStops = [];
          referenceSlots.forEach((slot) => slot.style.removeProperty("transform"));

          if (!wideQuery.matches) return;

          // Only offset the middle column on 3-column desktop to keep scroll cost minimal.
          referenceSlots.forEach((slot, index) => {
            if (index % 3 !== 1) return;
            slotStops.push(
              scroll(
                animate(slot, { y: [22, -18] }, { ease: "linear" }),
                { target: referenceSection, offset: ["start end", "end start"] },
              ),
            );
          });
        };

        bindReferenceSlots();
        wideQuery.addEventListener("change", bindReferenceSlots);
        cleanups.push(() => {
          slotStops.forEach((stop) => stop());
          wideQuery.removeEventListener("change", bindReferenceSlots);
          referenceSlots.forEach((slot) => slot.style.removeProperty("transform"));
        });
      }
    }

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      root.classList.remove(
        "has-scroll-reveal",
        "has-sticky-hero",
        "has-sticky-process",
        "has-sticky-service-guide",
      );
      heroSection?.style.removeProperty("--sticky-top");
      processSection?.style.removeProperty("--sticky-top");
      guideSection?.style.removeProperty("--sticky-top");
      deferredItems.forEach((item) => {
        item.classList.remove("scroll-reveal-item");
        item.style.removeProperty("opacity");
        item.style.removeProperty("translate");
        item.style.removeProperty("--reveal-delay");
      });
    };
  }, [pathname]);

  return null;
}
