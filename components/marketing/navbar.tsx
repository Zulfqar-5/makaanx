"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n/context";
import { useTheme } from "@/lib/theme/context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Home,
  Sun,
  Moon,
  Building2,
  Stars,
  Globe,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { language, setLanguage, t, isRtl } = useI18n();
  const { theme, cycleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Determine if scrolled past threshold for background
      setScrolled(currentScrollY > 20);
      
      // Hide navbar on scroll up, show on scroll down
      if (currentScrollY < 50) {
        // Always show at top of page
        setVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down & past threshold - hide
        setVisible(false);
      } else if (currentScrollY < lastScrollY) {
        // Scrolling up - show
        setVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const themeIcons = {
    light: Sun,
    dark: Moon,
    realestate: Home,
    midnight: Stars,
  };

  const ThemeIcon = themeIcons[theme];

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/properties", label: t.nav.properties },
    { href: "/pricing", label: "Pricing" },
  ];

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ 
          y: visible ? 0 : -100,
          opacity: visible ? 1 : 0,
        }}
        transition={{ 
          duration: 0.3, 
          ease: [0.25, 0.46, 0.45, 0.94],
        }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "glass border-b border-border/50 py-3 shadow-lg shadow-black/5"
            : "bg-transparent py-5"
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2"
              >
                <div className="relative h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-primary-foreground" />
                  <motion.div
                    className="absolute inset-0 rounded-xl bg-primary"
                    animate={{ opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
                <span className={cn(
                  "text-2xl font-bold text-foreground",
                  isRtl && "font-urdu"
                )}>
                  MakaanX
                </span>
              </motion.div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-3">
              {navLinks.map((link, index) => (
                <Link key={link.href} href={link.href}>
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                      "relative px-5 py-2.5 rounded-xl font-semibold text-base cursor-pointer",
                      "bg-primary/10 border border-primary/20",
                      "text-foreground hover:text-primary",
                      "hover:bg-primary/20 hover:border-primary/40",
                      "hover:shadow-lg hover:shadow-primary/20",
                      "transition-all duration-300 ease-out",
                      isRtl && "font-urdu"
                    )}
                  >
                    <span className="relative z-10">
                      {link.label}
                    </span>
                    <motion.div
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0"
                      animate={{
                        x: ["-100%", "100%"],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  </motion.div>
                </Link>
              ))}
            </nav>

            {/* Right Side Actions */}
            <div className="flex items-center gap-2">
              {/* Language Switcher */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-foreground/80 hover:text-foreground h-10 w-10"
                  >
                    <Globe className="h-6 w-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align={isRtl ? "start" : "end"}>
                  <DropdownMenuItem
                    onClick={() => setLanguage("en")}
                    className={cn(language === "en" && "bg-primary/10")}
                  >
                    <span className="mr-2">🇬🇧</span> English
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setLanguage("ur")}
                    className={cn(
                      language === "ur" && "bg-primary/10",
                      "font-urdu"
                    )}
                  >
                    <span className="mr-2">🇵🇰</span> اردو
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Theme Switcher - Click to Cycle */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9, rotate: 180 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={cycleTheme}
                  className="text-foreground/80 hover:text-foreground h-10 w-10 relative overflow-hidden"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={theme}
                      initial={{ y: -20, opacity: 0, rotate: -90 }}
                      animate={{ y: 0, opacity: 1, rotate: 0 }}
                      exit={{ y: 20, opacity: 0, rotate: 90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ThemeIcon className="h-6 w-6" />
                    </motion.div>
                  </AnimatePresence>
                </Button>
              </motion.div>

              {/* Auth Buttons */}
              <div className="hidden md:flex items-center gap-3">
                <Link href="/auth/login">
                  <Button
                    variant="ghost"
                    className={cn(
                      "text-base text-foreground/80 hover:text-foreground",
                      isRtl && "font-urdu"
                    )}
                  >
                    {t.nav.login}
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button
                    size="lg"
                    className={cn(
                      "text-base bg-primary text-primary-foreground hover:bg-primary/90 glow-primary",
                      isRtl && "font-urdu"
                    )}
                  >
                    {t.nav.signup}
                  </Button>
                </Link>
              </div>

              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-[72px] z-40 glass border-b border-border/50 lg:hidden"
          >
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-3">
              {navLinks.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={cn(
                      "w-full px-5 py-3 rounded-xl font-semibold text-base",
                      "bg-primary/10 border border-primary/20",
                      "text-foreground hover:text-primary",
                      "hover:bg-primary/20 hover:border-primary/40",
                      "transition-all duration-300",
                      isRtl && "font-urdu text-right"
                    )}
                  >
                    {link.label}
                  </motion.div>
                </Link>
              ))}
              <div className="flex gap-2 mt-4">
                <Link href="/auth/login" className="flex-1">
                  <Button
                    variant="outline"
                    className={cn("w-full", isRtl && "font-urdu")}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t.nav.login}
                  </Button>
                </Link>
                <Link href="/auth/signup" className="flex-1">
                  <Button
                    className={cn("w-full", isRtl && "font-urdu")}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t.nav.signup}
                  </Button>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
