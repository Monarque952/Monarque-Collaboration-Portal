"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { MonarqueLogo } from "@/components/ui/MonarqueLogo";
import { Button } from "@/components/ui/Button";
import { PortalView } from "@/types/portal";
import { cn } from "@/lib/utils";

export interface PortalHeaderProps {
  activeView: PortalView;
  onNavigate: (view: PortalView, sectionId?: string) => void;
  hasDraft: boolean;
}

export function PortalHeader({
  activeView,
  onNavigate,
  hasDraft,
}: PortalHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (view: PortalView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBFBF9]/95 backdrop-blur-md border-b border-[#E2E5E1]/70">
      <div className="mq-container h-[82px] flex items-center justify-between gap-5 lg:gap-8">
        <button
          type="button"
          onClick={() => handleLink("home")}
          className="inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#10241C]"
          aria-label="MonarQue Group — Retour à l’accueil"
        >
          <span className="lg:hidden">
            <MonarqueLogo iconOnly markSize={40} />
          </span>
          <span className="hidden lg:inline-flex">
            <MonarqueLogo markSize={40} />
          </span>
        </button>

        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-7 xl:gap-8 text-[14px] font-normal text-[#3E4B44]"
        >
          <button
            type="button"
            onClick={() => handleLink("home")}
            className={cn(
              "whitespace-nowrap shrink-0 py-1 transition-colors duration-150 cursor-pointer",
              activeView === "home"
                ? "text-[#10241C] font-medium"
                : "hover:text-[#10241C]",
            )}
          >
            Accueil
          </button>
          <button
            type="button"
            onClick={() => handleLink("home", "domaines")}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#10241C] transition-colors duration-150 cursor-pointer"
          >
            Domaines
          </button>
          <a
            href="/parcours"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#10241C] transition-colors duration-150 cursor-pointer"
          >
            Parcours
          </a>
          <button
            type="button"
            onClick={() => handleLink("tracking")}
            className={cn(
              "whitespace-nowrap shrink-0 py-1 transition-colors duration-150 cursor-pointer",
              activeView === "tracking"
                ? "text-[#10241C] font-medium"
                : "hover:text-[#10241C]",
            )}
          >
            Suivre mon dossier
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:block">
            <Button
              variant="primary"
              size="md"
              showArrowBadge
              onClick={() => handleLink("apply")}
            >
              {hasDraft
                ? "Reprendre ma candidature"
                : "Proposer ma candidature"}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="lg:hidden h-11 w-11 inline-flex items-center justify-center rounded-full bg-[#E7ECE8] text-[#10241C] hover:bg-[#DAE3DC] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Navigation mobile"
            className="lg:hidden border-t border-[#E2E5E1] bg-[#FBFBF9] px-4 sm:px-6 py-6"
          >
            <div className="flex flex-col divide-y divide-[#E2E5E1]">
              <button
                type="button"
                onClick={() => handleLink("home")}
                className="py-3.5 text-left text-base font-medium text-[#10241C] cursor-pointer"
              >
                Accueil
              </button>
              <button
                type="button"
                onClick={() => handleLink("home", "domaines")}
                className="py-3.5 text-left text-base font-medium text-[#10241C] cursor-pointer"
              >
                Domaines de contribution
              </button>
              <a
                href="/parcours"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 text-left text-base font-medium text-[#10241C] cursor-pointer"
              >
                Parcours de collaboration
              </a>
              <button
                type="button"
                onClick={() => handleLink("tracking")}
                className="py-3.5 text-left text-base font-medium text-[#10241C] cursor-pointer"
              >
                Suivre mon dossier
              </button>
            </div>
            <div className="mt-6">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                showArrowBadge
                onClick={() => handleLink("apply")}
              >
                {hasDraft
                  ? "Reprendre ma candidature"
                  : "Proposer ma candidature"}
              </Button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
