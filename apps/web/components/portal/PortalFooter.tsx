"use client";

import React from "react";
import { BRAND_CONTACT } from "@/data/portal-content";
import { MonarqueLogo } from "@/components/ui/MonarqueLogo";
import { PortalView } from "@/types/portal";

export interface PortalFooterProps {
  onNavigate: (view: PortalView, sectionId?: string) => void;
}

export function PortalFooter({ onNavigate }: PortalFooterProps) {
  return (
    <footer className="bg-[#10241C] text-[#FBFBF9]">
      <div className="mq-container pt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-[#FBFBF9]/12">
          <div className="lg:col-span-4 space-y-5">
            <MonarqueLogo
              officialAssetSrc="/brand/logo-footer.svg"
              markSize={50}
            />
            <p className="text-[15px] text-[#DCE4DE] leading-relaxed max-w-[270px]">
              {BRAND_CONTACT.tagline}
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-5 space-y-3.5">
            <h3 className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FBFBF9]">
              Contribution
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C8D4CC]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("home", "domaines")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Domaines de contribution
                </button>
              </li>
              <li>
                <a
                  href="/parcours"
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Parcours de collaboration
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("home", "solutions")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Ce que nous construisons
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FBFBF9]">
              Dossier
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C8D4CC]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("apply")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Proposer ma candidature
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("tracking")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Suivre mon dossier
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FBFBF9]">
              Informations
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C8D4CC]">
              <li>
                <a
                  href="/conditions-collaboration"
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Conditions de collaboration
                </a>
              </li>
              <li>
                <a
                  href="/regles-portail"
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Règles du portail
                </a>
              </li>
              <li>
                <a
                  href="/utilisation-ia"
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Utilisation de l’IA
                </a>
              </li>
              <li>
                <a
                  href="/confidentialite"
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Confidentialité
                </a>
              </li>
              <li>
                <a
                  href="/cookies"
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Politique des cookies
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FBFBF9]">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C8D4CC]">
              <li>
                <a
                  href={`mailto:${BRAND_CONTACT.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {BRAND_CONTACT.email}
                </a>
              </li>
              <li className="text-[#9EAEA4]">{BRAND_CONTACT.location}</li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9EAEA4]">
          <p>© {BRAND_CONTACT.name}</p>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href="/confidentialite"
              className="hover:text-white transition-colors cursor-pointer"
            >
              Confidentialité
            </a>
            <a
              href="/conditions-collaboration"
              className="hover:text-white transition-colors cursor-pointer"
            >
              Conditions de collaboration
            </a>
            <a
              href="/cookies"
              className="hover:text-white transition-colors cursor-pointer"
            >
              Cookies
            </a>
            <span>{BRAND_CONTACT.location}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
