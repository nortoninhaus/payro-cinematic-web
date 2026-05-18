"use client";

import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "motion/react";
import Link from "next/link";
import { BuildingScene } from "@/components/BuildingScene";

/* ── Fade-in Section Wrapper ──────────────────────────── */
function RevealSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.2, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    return heroScrollProgress.on("change", (latest) => {
      setProgress(latest);
    });
  }, [heroScrollProgress]);

  // Parallax effects for hero text - move it up slightly to avoid covering building, keep prominent longer
  const y1 = useTransform(heroScrollProgress, [0, 1], [0, -120]);
  const opacity1 = useTransform(heroScrollProgress, [0.8, 1], [1, 0]); // Only fade out at the very end when transitioning

  // Scroll indicator fade
  const scrollIndicatorOpacity = useTransform(heroScrollProgress, [0, 0.12], [1, 0]);

  // Building exit animation (subtle fade + downward movement)
  const buildingY = useTransform(heroScrollProgress, [0.85, 1], ["0%", "15%"]);
  const buildingOpacity = useTransform(heroScrollProgress, [0.85, 1], [1, 0]);

  return (
    <main className="relative bg-transparent min-h-screen selection:bg-payro-stone/30">

      {/* ─── FIXED 3D BACKGROUND ─────────────────────────────── */}
      <motion.div style={{ y: buildingY, opacity: buildingOpacity }} className="fixed inset-0 w-full h-screen overflow-hidden z-0">
        <BuildingScene scrollProgress={progress} />
        {/* Very subtle overlay for text readability — minimal to let scene shine */}
        <div className="absolute inset-0 bg-black/10 pointer-events-none z-0" />
      </motion.div>

      {/* ─── 1. HERO SECTION ──────────────────────────────────── */}
      <section ref={heroRef} className="relative h-[200vh] z-10">
        <div className="sticky top-0 h-screen w-full overflow-hidden pointer-events-none">
          {/* Hero Text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4 z-10"
          >
            <motion.div style={{ y: y1, opacity: opacity1 }} className="-mt-16 md:-mt-24">
              <h1 className="text-6xl md:text-8xl lg:text-9xl font-serif text-payro-light mb-6 tracking-tight drop-shadow-2xl"
                  style={{ textShadow: '0 4px 40px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.5)' }}>
                Arquitectura<br />con Propósito
              </h1>
              <p className="text-lg md:text-xl text-payro-light/70 max-w-xl mx-auto font-light tracking-wide"
                 style={{ textShadow: '0 2px 20px rgba(0,0,0,0.8)' }}>
                Desarrollos inmobiliarios que redefinen el horizonte y elevan la calidad de vida.
              </p>
            </motion.div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            style={{ opacity: scrollIndicatorOpacity }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3 pointer-events-none"
          >
            <span className="text-payro-light/50 text-xs tracking-[0.3em] uppercase">Scroll</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-[1px] h-10 bg-gradient-to-b from-payro-light/50 to-transparent"
            />
          </motion.div>
        </div>
      </section>

      {/* ─── 2. ESENCIA SECTION ──────────────────────────── */}
      <section id="esencia" className="relative min-h-screen flex items-center py-24 overflow-hidden z-10"
               style={{ background: 'linear-gradient(180deg, #0A0A0A 0%, #080808 100%)' }}>
        <div className="container mx-auto px-8 md:px-16 grid grid-cols-1 md:grid-cols-2 gap-16 relative z-10">
          <RevealSection className="flex flex-col justify-center bg-white/5 p-12 backdrop-blur-xl border border-payro-light/10 rounded-sm">
            <h2 className="text-sm tracking-[0.3em] uppercase text-payro-concrete mb-4">La Esencia</h2>
            <h3 className="text-4xl md:text-6xl font-serif text-payro-light mb-8 leading-tight">
              Diseño que perdura<br />en el tiempo
            </h3>
            <p className="text-payro-light/70 text-lg font-light leading-relaxed mb-8">
              En Payró, no solo construimos edificios; creamos legados. Cada línea, cada material y cada espacio está pensado para generar una experiencia sensorial única, fusionando funcionalidad con un diseño estético impecable.
            </p>
            <button className="self-start px-8 py-4 bg-payro-stone text-payro-bg uppercase tracking-widest text-sm hover:bg-payro-light transition-colors duration-300">
              Descubrir Visión
            </button>
          </RevealSection>
          <RevealSection delay={0.2} className="hidden md:flex items-center justify-center">
            <div className="w-full aspect-square bg-gradient-to-br from-payro-stone/10 to-transparent border border-payro-stone/10 flex items-center justify-center backdrop-blur-sm">
              <span className="text-8xl font-serif text-payro-stone/20">P</span>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ─── 3. PROYECTOS SECTION ────────────────────────── */}
      <section id="proyectos" className="relative py-32 z-10"
               style={{ background: 'linear-gradient(180deg, #080808 0%, #070707 100%)' }}>
        <div className="container mx-auto px-8 md:px-16">
          <RevealSection>
            <div className="flex justify-between items-end mb-16">
              <h2 className="text-4xl md:text-6xl font-serif text-payro-light">Proyectos<br />Destacados</h2>
              <button className="hidden md:block pb-2 border-b border-payro-stone/50 text-payro-light/80 hover:text-payro-light hover:border-payro-light transition-all uppercase tracking-widest text-sm">
                Ver Todos
              </button>
            </div>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <RevealSection delay={0.1}>
              <div className="group cursor-pointer">
                <div className="w-full aspect-[4/5] bg-payro-stone/8 overflow-hidden relative mb-6 border border-payro-stone/15">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
                  <div className="w-full h-full bg-gradient-to-br from-payro-concrete/15 to-payro-stone/5 group-hover:scale-105 transition-transform duration-700" />
                </div>
                <h3 className="text-2xl font-serif text-payro-light mb-2">Torre LUMA</h3>
                <p className="text-payro-stone text-sm tracking-widest uppercase">Residencial • 2025</p>
              </div>
            </RevealSection>

            <RevealSection delay={0.2}>
              <div className="group cursor-pointer md:mt-24">
                <div className="w-full aspect-[4/5] bg-payro-stone/8 overflow-hidden relative mb-6 border border-payro-stone/15">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
                  <div className="w-full h-full bg-gradient-to-br from-payro-concrete/15 to-payro-stone/5 group-hover:scale-105 transition-transform duration-700" />
                </div>
                <h3 className="text-2xl font-serif text-payro-light mb-2">Edificio VÉRTICE</h3>
                <p className="text-payro-stone text-sm tracking-widest uppercase">Comercial • 2026</p>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ─── 4. PROCESO SECTION ──────────────────────────── */}
      <section className="py-32 bg-payro-stone/90 text-payro-bg relative overflow-hidden z-10">
        <div className="container mx-auto px-8 md:px-16 text-center max-w-4xl">
          <RevealSection>
            <h2 className="text-3xl md:text-5xl font-serif mb-12">Un enfoque riguroso desde la concepción hasta la entrega.</h2>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left">
            <RevealSection delay={0.1}>
              <span className="text-payro-bg/50 text-lg font-bold mb-4 block">01</span>
              <h4 className="text-xl font-serif mb-4">Investigación</h4>
              <p className="text-payro-bg/80 font-light">Análisis profundo del entorno y potencial del sitio para maximizar el valor.</p>
            </RevealSection>
            <RevealSection delay={0.2}>
              <span className="text-payro-bg/50 text-lg font-bold mb-4 block">02</span>
              <h4 className="text-xl font-serif mb-4">Diseño</h4>
              <p className="text-payro-bg/80 font-light">Colaboración con arquitectos de clase mundial para crear formas atemporales.</p>
            </RevealSection>
            <RevealSection delay={0.3}>
              <span className="text-payro-bg/50 text-lg font-bold mb-4 block">03</span>
              <h4 className="text-xl font-serif mb-4">Ejecución</h4>
              <p className="text-payro-bg/80 font-light">Construcción meticulosa utilizando materiales premium y tecnología avanzada.</p>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ─── 5. CONTACTO SECTION ─────────────────────────── */}
      <section id="contacto" className="py-32 relative z-10"
               style={{ background: 'linear-gradient(180deg, #080808 0%, #050505 100%)' }}>
        <div className="container mx-auto px-8 md:px-16 text-center">
          <RevealSection>
            <h2 className="text-5xl md:text-8xl font-serif text-payro-light mb-12">Iniciemos<br />algo extraordinario</h2>
            <a href="mailto:contacto@payro.com" className="inline-block border border-payro-stone px-12 py-6 text-payro-light hover:bg-payro-stone hover:text-payro-bg transition-all duration-300 uppercase tracking-widest">
              Contactar a Payró
            </a>
          </RevealSection>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────── */}
      <footer className="py-8 border-t border-payro-stone/20 bg-[#050505] z-10 relative">
        <div className="container mx-auto px-8 md:px-16 flex flex-col md:flex-row justify-between items-center gap-4 text-payro-light/50 text-sm">
          <p>© {new Date().getFullYear()} Payró Desarrollos. Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-payro-light transition-colors">Instagram</Link>
            <Link href="#" className="hover:text-payro-light transition-colors">LinkedIn</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
