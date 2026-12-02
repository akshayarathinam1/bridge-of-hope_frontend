'use client';

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineMenuAlt3, HiOutlineX } from "react-icons/hi";
import {
  FiChevronDown,
  FiHeart,
  FiArrowRight,
  FiPhoneCall,
} from "react-icons/fi";
import { INITIATIVES_HREF, INITIATIVE_LINKS } from "@/lib/initiatives";

const ICON_ACCENT = "text-brand-orange bg-orange-50 group-hover:bg-brand-orange group-hover:text-white";

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Our Initiatives', href: INITIATIVES_HREF }, // dropdown
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const pathname = usePathname();
  const menuActive = pathname.startsWith(INITIATIVES_HREF);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 25);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Modern Floating Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5 pt-3 sm:pt-4 pointer-events-none">
        <div className="max-w-7xl mx-auto">
          <nav
            aria-label="Main Navigation"
            className={clsx(
              "pointer-events-auto flex items-center justify-between px-4 sm:px-5 transition-all duration-500 rounded-2xl overflow-visible",
              "border",
              scrolled
                ? "bg-white/90 backdrop-blur-2xl border-gray-200/70 shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12),0_2px_8px_-2px_rgba(0,0,0,0.06)]"
                : "bg-white/75 backdrop-blur-xl border-white/60 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08),0_1px_4px_-1px_rgba(0,0,0,0.04)]"
            )}
            style={{ height: "104px" }}
          >
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center flex-shrink-0 group"
              aria-label="Bridge of Hope Home"
            >
              <Image
                src="/assets/bridge-of-hope-logo-wide.png"
                alt="Bridge of Hope"
                width={600}
                height={200}
                className="h-[44px] sm:h-[56px] md:h-[88px] w-auto object-contain transition-transform duration-300 group-hover:scale-[1.04] drop-shadow-sm"
                priority
                unoptimized
              />
            </Link>

            {/* Desktop Nav — center */}
            <div className="hidden lg:flex items-center gap-0.5 h-full">
              {navLinks.map((link) => {
                if (link.href === INITIATIVES_HREF) {
                  return (
                    <li
                      key={link.href}
                      ref={dropdownRef}
                      className="relative list-none h-full flex items-center"
                      onMouseEnter={() => setMenuOpen(true)}
                      onMouseLeave={() => setMenuOpen(false)}
                      onFocus={() => setMenuOpen(true)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget)) setMenuOpen(false);
                      }}
                    >
                      <Link
                        href={INITIATIVES_HREF}
                        onClick={() => setMenuOpen(false)}
                        aria-expanded={menuOpen}
                        className={clsx(
                          "relative flex items-center gap-1 px-4 h-full text-[13.5px] font-semibold tracking-wide transition-colors duration-200 group",
                          menuActive || menuOpen ? "text-brand-orange" : "text-gray-500 hover:text-gray-900"
                        )}
                      >
                        {link.label}
                        <FiChevronDown className={clsx("w-3.5 h-3.5 transition-transform duration-200 mt-px flex-shrink-0", menuOpen && "rotate-180")} aria-hidden="true" />
                        <span className={clsx(
                          "absolute bottom-0 inset-x-4 h-[2px] rounded-full bg-brand-orange transition-all duration-300 origin-center",
                          menuActive || menuOpen ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
                        )} />
                      </Link>

                      <AnimatePresence>
                        {menuOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute top-full left-0 pt-2.5 w-[350px] z-50"
                          >
                            <div className="bg-white border border-gray-100 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.18)] rounded-2xl p-3">
                              <div className="flex items-center justify-between px-3 pt-1 pb-2">
                                <span className="text-[11px] font-bold tracking-widest uppercase text-gray-500">Our Initiatives</span>
                                <Link href={INITIATIVES_HREF} onClick={() => setMenuOpen(false)} className="flex items-center gap-1 text-xs font-bold text-brand-orange-dark hover:underline">
                                  View all <FiArrowRight className="w-3 h-3" aria-hidden="true" />
                                </Link>
                              </div>
                              <div className="pt-1 border-t border-gray-100">
                                {INITIATIVE_LINKS.map((item) => (
                                  <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl group hover:bg-brand-orange-light transition-colors"
                                  >
                                    <span className={clsx("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors", ICON_ACCENT)}>
                                      <item.icon className="w-3.5 h-3.5" aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0">
                                      <span className="block text-[13px] font-semibold text-gray-800">{item.label}</span>
                                      <span className="block text-xs text-gray-500 truncate">{item.desc}</span>
                                    </span>
                                  </Link>
                                ))}
                              </div>
                              <div className="mt-1 pt-2 px-3 pb-1 border-t border-gray-100 flex justify-end">
                                <Link href="/donate" onClick={() => setMenuOpen(false)} className="flex items-center gap-1 text-xs font-bold text-brand-orange-dark hover:underline">
                                  Donate <FiArrowRight className="w-3 h-3" aria-hidden="true" />
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                }
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={clsx(
                      "relative px-4 h-full flex items-center text-[13.5px] font-semibold tracking-wide transition-colors duration-200 group",
                      isActive ? "text-brand-orange" : "text-gray-500 hover:text-gray-900"
                    )}
                  >
                    {link.label}
                    <span className={clsx(
                      "absolute bottom-0 inset-x-4 h-[2px] rounded-full bg-brand-orange transition-all duration-300 origin-center",
                      isActive ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"
                    )} />
                  </Link>
                );
              })}

            </div>

            {/* Right — CTA + Hamburger */}
            <div className="flex items-center gap-2.5">
              <Link
                href="/donate"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-orange text-white text-[13px] font-bold tracking-wide hover:bg-brand-orange-dark active:scale-[0.97] transition-all duration-200 shadow-[0_2px_10px_rgba(255,97,0,0.28)]"
              >
                <FiHeart className="w-3.5 h-3.5" />
                Donate Now
              </Link>

              {/* Mobile Hamburger */}
              <button
                id="mobile-menu-toggle"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-label="Toggle navigation menu"
                className="lg:hidden w-9 h-9 rounded-xl border border-gray-200/80 bg-white/80 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:border-gray-300 transition-all duration-200"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {open ? (
                    <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.12 }}>
                      <HiOutlineX className="w-5 h-5" />
                    </motion.span>
                  ) : (
                    <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.12 }}>
                      <HiOutlineMenuAlt3 className="w-5 h-5" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Modern Floating Mobile Sheet & Backdrop */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/35 backdrop-blur-xs z-40 lg:hidden"
            />

            {/* Floating Sheet */}
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed inset-x-3 sm:inset-x-5 top-[84px] sm:top-[88px] z-50 rounded-2xl bg-white/95 backdrop-blur-2xl border border-gray-100/80 shadow-[0_20px_60px_-12px_rgba(0,0,0,0.18)] p-5 lg:hidden max-h-[85vh] overflow-y-auto"
            >
              {/* Primary Navigation Links */}
              <div className="flex flex-col gap-1 pb-4 border-b border-gray-100">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className={clsx(
                    "px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors flex items-center justify-between",
                    pathname === "/"
                      ? "bg-gray-100 text-brand-black"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <span>Home</span>
                  <FiArrowRight className="w-4 h-4 text-gray-400" />
                </Link>

                <Link
                  href="/about"
                  onClick={() => setOpen(false)}
                  className={clsx(
                    "px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors flex items-center justify-between",
                    pathname === "/about"
                      ? "bg-gray-100 text-brand-black"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <span>About</span>
                  <FiArrowRight className="w-4 h-4 text-gray-400" />
                </Link>

                <Link
                  href="/gallery"
                  onClick={() => setOpen(false)}
                  className={clsx(
                    "px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors flex items-center justify-between",
                    pathname === "/gallery"
                      ? "bg-gray-100 text-brand-black"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <span>Gallery</span>
                  <FiArrowRight className="w-4 h-4 text-gray-400" />
                </Link>

                {/* Our Initiatives */}
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen((v) => !v)}
                    aria-expanded={mobileMenuOpen}
                    className={clsx(
                      "w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors",
                      mobileMenuOpen ? "bg-brand-navy text-white" : "text-gray-700 hover:bg-gray-50"
                    )}
                  >
                    <span>Our Initiatives</span>
                    <FiChevronDown
                      className={clsx(
                        "w-4 h-4 transition-transform duration-200",
                        mobileMenuOpen ? "rotate-180 text-white" : "text-gray-400"
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  {mobileMenuOpen && (
                    <div className="space-y-0.5 pl-2 pt-1">
                      <Link
                        href={INITIATIVES_HREF}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between p-2.5 rounded-xl text-sm font-bold text-brand-black hover:bg-brand-orange-light"
                      >
                        View all initiatives
                        <FiArrowRight className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
                      </Link>
                      {INITIATIVE_LINKS.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 p-2.5 rounded-xl group hover:bg-brand-orange-light transition-colors"
                        >
                          <span className={clsx("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0", ICON_ACCENT)}>
                            <item.icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-bold text-brand-black">{item.label}</span>
                            <span className="block text-xs text-gray-500 truncate">{item.desc}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className={clsx(
                    "px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors flex items-center justify-between",
                    pathname === "/contact"
                      ? "bg-gray-100 text-brand-black"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <span>Contact</span>
                  <FiArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
              </div>

              {/* Mobile Sheet Actions & Quick Support */}
              <div className="pt-4 space-y-3">
                <Link
                  href="/donate"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-brand-red to-brand-orange text-white font-bold text-sm shadow-[0_4px_16px_rgba(217,38,38,0.28)] hover:shadow-lg transition-all"
                >
                  <FiHeart className="w-4 h-4 fill-white/20" />
                  <span>Give a Starter Pack</span>
                </Link>

                <div className="flex items-center justify-between px-2 pt-1 text-[11px] text-gray-500 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
                    Every rupee shown
                  </span>
                  <Link
                    href="/contact"
                    onClick={() => setOpen(false)}
                    className="text-brand-red font-bold hover:underline flex items-center gap-1"
                  >
                    <FiPhoneCall className="w-3 h-3" />
                    <span>Get in Touch</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
