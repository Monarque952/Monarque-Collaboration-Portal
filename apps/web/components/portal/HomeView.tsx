"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight, Lock, MapPin, Search } from "lucide-react";
import {
  COLLABORATION_JOURNEY_STEPS,
  CONTRIBUTION_DOMAINS,
  PRIVACY_COMMITMENTS,
  PRODUCTS_BUILT,
} from "@/data/portal-content";
import { Button } from "@/components/ui/Button";
import { EditorialCard } from "@/components/ui/EditorialCard";
import { ApplicationKind, ContributionDomainId } from "@/types/portal";

export interface HomeViewProps {
  onStartApplication: (options?: {
    domain?: ContributionDomainId;
    kind?: ApplicationKind;
  }) => void;
  onOpenTracking: () => void;
  onOpenProcess: () => void;
  onOpenPrivacy: () => void;
  hasDraft: boolean;
}

export function HomeView({
  onStartApplication,
  onOpenTracking,
  onOpenProcess,
  onOpenPrivacy,
  hasDraft,
}: HomeViewProps) {
  const visualDomains = CONTRIBUTION_DOMAINS.slice(0, 2);
  const gridDomains = CONTRIBUTION_DOMAINS.slice(2);

  return (
    <div className="bg-[#FBFBF9]">
      {/* 1. HERO — Positionnement sobre et concret */}
      <section className="mq-container py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
              MonarQue Group · Portail de collaboration
            </p>

            <h1 className="text-[2.3rem] sm:text-[3.1rem] lg:text-[3.35rem] font-normal leading-[1.07] tracking-[-0.032em] text-[#10241C]">
              Construire des produits numériques utiles pour renforcer la
              souveraineté numérique congolaise.
            </h1>

            <p className="text-[16px] text-[#555F5A] leading-[1.68] max-w-xl">
              MonarQue Group ouvre ce portail aux personnes, collectifs et
              organisations souhaitant rejoindre un réseau de collaboration
              autour de solutions numériques utiles. Les opportunités peuvent
              concerner la conception, le développement, le déploiement, la
              commercialisation et la croissance de produits numériques.
            </p>

            <div className="bg-[#E8EFEA] rounded-[18px] px-5 py-4 text-sm text-[#10241C] leading-relaxed max-w-xl">
              Les modalités de collaboration sont définies selon le rôle, la
              mission et les résultats attendus. Elles peuvent inclure une
              rémunération, des honoraires, une commission ou une autre
              contrepartie clairement convenue. Le rôle, les objectifs, la durée
              et les livrables sont précisés avant toute contribution
              substantielle.
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                showArrowBadge
                onClick={() => onStartApplication({ kind: "ciblee" })}
              >
                {hasDraft
                  ? "Reprendre ma candidature"
                  : "Déposer ma candidature"}
              </Button>

              <Button
                variant="secondary"
                size="lg"
                leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
                onClick={onOpenTracking}
              >
                Suivre mon dossier
              </Button>
            </div>

            <p className="text-xs text-[#555F5A]">
              Le temps d’étude dépend de la nature et de la complétude du
              dossier · Sauvegarde de brouillon par cookie sécurisé
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[4/3] w-full rounded-[28px] overflow-hidden bg-[#E8EFEA]">
              <Image
                src="/images/mq_ref_hero_duo_1798221496323.jpg"
                alt="Deux contributeurs échangeant autour d’un projet numérique sur tablette dans un bureau lumineux"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. CE QUE NOUS CONSTRUISONS & ANCRAGE GÉOGRAPHIQUE */}
      <section id="solutions" className="bg-[#E8EFEA] scroll-mt-[82px]">
        <div className="mq-container py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
                Ce que nous construisons
              </p>
              <h2 className="text-[2rem] sm:text-[2.65rem] font-normal leading-[1.08] tracking-[-0.03em] text-[#10241C]">
                Des solutions numériques conçues pour durer.
              </h2>
              <p className="text-[15.5px] text-[#555F5A] leading-relaxed">
                Les contributions proposées sur ce portail s’inscrivent autour
                de nos produits numériques, sans détail interne prématuré.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {PRODUCTS_BUILT.map((product) => (
                <EditorialCard
                  key={product.name}
                  tone="white"
                  padding="md"
                  className="space-y-3"
                >
                  <span className="inline-block rounded-full bg-[#E7ECE8] text-[#10241C] px-3 py-1 text-[11px] font-medium">
                    {product.scope}
                  </span>
                  <h3 className="text-xl font-medium text-[#10241C] tracking-tight">
                    {product.name}
                  </h3>
                  <p className="text-sm text-[#555F5A] leading-relaxed">
                    {product.description}
                  </p>
                </EditorialCard>
              ))}
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-[#10241C]/12 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span className="h-9 w-9 rounded-full bg-white text-[#10241C] inline-flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium text-[#10241C]">
                  Nous privilégions Kolwezi et Lubumbashi, tout en restant
                  ouverts aux collaborations hybrides ou à distance selon le
                  rôle et le contexte.
                </p>
                <p className="text-sm text-[#555F5A]"></p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              showArrowBadge
              onClick={() => onStartApplication({ kind: "spontanee" })}
              className="shrink-0 self-start whitespace-nowrap lg:self-auto"
            >
              Candidature spontanée
            </Button>
          </div>
        </div>
      </section>

      {/* 3. DOMAINES DE CONTRIBUTION (8 domaines officiels) */}
      <section
        id="domaines"
        className="mq-container py-16 sm:py-24 scroll-mt-[82px]"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
              Domaines de contribution
            </p>
            <h2 className="text-[2rem] sm:text-[2.75rem] font-normal leading-[1.08] tracking-[-0.03em] text-[#10241C]">
              Huit domaines pour proposer votre contribution.
            </h2>
          </div>

          <Button
            variant="secondary"
            size="md"
            onClick={() => onStartApplication({ kind: "ciblee" })}
          >
            Candidature ciblée
          </Button>
        </div>

        {/* 2 cartes visuelles principales */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-7 mb-7">
          {visualDomains.map((domain) => (
            <button
              key={domain.id}
              type="button"
              onClick={() =>
                onStartApplication({ domain: domain.id, kind: "ciblee" })
              }
              className="group relative aspect-[16/10] w-full rounded-[28px] overflow-hidden text-left bg-[#10241C] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#10241C]"
            >
              {domain.imageUrl && (
                <Image
                  src={domain.imageUrl}
                  alt={domain.imageAlt ?? domain.title}
                  fill
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#10241C]/92 via-[#10241C]/35 to-[#10241C]/15"
              />

              <span className="absolute top-5 left-5 sm:top-6 sm:left-6 rounded-full bg-white/92 backdrop-blur-sm text-[#10241C] px-3.5 py-1.5 font-mono text-[11px] font-medium tabular-nums">
                Domaine {domain.index}
              </span>

              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7 flex items-end justify-between gap-4">
                <div className="max-w-md">
                  <h3 className="text-xl sm:text-2xl font-normal text-white leading-snug tracking-tight">
                    {domain.title}
                  </h3>
                  <p className="text-sm text-white/85 mt-1.5 leading-relaxed line-clamp-2">
                    {domain.description}
                  </p>
                </div>

                <span
                  className="h-11 w-11 rounded-full bg-white text-[#10241C] inline-flex items-center justify-center shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="h-5 w-5 stroke-[2]" />
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* 6 domaines complémentaires en grille 3x2 équilibrée */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {gridDomains.map((domain) => (
            <button
              key={domain.id}
              type="button"
              onClick={() =>
                onStartApplication({ domain: domain.id, kind: "ciblee" })
              }
              className="group bg-white border border-[#E2E5E1] hover:border-[#10241C] rounded-[24px] p-6 sm:p-7 text-left transition-colors duration-150 flex flex-col justify-between gap-5 cursor-pointer"
            >
              <div className="space-y-2.5">
                <span className="font-mono text-xs text-[#555F5A] tabular-nums">
                  {domain.index}
                </span>
                <h3 className="text-lg font-medium text-[#10241C] leading-snug tracking-tight">
                  {domain.title}
                </h3>
                <p className="text-sm text-[#555F5A] leading-relaxed">
                  {domain.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E2E5E1]">
                <span className="text-xs font-medium text-[#10241C]">
                  Candidature ciblée
                </span>
                <span
                  className="h-9 w-9 rounded-full bg-[#E7ECE8] group-hover:bg-[#10241C] text-[#10241C] group-hover:text-white inline-flex items-center justify-center shrink-0 transition-colors"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="h-4 w-4 stroke-[2]" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. PARCOURS DE COLLABORATION EN 7 ÉTAPES */}
      <section id="parcours" className="bg-[#EFECE2] scroll-mt-[82px]">
        <div className="mq-container py-16 sm:py-24">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
              Parcours de collaboration
            </p>
            <h2 className="text-[2rem] sm:text-[2.75rem] font-normal leading-[1.08] tracking-[-0.03em] text-[#10241C]">
              Sept étapes pour construire une collaboration claire.
            </h2>
            <p className="text-[15px] text-[#555F5A] leading-relaxed">
              Votre candidature nous permet d’étudier votre profil et
              d’identifier les opportunités correspondant à vos compétences, à
              votre disponibilité et à vos objectifs. Si une collaboration est
              envisagée, son cadre est clarifié avec vous avant toute
              contribution.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {COLLABORATION_JOURNEY_STEPS.slice(0, 3).map((step) => (
              <li
                key={step.index}
                className="bg-white/90 border border-[#E2DDD0] rounded-[22px] p-6 space-y-2.5"
              >
                <p className="font-mono text-xs text-[#555F5A] tabular-nums">
                  {step.index}
                </p>
                <h3 className="text-[16px] font-medium text-[#10241C] leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-[#555F5A] leading-relaxed">
                  {step.description}
                </p>
              </li>
            ))}

            <li className="bg-[#10241C] text-[#FBFBF9] rounded-[22px] p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#DCE4DE]">
                  Parcours complet
                </p>
                <p className="text-base font-medium leading-snug">
                  Découvrez les sept étapes et les conditions de collaboration.
                </p>
              </div>
              <Button
                variant="white"
                size="sm"
                showArrowBadge
                onClick={onOpenProcess}
                className="self-start"
              >
                Voir le parcours
              </Button>
            </li>
          </ol>
        </div>
      </section>

      {/* 5. CONFIDENTIALITÉ & SUIVI */}
      <section
        id="confidentialite"
        className="mq-container py-16 sm:py-24 scroll-mt-[82px]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
              Confidentialité et suivi
            </p>
            <h2 className="text-[2rem] sm:text-[2.7rem] font-normal leading-[1.08] tracking-[-0.03em] text-[#10241C]">
              Un suivi transparent par simple référence.
            </h2>
            <p className="text-[15.5px] text-[#555F5A] leading-[1.68] max-w-xl">
              Les coordonnées et documents transmis servent à l’étude de la
              candidature et sont traités selon la politique de confidentialité.
              L’accès est réservé aux membres habilités.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              {PRIVACY_COMMITMENTS.slice(0, 2).map((item) => (
                <div key={item.title} className="space-y-1">
                  <h3 className="text-sm font-medium text-[#10241C] flex items-center gap-2">
                    <Lock
                      className="h-3.5 w-3.5 text-[#4E8A35] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item.title}</span>
                  </h3>
                  <p className="text-xs text-[#555F5A] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                variant="primary"
                size="lg"
                showArrowBadge
                onClick={onOpenTracking}
              >
                Suivre mon dossier
              </Button>
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="text-sm font-medium text-[#10241C] underline underline-offset-4 decoration-[#10241C]/35 hover:decoration-[#10241C] transition-colors cursor-pointer"
              >
                Lire la politique de confidentialité
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full rounded-[28px] overflow-hidden bg-[#E8EFEA]">
              <Image
                src="/images/mq_ref_entrepreneur_scene_1798221497620.jpg"
                alt="Deux professionnelles collaborant autour d’une tablette dans un espace lumineux"
                fill
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. BANNIÈRE FINALE */}
      <section className="mq-container pb-16 sm:pb-24">
        <div className="relative rounded-[28px] overflow-hidden bg-[#10241C] min-h-[320px] sm:min-h-[360px] flex items-center">
          <Image
            src="/images/mq_ref_banner_cta_1798221497620.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#10241C]/92 via-[#10241C]/70 to-[#10241C]/15"
          />

          <div className="relative z-10 px-8 sm:px-14 py-12 max-w-xl space-y-6">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#DCE4DE]">
              Candidature ciblée ou spontanée
            </p>
            <h2 className="text-[2rem] sm:text-[2.9rem] font-normal leading-[1.08] tracking-[-0.03em] text-white">
              Avancer vers une collaboration claire.
            </h2>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button
                variant="white"
                size="lg"
                showArrowBadge
                onClick={() => onStartApplication({ kind: "ciblee" })}
              >
                {hasDraft
                  ? "Reprendre ma candidature"
                  : "Déposer ma candidature"}
              </Button>
              <Button
                variant="outline-light"
                size="lg"
                onClick={onOpenTracking}
              >
                Suivre mon dossier
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
