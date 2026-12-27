"use client";

import React from "react";
import { ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PortalFooter } from "@/components/portal/PortalFooter";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { PortalView } from "@/types/portal";

type PolicyKind = "conditions" | "rules" | "ai" | "cookies";

type PolicySection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

type PolicyContent = {
  eyebrow: string;
  title: string;
  description: string;
  sections: PolicySection[];
};

const POLICY_CONTENT: Record<PolicyKind, PolicyContent> = {
  conditions: {
    eyebrow: "Conditions de collaboration",
    title: "Un cadre clair avant toute contribution.",
    description:
      "MonarQue Group ouvre ce portail aux personnes, collectifs et organisations qui souhaitent contribuer à la construction, au déploiement ou au développement de solutions numériques utiles.",
    sections: [
      {
        title: "Ce que signifie une candidature",
        paragraphs: [
          "Une candidature permet à MonarQue Group de comprendre votre parcours, votre expertise, vos objectifs et la manière dont vous pourriez contribuer. Elle ouvre un parcours d’étude, sans engager automatiquement MonarQue Group ni le candidat. Lorsqu’une opportunité correspond à votre profil, les conditions de collaboration sont discutées séparément et clarifiées avant toute mission.",
          "Une candidature ciblée répond à un besoin publié. Une candidature spontanée présente une expertise ou une contribution complémentaire qui peut être utile à MonarQue Group.",
        ],
      },
      {
        title: "Les modes de collaboration",
        paragraphs: [
          "Les collaborations peuvent être envisagées à Kolwezi, à Lubumbashi, en mode hybride ou à distance selon le rôle, le profil et le contexte du projet.",
          "La disponibilité et le mode indiqués dans le formulaire nous aident à identifier les opportunités compatibles avec votre situation. Ils seront confirmés avec vous avant toute proposition concrète.",
        ],
      },
      {
        title: "Les modalités de collaboration",
        paragraphs: [
          "Selon le rôle, la mission et les résultats attendus, une collaboration peut prendre la forme d’une mission rémunérée, d’honoraires, d’une commission, d’une rémunération liée aux résultats ou d’une autre contrepartie clairement établie avant le début de la contribution.",
        ],
      },
      {
        title: "Avant une contribution importante",
        paragraphs: [
          "Aucune contribution substantielle ne doit commencer sans accord préalable suffisamment clair. Avant toute mission ou implication importante, MonarQue Group clarifie avec la personne ou la structure concernée le rôle, les objectifs, la durée, les livrables et la rémunération ou contrepartie applicable.",
        ],
        bullets: [
          "le rôle et le niveau de responsabilité ;",
          "le projet concerné et les objectifs ;",
          "le temps d’implication et les livrables attendus ;",
          "les modalités de rémunération ou de contrepartie convenues ;",
          "la confidentialité et la propriété intellectuelle ;",
          "les conditions d’arrêt de la collaboration.",
        ],
      },
      {
        title: "Évaluations et contributions d’essai",
        paragraphs: [
          "Les évaluations sont courtes, ciblées et proportionnées au rôle envisagé. Elles servent à comprendre votre démarche et ne remplacent pas une mission. Elles ne doivent pas devenir une production gratuite directement exploitable ; toute contribution dépassant ce cadre fait l’objet d’un accord distinct.",
        ],
      },
      {
        title: "Une relation fondée sur la clarté",
        paragraphs: [
          "MonarQue Group peut demander des précisions, mettre une candidature en attente ou ne pas lui donner suite. Lorsqu’une opportunité correspond à votre profil, toute proposition concrète est clarifiée séparément avant acceptation, notamment son rôle, ses objectifs et ses modalités de rémunération ou de contrepartie.",
        ],
      },
    ],
  },
  rules: {
    eyebrow: "Règles du portail",
    title: "Déposer une candidature utile et fiable.",
    description:
      "Ces règles expliquent ce que MonarQue Group attend des informations et des documents transmis sur le portail, sans créer automatiquement de relation contractuelle.",
    sections: [
      {
        title: "Informations transmises",
        paragraphs: [
          "Les informations doivent être exactes, compréhensibles et suffisamment actuelles pour permettre l’étude de la candidature. Les documents doivent correspondre à la personne, au collectif ou à l’organisation qui dépose le dossier.",
        ],
        bullets: [
          "ne transmettre que les informations utiles à la candidature ;",
          "indiquer clairement les expériences, liens et réalisations présentés ;",
          "signaler les limites, disponibilités ou contraintes importantes ;",
          "répondre honnêtement aux demandes de précision.",
        ],
      },
      {
        title: "Documents et données de tiers",
        paragraphs: [
          "Ne transmettez pas de données confidentielles appartenant à un ancien employeur, à un client, à un partenaire ou à une autre personne. Les travaux présentés doivent pouvoir être partagés dans le cadre de l’étude de la candidature.",
        ],
      },
      {
        title: "Comportements exclus",
        bullets: [
          "envoyer des fichiers malveillants, illisibles ou sans rapport avec la candidature ;",
          "usurper l’identité d’une personne, d’un collectif ou d’une organisation ;",
          "présenter comme personnel le travail d’un tiers sans l’indiquer ;",
          "copier un exercice, une réponse ou un livrable appartenant à un autre candidat ;",
          "utiliser le portail pour transmettre des informations confidentielles de MonarQue Group.",
        ],
      },
      {
        title: "Après le dépôt",
        paragraphs: [
          "Le candidat reçoit une référence et peut suivre son dossier selon les modalités prévues par le portail. Les échanges officiels peuvent demander des informations complémentaires. Le suivi d’une candidature ne révèle pas les notes internes ni les décisions détaillées de l’équipe.",
        ],
      },
      {
        title: "Retrait ou modification",
        paragraphs: [
          "Une personne ou une structure peut demander une correction, un retrait ou une suppression de sa candidature selon les modalités indiquées dans la page Confidentialité et suivi.",
        ],
      },
    ],
  },
  ai: {
    eyebrow: "Utilisation de l’intelligence artificielle",
    title: "L’IA peut aider, mais la responsabilité reste humaine.",
    description:
      "MonarQue Group évalue la compréhension, la vérification et la capacité à assumer un résultat. L’utilisation d’un outil d’IA doit rester transparente et compatible avec les consignes communiquées pour chaque évaluation.",
    sections: [
      {
        title: "Les usages possibles",
        paragraphs: [
          "L’utilisation d’outils d’IA peut être autorisée, limitée ou interdite selon le contexte d’une évaluation. Les consignes propres à l’exercice prévalent toujours.",
        ],
        bullets: [
          "sans IA : l’utilisation est interdite pour la partie concernée ;",
          "IA limitée : certaines aides sont autorisées ;",
          "IA autorisée et déclarée : l’outil peut être utilisé avec une déclaration ;",
          "mode professionnel : l’usage est observé comme dans une situation réelle.",
        ],
      },
      {
        title: "Ce qui doit être déclaré",
        paragraphs: [
          "Lorsqu’une déclaration est demandée, indiquez l’outil utilisé, les tâches qui lui ont été confiées, les résultats conservés ou rejetés et les vérifications effectuées.",
        ],
      },
      {
        title: "Ce qui reste sous votre responsabilité",
        bullets: [
          "comprendre le problème avant de demander une assistance ;",
          "vérifier les résultats et corriger les erreurs ;",
          "détecter les approximations ou hallucinations ;",
          "être capable d’expliquer, modifier et maintenir le résultat présenté ;",
          "assumer la qualité et les limites de votre contribution.",
        ],
      },
      {
        title: "Informations interdites dans un outil d’IA",
        paragraphs: [
          "Ne transmettez jamais à un outil d’IA des informations confidentielles de MonarQue Group, des identifiants, des secrets techniques, des données privées de candidats ou des données appartenant à un tiers sans autorisation.",
        ],
      },
      {
        title: "Une déclaration honnête",
        paragraphs: [
          "Une utilisation déclarée et vérifiée est préférable à une présentation trompeuse d’un résultat entièrement généré. La transparence permet d’évaluer correctement la compréhension et la responsabilité professionnelle.",
        ],
      },
    ],
  },
  cookies: {
    eyebrow: "Politique des cookies",
    title: "Des cookies limités et une mesure d’audience maîtrisée.",
    description:
      "MonarQue Group utilise des cookies techniques pour faire fonctionner le portail, sécuriser les accès et permettre la reprise ou le suivi d’une candidature. Une mesure d’audience anonyme peut être activée séparément pour comprendre l’utilisation des pages et améliorer le parcours, sans publicité ni profilage commercial.",
    sections: [
      {
        title: "Cookies utilisés par le portail",
        paragraphs: [
          "Les cookies sont déposés uniquement lorsqu’une fonctionnalité qui en a besoin est utilisée. Ils ne servent pas à reconnaître une personne sur d’autres sites et ne sont pas vendus ni utilisés pour afficher de la publicité.",
        ],
        bullets: [
          "mc_candidate_draft : identifiant opaque du brouillon sauvegardé côté serveur, valable au maximum 30 jours ;",
          "mc_candidate_session : session sécurisée de l’espace candidat, valable au maximum 24 heures ;",
          "mc_candidate_reference : référence technique temporaire permettant de retrouver le dossier dans le navigateur, valable au maximum 24 heures ;",
          "mc_admin_session : session sécurisée de l’espace interne, valable au maximum 8 heures ;",
          "mc_cookie_notice : mémorisation de la fermeture de cette information, valable 180 jours ;",
          "mc_analytics_consent : mémorisation de votre choix concernant la mesure d’audience, valable 180 jours, uniquement lorsque cette option est activée.",
        ],
      },
      {
        title: "Pourquoi ces cookies sont nécessaires",
        paragraphs: [
          "Les cookies de brouillon, de session et de référence sont indispensables aux fonctionnalités demandées : reprendre une candidature, maintenir une session authentifiée, téléverser des pièces ou retrouver l’espace candidat. Ils sont HttpOnly lorsqu’ils contiennent un identifiant de session ou de brouillon et utilisent SameSite=Lax ; ils sont sécurisés en production.",
        ],
      },
      {
        title: "Votre navigation",
        paragraphs: [
          "La bannière du portail est une information sur les cookies nécessaires, et non une demande d’autorisation pour de la publicité ou du profilage. Vous pouvez poursuivre votre navigation ; les cookies strictement nécessaires peuvent être utilisés lorsqu’une fonctionnalité demandée en a besoin. Le bouton « J’ai compris » mémorise uniquement le fait que cette information a été affichée.",
        ],
      },
      {
        title: "Mesure d’audience optionnelle",
        paragraphs: [
          "La mesure d’audience est optionnelle et chargée uniquement après votre autorisation. Elle utilise Umami, hébergé sur l’infrastructure de MonarQue Group, pour mesurer les pages, les clics utiles et les étapes anonymisées du parcours. Aucun nom, e-mail, téléphone, référence de dossier, nom de fichier ou contenu de candidature ne lui est transmis. Aucun pixel publicitaire, réseau social intégré ou suivi intersites n’est utilisé.",
        ],
      },
      {
        title: "Gérer les cookies",
        paragraphs: [
          "Vous pouvez supprimer ou bloquer les cookies depuis les réglages de votre navigateur. Le blocage des cookies nécessaires peut empêcher la sauvegarde d’un brouillon, l’accès à l’espace candidat ou le maintien d’une session sécurisée.",
        ],
      },
    ],
  },
};

