"use client";

import React from "react";
import { Lock, ShieldCheck } from "lucide-react";
import {
  COLLABORATION_JOURNEY_STEPS,
  PRIVACY_COMMITMENTS,
} from "@/data/portal-content";
import { Button } from "@/components/ui/Button";
import { PortalFooter } from "@/components/portal/PortalFooter";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { PortalView } from "@/types/portal";

type InformationPageKind = "journey" | "privacy";

export interface PortalInformationPageProps {
  kind: InformationPageKind;
}

function navigateFromInformationPage(view: PortalView, sectionId?: string) {
  if (view === "home") {
    window.location.assign(sectionId ? `/#${sectionId}` : "/");
    return;
  }

  if (view === "apply" || view === "tracking") {
    window.location.assign(
      view === "apply" ? "/candidature" : "/suivre-dossier",
    );
  }
}

function InformationPageIntro({ kind }: PortalInformationPageProps) {
  if (kind === "journey") {
    return (
      <>
        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
          Parcours de collaboration
        </p>
        <h1 className="text-[2.3rem] sm:text-[3.1rem] font-normal leading-[1.07] tracking-[-0.032em] text-[#10241C]">
          Sept étapes pour construire une collaboration claire.
        </h1>
        <p className="text-[16px] text-[#555F5A] leading-[1.68] max-w-2xl">
          Votre candidature nous permet d’étudier votre parcours, vos preuves,
          vos objectifs et la manière dont vous pourriez contribuer. Chaque
          étape prépare une éventuelle collaboration dans un cadre clair,
          précisé avec vous avant toute contribution.
        </p>
      </>
    );
  }

  if (kind === "privacy") {
    return (
      <>
        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
          Confidentialité et suivi
        </p>
        <h1 className="text-[2.3rem] sm:text-[3.1rem] font-normal leading-[1.07] tracking-[-0.032em] text-[#10241C]">
          Vos informations restent utiles, limitées et protégées.
        </h1>
        <p className="text-[16px] text-[#555F5A] leading-[1.68] max-w-2xl">
          Les coordonnées et documents transmis servent à l’étude de la
          candidature. L’accès est réservé aux membres habilités chargés de
          l’examen du dossier, et le suivi public ne révèle pas vos données
          personnelles.
        </p>
      </>
    );
  }

  return null;
}

export function PortalInformationPage({ kind }: PortalInformationPageProps) {
  const activeView = kind as PortalView;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBF9] text-[#10241C]">
      <PortalHeader
        activeView={activeView}
        onNavigate={navigateFromInformationPage}
        hasDraft={false}
      />

      <main className="flex-1">
        <section className="mq-container py-16 sm:py-24">
          <div className="max-w-3xl space-y-6 mb-12 sm:mb-16">
            <InformationPageIntro kind={kind} />
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                showArrowBadge
                onClick={() => navigateFromInformationPage("apply")}
              >
                Déposer ma candidature
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigateFromInformationPage("tracking")}
              >
                Suivre mon dossier
              </Button>
            </div>
          </div>

          {kind === "journey" && (
            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {COLLABORATION_JOURNEY_STEPS.map((step) => (
                <li
                  key={step.index}
                  className="bg-[#EFECE2] border border-[#E2DDD0] rounded-[22px] p-6 space-y-2.5"
                >
                  <p className="font-mono text-xs text-[#555F5A] tabular-nums">
                    {step.index}
                  </p>
                  <h2 className="text-[16px] font-medium text-[#10241C] leading-snug">
                    {step.title}
                  </h2>
                  <p className="text-sm text-[#555F5A] leading-relaxed">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          )}

          {kind === "privacy" && (
            <div className="space-y-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {PRIVACY_COMMITMENTS.map((item) => (
                  <article
                    key={item.title}
                    className="bg-white border border-[#E2E5E1] rounded-[22px] p-6 space-y-2"
                  >
                    <h2 className="text-base font-medium text-[#10241C] flex items-center gap-2">
                      <Lock
                        className="h-4 w-4 text-[#4E8A35] shrink-0"
                        aria-hidden="true"
                      />
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#555F5A] leading-relaxed">
                      {item.detail}
                    </p>
                  </article>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <article className="lg:col-span-2 bg-[#E8EFEA] rounded-[22px] p-6 sm:p-8 space-y-3">
                  <h2 className="text-xl font-medium text-[#10241C]">
                    Un dépôt sans compte
                  </h2>
                  <p className="text-sm text-[#555F5A] leading-relaxed">
                    Aucun compte candidat n’est demandé. Le brouillon est
                    sauvegardé côté serveur lorsqu’il est disponible, au moyen
                    d’un cookie sécurisé et d’un identifiant opaque. Les
                    fichiers ne sont pas conservés dans le brouillon local.
                  </p>
                </article>
                <article className="bg-[#10241C] text-[#FBFBF9] rounded-[22px] p-6 sm:p-8 space-y-3">
                  <ShieldCheck
                    className="h-5 w-5 text-[#9BCB83]"
                    aria-hidden="true"
                  />
                  <h2 className="text-xl font-medium">Suivi anonymisé</h2>
                  <p className="text-sm text-[#DCE4DE] leading-relaxed">
                    Une référence permet de consulter l’avancement sans exposer
                    le nom, l’adresse e-mail ni le contenu des fichiers.
                  </p>
                </article>
              </div>
            </div>
          )}
        </section>
      </main>

      <PortalFooter onNavigate={navigateFromInformationPage} />
    </div>
  );
}
