"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

export function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 transition-all duration-500",
        scrolled ? "bg-payro-bg/80 backdrop-blur-md py-4 border-b border-payro-stone/10" : "bg-transparent"
      )}
    >
      <Link href="/" className="text-2xl tracking-widest font-serif text-payro-light relative z-10">
        {/* TODO: Replace text with actual SVG logo from Payró brand kit */}
        PAYRÓ
      </Link>

      <nav className="hidden md:flex items-center gap-8 text-sm tracking-widest uppercase text-payro-light/80">
        <Link href="#proyectos" className="hover:text-payro-light transition-colors">Proyectos</Link>
        <Link href="#esencia" className="hover:text-payro-light transition-colors">Esencia</Link>
        <Link href="#contacto" className="hover:text-payro-light transition-colors">Contacto</Link>
      </nav>

      <button className="md:hidden text-payro-light">
        <span className="sr-only">Menu</span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </motion.header>
  );
}