function navigateFromPolicy(view: PortalView, sectionId?: string) {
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

export function PublicPolicyPage({ kind }: { kind: PolicyKind }) {
  const content = POLICY_CONTENT[kind];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBF9] text-[#10241C]">
      <PortalHeader
        activeView="home"
        onNavigate={navigateFromPolicy}
        hasDraft={false}
      />

      <main className="flex-1">
        <section className="mq-container py-16 sm:py-24">
          <div className="max-w-3xl space-y-6 mb-12 sm:mb-16">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#555F5A]">
              {content.eyebrow}
            </p>
            <h1 className="text-[2.3rem] sm:text-[3.1rem] font-normal leading-[1.07] tracking-[-0.032em] text-[#10241C]">
              {content.title}
            </h1>
            <p className="text-[16px] text-[#555F5A] leading-[1.68] max-w-2xl">
              {content.description}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                showArrowBadge
                onClick={() => navigateFromPolicy("apply")}
              >
                Déposer ma candidature
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigateFromPolicy("tracking")}
              >
                Suivre mon dossier
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {content.sections.map((section, index) => (
              <article
                key={section.title}
                className={
                  index === 0
                    ? "md:col-span-2 bg-[#E8EFEA] rounded-[22px] p-6 sm:p-8 space-y-4"
                    : "bg-white border border-[#E2E5E1] rounded-[22px] p-6 sm:p-8 space-y-4"
                }
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 h-8 w-8 rounded-full bg-[#F0F4F1] text-[#4E8A35] inline-flex items-center justify-center shrink-0">
                    {kind === "ai" ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <h2 className="text-xl font-medium leading-snug text-[#10241C]">
                    {section.title}
                  </h2>
                </div>
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-sm text-[#555F5A] leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2.5 text-sm text-[#555F5A] leading-relaxed">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <ArrowUpRight
                          className="h-4 w-4 mt-0.5 text-[#4E8A35] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>

      <PortalFooter onNavigate={navigateFromPolicy} />
    </div>
  );
}
