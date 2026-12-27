"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Orchestrates fluid, nature-themed GSAP ScrollTrigger transitions across the landing page:
 * 1. SVG/WebGL-style Water-Ripple Displacement Filter driven by scroll
 * 2. Pinned Overlapping Sections (Hero -> Mission)
 * 3. Cinematic Section Transitions (scale, y, opacity)
 * 4. Horizontal Botanical Wipe Scroll Transition (Interactive Map & Story)
 * 5. Organic Clip-Path Reveals (FAQ & Partners)
 */
export default function ScrollNatureOrchestrator() {
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1. GSAP Water-Ripple Displacement Transition (animated SVG displacement driven by scroll)
      if (turbulenceRef.current && displacementRef.current) {
        gsap.to(turbulenceRef.current, {
          attr: { baseFrequency: "0.012 0.024" },
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.2,
          },
          ease: "none",
        });

        // Pulse water-ripple intensity on scroll
        ScrollTrigger.create({
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const vel = Math.min(Math.abs(self.getVelocity()) / 180, 14);
            if (displacementRef.current) {
              gsap.to(displacementRef.current, {
                attr: { scale: vel },
                duration: 0.35,
                ease: "power2.out",
                overwrite: "auto",
              });
            }
          },
        });
      }

      // 2. GSAP Pinned Overlapping Section (Mission overlaps Hero smoothly)
      const missionEl = document.querySelector("#mission");
      if (missionEl) {
        gsap.fromTo(
          missionEl,
          { y: 60, opacity: 0.85 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: missionEl,
              start: "top 95%",
              end: "top 35%",
              scrub: 0.8,
            },
          }
        );
      }

      // 3. GSAP Cinematic Section Transitions (Future Generations & Blog)
      const cinematicSelectors = ["#future-generations", "#initiatives"];
      cinematicSelectors.forEach((sel) => {
        const el = document.querySelector(sel);
        if (!el) return;
        gsap.fromTo(
          el,
          { scale: 0.96, y: 40, opacity: 0.7 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              end: "top 40%",
              scrub: 0.9,
            },
          }
        );
      });

      // 4. GSAP Horizontal Wipe Scroll Transition (Interactive Tunisia Map & Story)
      const wipeSelectors = ["#tunisia-map", "#about"];
      wipeSelectors.forEach((sel) => {
        const el = document.querySelector(sel);
        if (!el) return;
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 18% 0% 0% round 24px)", opacity: 0.8 },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              end: "top 35%",
              scrub: 0.85,
            },
          }
        );
      });

      // 5. GSAP Organic Leaf/Drop Clip-Path Reveal (FAQ & Partners)
      const clipSelectors = ["#faq", "#partners"];
      clipSelectors.forEach((sel) => {
        const el = document.querySelector(sel);
        if (!el) return;
        gsap.fromTo(
          el,
          { clipPath: "inset(6% 4% 6% 4% round 36px)", y: 30 },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              end: "top 40%",
              scrub: 0.8,
            },
          }
        );
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <svg className="hidden" aria-hidden="true">
      <defs>
        <filter id="water-displacement-filter">
          <feTurbulence
            ref={turbulenceRef}
            type="fractalNoise"
            baseFrequency="0.008 0.016"
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap
            ref={displacementRef}
            in="SourceGraphic"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
