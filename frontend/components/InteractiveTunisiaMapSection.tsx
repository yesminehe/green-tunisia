"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
    Building2,
    MapPin,
    Pause,
    Play,
    ShieldCheck,
    Sprout,
    TreePine,
    Users,
    Wind,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import mapData from "./tunisiaMapData.json";

interface Governorate {
  id: string;
  name: string;
  arabic: string;
  region: string;
  trees: number;
  volunteers: number;
  donors: number;
  co2: string;
  species: string;
  project: string;
  companies: string[];
  d: string;
}

const GOVERNORATES: Governorate[] = mapData.paths as Governorate[];

export default function InteractiveTunisiaMapSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const mapWrapRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const fallingLeavesRef = useRef<HTMLDivElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);

  const [selectedGov, setSelectedGov] = useState<Governorate>(
    GOVERNORATES.find((g) => g.name === "Jendouba") || GOVERNORATES[0],
  );
  const [hoveredGov, setHoveredGov] = useState<Governorate | null>(null);
  const [isAutoTour, setIsAutoTour] = useState(true);

  // Auto-tour cycle
  useEffect(() => {
    if (!isAutoTour) return;
    const interval = setInterval(() => {
      setSelectedGov((prev) => {
        const idx = GOVERNORATES.findIndex((g) => g.id === prev.id);
        return GOVERNORATES[(idx + 1) % GOVERNORATES.length];
      });
    }, 4500);
    return () => clearInterval(interval);
  }, [isAutoTour]);

  // Scroll-triggered GSAP choreography
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1. GSAP ScrollTrigger clip-path reveal on the section
      if (sectionRef.current) {
        gsap.fromTo(
          sectionRef.current,
          { clipPath: "inset(6% 6% 6% 6% round 40px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 95%",
              end: "top 35%",
              scrub: 0.8,
            },
          },
        );
      }

      // 2. GSAP cinematic header reveal
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 40, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 85%",
              toggleActions: "play reverse play reverse",
            },
          },
        );
      }

      // 3. GSAP horizontal wipe scroll transitions on flanking panels
      if (leftPanelRef.current) {
        gsap.fromTo(
          leftPanelRef.current,
          { clipPath: "inset(0% 100% 0% 0%)", x: -30, opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            x: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              end: "top 25%",
              scrub: 0.8,
            },
          },
        );
      }

      if (rightPanelRef.current) {
        gsap.fromTo(
          rightPanelRef.current,
          { clipPath: "inset(0% 0% 0% 100%)", x: 30, opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            x: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              end: "top 25%",
              scrub: 0.8,
            },
          },
        );
      }

      // 4. Centered map scale & float reveal
      if (mapWrapRef.current) {
        gsap.fromTo(
          mapWrapRef.current,
          { scale: 0.88, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: mapWrapRef.current,
              start: "top 82%",
              toggleActions: "play reverse play reverse",
            },
          },
        );
      }

      // 5. Falling Leaves on Section Opening
      if (fallingLeavesRef.current) {
        const leaves =
          fallingLeavesRef.current.querySelectorAll(".falling-leaf");
        leaves.forEach((leaf, i) => {
          const driftX = (i % 2 === 0 ? 1 : -1) * (35 + (i % 4) * 18);
          const rot = (i % 2 === 0 ? 1 : -1) * (140 + i * 25);
          gsap.fromTo(
            leaf,
            { y: -80, x: 0, rotation: 0, opacity: 0 },
            {
              y: 520 + (i % 3) * 90,
              x: driftX,
              rotation: rot,
              opacity: 0.85,
              duration: 2.6 + (i % 4) * 0.45,
              delay: i * 0.12,
              ease: "power1.inOut",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 80%",
                toggleActions: "play none none reset",
              },
              onComplete: () => {
                gsap.to(leaf, { opacity: 0, duration: 0.6 });
              },
            },
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // GSAP Water-Ripple Displacement + Panel Transition on Governorate Switch
  useEffect(() => {
    if (leftPanelRef.current && rightPanelRef.current) {
      gsap.fromTo(
        [leftPanelRef.current, rightPanelRef.current],
        { y: 12, opacity: 0.65 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: "power2.out" },
      );
    }

    if (displacementRef.current) {
      gsap.fromTo(
        displacementRef.current,
        { attr: { scale: 12 } },
        { attr: { scale: 0 }, duration: 0.7, ease: "power3.out" },
      );
    }
  }, [selectedGov.id]);

  const handleSelectGov = (gov: Governorate) => {
    setIsAutoTour(false);
    setSelectedGov(gov);
  };

  return (
    <section
      ref={sectionRef}
      id="tunisia-map"
      className="relative w-full bg-transparent py-20 sm:py-28 px-4 sm:px-8 lg:px-14 overflow-hidden"
    >
      {/* Falling Botanical Leaves Overlay on Section Opening */}
      <div
        ref={fallingLeavesRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden z-20"
      >
        {[
          { left: "4%", color: "#15803d", size: 22 },
          { left: "8%", color: "#65a30d", size: 18 },
          { left: "12%", color: "#059669", size: 26 },
          { left: "16%", color: "#16a34a", size: 16 },
          { left: "21%", color: "#84cc16", size: 21 },
          { left: "25%", color: "#0d9488", size: 24 },
          { left: "29%", color: "#15803d", size: 17 },
          { left: "34%", color: "#65a30d", size: 23 },
          { left: "38%", color: "#16a34a", size: 19 },
          { left: "43%", color: "#059669", size: 25 },
          { left: "47%", color: "#84cc16", size: 20 },
          { left: "51%", color: "#15803d", size: 18 },
          { left: "55%", color: "#0d9488", size: 23 },
          { left: "59%", color: "#65a30d", size: 21 },
          { left: "64%", color: "#16a34a", size: 26 },
          { left: "68%", color: "#059669", size: 17 },
          { left: "73%", color: "#84cc16", size: 22 },
          { left: "77%", color: "#15803d", size: 25 },
          { left: "81%", color: "#0d9488", size: 19 },
          { left: "85%", color: "#65a30d", size: 23 },
          { left: "89%", color: "#059669", size: 18 },
          { left: "92%", color: "#16a34a", size: 21 },
          { left: "95%", color: "#84cc16", size: 16 },
          { left: "98%", color: "#15803d", size: 20 },
        ].map((item, idx) => (
          <svg
            key={idx}
            className="falling-leaf absolute -top-10 opacity-0"
            style={{ left: item.left, width: item.size, height: item.size }}
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22L6.66 19.7C7.14 19.87 7.64 20 8 20C19 20 22 3 22 3C21 5 14 5.25 9 6.25C4 7.25 2 11.5 2 13.5C2 15.5 3.75 17.25 3.75 17.25C7 8 17 8 17 8Z"
              fill={item.color}
              fillOpacity="0.75"
            />
          </svg>
        ))}
      </div>

      {/* Hidden SVG Water-Ripple Displacement Filter */}
      <svg className="hidden" aria-hidden="true">
        <defs>
          <filter id="map-water-ripple">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.02 0.03"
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

      <div className="max-w-[1440px] mx-auto">
        {/* Centered Header */}
        <div
          ref={headerRef}
          className="text-center max-w-3xl mx-auto mb-12 sm:mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-900/10 border border-emerald-800/15 text-emerald-900 text-xs font-mono font-bold tracking-widest uppercase mb-4">
            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
            <span>LIVE NATIONAL TELEMETRY • 24 GOVERNORATES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[50px] font-black text-[#112918] tracking-tight leading-[1.1]">
            Explore Reforestation Across{" "}
            <span className="font-serif italic font-normal text-emerald-700">
              Every Governorate.
            </span>
          </h2>
          <p className="text-[#45664e] text-sm sm:text-base mt-3 max-w-2xl mx-auto">
            Click any governorate on the map to inspect planted trees, active
            volunteers, native species, and corporate sponsors.
          </p>
        </div>

        {/* 3-Column Layout: Left Details — Centered Map (No Background) — Right Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* LEFT FLANKING DETAILS (Botanical Leaf Cards) */}
          <div
            ref={leftPanelRef}
            className="lg:col-span-4 space-y-6 order-2 lg:order-1"
          >
            {/* Leaf Card 1: Governorate Identity & Project */}
            <div className="relative p-7 sm:p-8 rounded-tl-[72px] rounded-br-[72px] rounded-tr-[8px] rounded-bl-[8px] bg-gradient-to-br from-white/95 to-[#edf7ee]/90 backdrop-blur-md border border-emerald-600/20 shadow-md hover:shadow-lg transition-all overflow-hidden">
              <svg
                className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none text-emerald-700"
                viewBox="0 0 200 120"
                preserveAspectRatio="none"
              >
                <path
                  d="M10,110 Q100,60 190,10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M55,85 Q75,55 105,48 M95,62 Q115,35 145,28 M75,74 Q95,95 125,88"
                  stroke="currentColor"
                  strokeWidth="1"
                  fill="none"
                />
              </svg>
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                    {selectedGov.region}
                  </span>
                  <span
                    dir="rtl"
                    className="text-lg font-bold text-emerald-800"
                  >
                    {selectedGov.arabic}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-[#112918] tracking-tight">
                  {selectedGov.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#4a6953] mt-1.5 font-medium">
                  {selectedGov.project}
                </p>
              </div>
            </div>

            {/* Leaf Card 2: Trees Planted & CO2 Offset */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative p-5 sm:p-6 rounded-tl-[52px] rounded-br-[52px] rounded-tr-[6px] rounded-bl-[6px] bg-gradient-to-br from-white/95 to-[#edf7ee]/90 backdrop-blur-md border border-emerald-600/20 shadow-md overflow-hidden">
                <svg
                  className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none text-emerald-700"
                  viewBox="0 0 120 100"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M5,95 Q60,50 115,5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>
                <div className="relative z-10">
                  <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] font-mono font-bold uppercase">
                    <TreePine className="w-3.5 h-3.5" />
                    <span>Trees</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#112918] font-mono mt-1.5">
                    {selectedGov.trees.toLocaleString()}
                  </div>
                  <p className="text-[11px] text-[#5b7863] mt-0.5">
                    Planted &amp; tracked
                  </p>
                </div>
              </div>

              <div className="relative p-5 sm:p-6 rounded-tl-[52px] rounded-br-[52px] rounded-tr-[6px] rounded-bl-[6px] bg-gradient-to-br from-white/95 to-[#edf7ee]/90 backdrop-blur-md border border-emerald-600/20 shadow-md overflow-hidden">
                <svg
                  className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none text-teal-700"
                  viewBox="0 0 120 100"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M5,95 Q60,50 115,5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>
                <div className="relative z-10">
                  <div className="flex items-center gap-1.5 text-teal-700 text-[11px] font-mono font-bold uppercase">
                    <Wind className="w-3.5 h-3.5" />
                    <span>CO₂ Offset</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#112918] font-mono mt-1.5">
                    {selectedGov.co2}
                  </div>
                  <p className="text-[11px] text-[#5b7863] mt-0.5">
                    Annual capture
                  </p>
                </div>
              </div>
            </div>

            {/* Leaf Card 3: Native Species */}
            <div className="relative p-6 sm:p-7 rounded-tl-[64px] rounded-br-[64px] rounded-tr-[8px] rounded-bl-[8px] bg-gradient-to-br from-white/95 to-[#edf7ee]/90 backdrop-blur-md border border-emerald-600/20 shadow-md overflow-hidden">
              <svg
                className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none text-emerald-700"
                viewBox="0 0 200 100"
                preserveAspectRatio="none"
              >
                <path
                  d="M10,90 Q100,50 190,10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-800 mb-2">
                  <Sprout className="w-4 h-4 text-emerald-600" />
                  <span>Native Species</span>
                </div>
                <p className="text-sm font-semibold text-[#112918] leading-relaxed">
                  {selectedGov.species}
                </p>
              </div>
            </div>
          </div>

          {/* CENTER: PURE TRANSPARENT SVG MAP (NO BACKGROUND BOX) */}
          <div
            ref={mapWrapRef}
            className="lg:col-span-4 flex flex-col items-center justify-center relative order-1 lg:order-2 py-2"
          >
            {/* Hover Tooltip */}
            {hoveredGov && (
              <div className="absolute top-2 z-20 px-3.5 py-1.5 rounded-full bg-[#112918] text-white text-xs font-bold shadow-lg pointer-events-none flex items-center gap-2">
                <span>{hoveredGov.name}</span>
                <span className="text-[#d7ee6b] font-mono">
                  {hoveredGov.trees.toLocaleString()} trees
                </span>
              </div>
            )}

            <svg
              viewBox={mapData.viewBox}
              className="w-full max-w-[290px] sm:max-w-[320px] lg:max-w-[340px] h-auto drop-shadow-[0_18px_35px_rgba(16,85,42,0.18)]"
              style={{ filter: "url(#map-water-ripple)" }}
              role="img"
              aria-label="Interactive Map of Tunisia Governorates"
            >
              {GOVERNORATES.map((gov) => {
                const isSelected = gov.id === selectedGov.id;
                const isHovered = hoveredGov?.id === gov.id;
                return (
                  <path
                    key={gov.id}
                    d={gov.d}
                    onClick={() => handleSelectGov(gov)}
                    onMouseEnter={() => setHoveredGov(gov)}
                    onMouseLeave={() => setHoveredGov(null)}
                    className="cursor-pointer transition-all duration-300"
                    fill={
                      isSelected
                        ? "#173a21"
                        : isHovered
                          ? "#2d6a3e"
                          : gov.trees > 45000
                            ? "#589c68"
                            : gov.trees > 30000
                              ? "#7ab887"
                              : "#a5d3ae"
                    }
                    stroke="#f4faf4"
                    strokeWidth={isSelected ? "1.6" : "0.9"}
                    strokeLinejoin="round"
                  />
                );
              })}
            </svg>

            {/* Auto-Tour Toggle Pill */}
            <button
              type="button"
              onClick={() => setIsAutoTour((prev) => !prev)}
              className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 hover:bg-white border border-emerald-900/15 text-xs font-semibold text-[#173a21] shadow-xs transition-all cursor-pointer"
            >
              {isAutoTour ? (
                <Pause className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <Play className="w-3.5 h-3.5 text-emerald-700" />
              )}
              <span>
                {isAutoTour ? "Auto-touring • Pause" : "Resume Auto-tour"}
              </span>
            </button>
          </div>

          {/* RIGHT FLANKING DETAILS (Botanical Leaf Cards) */}
          <div ref={rightPanelRef} className="lg:col-span-4 space-y-6 order-3">
            {/* Leaf Card 4: Volunteers & Donors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative p-5 sm:p-6 rounded-tr-[52px] rounded-bl-[52px] rounded-tl-[6px] rounded-br-[6px] bg-gradient-to-bl from-white/95 to-[#edf7ee]/90 backdrop-blur-md border border-emerald-600/20 shadow-md overflow-hidden">
                <svg
                  className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none text-emerald-700"
                  viewBox="0 0 120 100"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M115,95 Q60,50 5,5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>
                <div className="relative z-10">
                  <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] font-mono font-bold uppercase">
                    <Users className="w-3.5 h-3.5" />
                    <span>Volunteers</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#112918] font-mono mt-1.5">
                    {selectedGov.volunteers.toLocaleString()}
                  </div>
                  <p className="text-[11px] text-[#5b7863] mt-0.5">
                    Active on ground
                  </p>
                </div>
              </div>

              <div className="relative p-5 sm:p-6 rounded-tr-[52px] rounded-bl-[52px] rounded-tl-[6px] rounded-br-[6px] bg-gradient-to-bl from-white/95 to-[#edf7ee]/90 backdrop-blur-md border border-emerald-600/20 shadow-md overflow-hidden">
                <svg
                  className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none text-amber-700"
                  viewBox="0 0 120 100"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M115,95 Q60,50 5,5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>
                <div className="relative z-10">
                  <div className="flex items-center gap-1.5 text-amber-700 text-[11px] font-mono font-bold uppercase">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Donors</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#112918] font-mono mt-1.5">
                    {selectedGov.donors}
                  </div>
                  <p className="text-[11px] text-[#5b7863] mt-0.5">
                    Partner sponsors
                  </p>
                </div>
              </div>
            </div>

            {/* Leaf Card 5: Supporting Organizations */}
            <div className="relative p-6 sm:p-7 rounded-tr-[64px] rounded-bl-[64px] rounded-tl-[8px] rounded-br-[8px] bg-gradient-to-bl from-white/95 to-[#edf7ee]/90 backdrop-blur-md border border-emerald-600/20 shadow-md overflow-hidden">
              <svg
                className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none text-emerald-700"
                viewBox="0 0 200 120"
                preserveAspectRatio="none"
              >
                <path
                  d="M190,110 Q100,60 10,10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M145,85 Q125,55 95,48 M105,62 Q85,35 55,28"
                  stroke="currentColor"
                  strokeWidth="1"
                  fill="none"
                />
              </svg>
              <div className="relative z-10">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-emerald-800 mb-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Supporting Organizations</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedGov.companies.map((company) => (
                    <span
                      key={company}
                      className="px-3 py-1 rounded-full bg-[#edf6ed] border border-emerald-900/10 text-xs font-semibold text-[#173a21]"
                    >
                      {company}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Leaf Card 6: Quick Governorate Selector Pills */}
            <div className="relative p-6 sm:p-7 rounded-tr-[64px] rounded-bl-[64px] rounded-tl-[8px] rounded-br-[8px] bg-gradient-to-bl from-white/95 to-[#edf7ee]/90 backdrop-blur-md border border-emerald-600/20 shadow-md overflow-hidden">
              <svg
                className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none text-emerald-700"
                viewBox="0 0 200 100"
                preserveAspectRatio="none"
              >
                <path
                  d="M190,90 Q100,50 10,10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
              <div className="relative z-10">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#52705a] mb-3">
                  Quick Jump
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Jendouba",
                    "Sfax",
                    "Kasserine",
                    "Béja",
                    "Kairouan",
                    "Nabeul",
                    "Tozeur",
                    "Tataouine",
                  ].map((cityName) => {
                    const gov = GOVERNORATES.find((g) => g.name === cityName);
                    if (!gov) return null;
                    const active = gov.id === selectedGov.id;
                    return (
                      <button
                        key={gov.id}
                        type="button"
                        onClick={() => handleSelectGov(gov)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? "bg-[#173a21] text-white shadow-xs"
                            : "bg-[#edf6ed] text-[#285034] hover:bg-emerald-100"
                        }`}
                      >
                        {gov.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
