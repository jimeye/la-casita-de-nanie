"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Défilement doux, arche, parallaxe, apparitions, fond noir de la galerie et curseur. */
export default function Effects() {
  const pathname = usePathname();
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".site-main");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          revealer.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));

    // Ligne médiane de l'écran : la section sombre qui la touche assombrit la page
    const themer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) main?.setAttribute("data-theme", "dark");
          else main?.removeAttribute("data-theme");
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    document.querySelectorAll("[data-dark]").forEach((el) => themer.observe(el));

    // Au clavier, le pied de page est caché sous le contenu tant qu'on n'est pas en bas
    const footer = document.querySelector(".site-footer");
    const onFooterFocus = (e: Event) => {
      if ((e.target as HTMLElement).matches(":focus-visible")) {
        window.scrollTo(0, document.documentElement.scrollHeight);
      }
    };
    footer?.addEventListener("focusin", onFooterFocus);

    const cleanup = () => {
      revealer.disconnect();
      themer.disconnect();
      footer?.removeEventListener("focusin", onFooterFocus);
      main?.removeAttribute("data-theme");
    };
    if (reduced) return cleanup;

    const lenis = new Lenis({
      lerp: 0.1,
      prevent: () => document.documentElement.dataset.menu === "open",
    });
    const arch = document.querySelector<HTMLElement>(".arch");
    const layers = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];

    const onScroll = () => {
      const vh = window.innerHeight;
      if (arch) {
        const p = clamp01((window.scrollY - vh * 0.2) / (vh * 0.8));
        arch.style.setProperty("--p", p.toFixed(4));
      }
      for (const el of layers) {
        const box = (el.parentElement ?? el).getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) continue;
        const offset = (box.top + box.height / 2 - vh / 2) * Number(el.dataset.parallax);
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      }
    };

    let mouse: { x: number; y: number } | null = null;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !dot.current) return;
      if (!mouse) {
        x = e.clientX;
        y = e.clientY;
        document.documentElement.classList.add("has-cursor");
      }
      mouse = { x: e.clientX, y: e.clientY };
      const target = e.target as Element;
      dot.current.toggleAttribute("data-visible", target.tagName !== "IFRAME");
      dot.current.toggleAttribute("data-hover", Boolean(target.closest?.("a, button")));
    };
    const onOut = (e: PointerEvent) => {
      const to = e.relatedTarget as Element | null;
      if (!to || to.tagName === "IFRAME") dot.current?.removeAttribute("data-visible");
    };
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerout", onOut);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    let frame = requestAnimationFrame(function tick(time) {
      lenis.raf(time);
      if (mouse && dot.current) {
        x += (mouse.x - x) * 0.22;
        y += (mouse.y - y) * 0.22;
        dot.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cleanup();
      cancelAnimationFrame(frame);
      lenis.destroy();
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return <div ref={dot} className="cursor-dot" aria-hidden="true" />;
}
