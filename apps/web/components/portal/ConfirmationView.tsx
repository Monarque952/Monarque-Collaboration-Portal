"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, CheckCircle2, Copy, Mail } from "lucide-react";
import { SubmissionResult } from "@/types/portal";
import { Button } from "@/components/ui/Button";
import { EditorialCard } from "@/components/ui/EditorialCard";
import { MonarqueLogo } from "@/components/ui/MonarqueLogo";

export interface ConfirmationViewProps {
  result: SubmissionResult;
  onTrackReference: (reference: string) => void;
  onReturnHome: () => void;
}

export function ConfirmationView({
  result,
  onTrackReference,
  onReturnHome,
}: ConfirmationViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="bg-[#FBFBF9] min-h-[calc(100vh-180px)] py-14 sm:py-20">
      <div className="max-w-[780px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <EditorialCard padding="lg" className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#2B5816] bg-[#E6F3DF] px-3.5 py-1.5 rounded-full">
                  <CheckCircle2
                    className="h-4 w-4 text-[#4E8A35]"
                    aria-hidden="true"
                  />
                  <span>Candidature reçue</span>
                </span>
                <MonarqueLogo iconOnly markSize={34} />
              </div>

              <h1 className="text-3xl sm:text-[2.5rem] font-normal text-[#10241C] tracking-[-0.03em] leading-[1.08]">
                Votre candidature a bien été enregistrée.
              </h1>

              <p className="text-[15.5px] text-[#555F5A] leading-relaxed max-w-xl">
                Conservez cette référence pour suivre l’avancement de votre
                dossier sans créer de compte. La suite dépend de l’étude de
                votre profil ; si une collaboration est envisagée, son cadre et
                sa rémunération ou contrepartie seront clarifiés avant toute
                contribution.
              </p>
            </div>

            <div className="bg-[#10241C] text-[#FBFBF9] rounded-[22px] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <p className="text-xs text-[#DCE4DE] font-medium">
                  Référence de dossier
                </p>
                <p className="font-mono text-2xl sm:text-3xl font-medium tracking-tight tabular-nums mt-1.5">
                  {result.reference}
                </p>
                <p className="text-xs text-[#9EAEA4] mt-1.5">
                  Enregistrée le {result.submittedAt}
                </p>
              </div>

              <Button
                variant="outline-light"
                size="sm"
                leftIcon={
                  copied ? (
                    <Check
                      className="h-3.5 w-3.5 text-[#86D162]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )
                }
                onClick={handleCopy}
              >
                {copied ? "Copiée" : "Copier"}
              </Button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-[#E2E5E1]">
              <div className="flex items-start gap-3">
                <span className="h-9 w-9 rounded-full bg-[#E8EFEA] inline-flex items-center justify-center shrink-0">
                  <Mail className="h-4 w-4 text-[#10241C]" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs text-[#555F5A]">
                    Adresse e-mail déclarée
                  </dt>
                  <dd className="text-sm font-medium text-[#10241C] mt-0.5 break-all">
                    {result.email}
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-xs text-[#555F5A]">Démarche et modalité</dt>
                <dd className="text-sm font-medium text-[#10241C] mt-0.5">
                  {result.applicationKindLabel} ·{" "}
                  {result.collaborationModeLabel}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#555F5A]">Domaine principal</dt>
                <dd className="text-sm font-medium text-[#10241C] mt-0.5">
                  {result.primaryDomainLabel}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#555F5A]">Pièces transmises</dt>
                <dd className="text-sm font-medium text-[#10241C] mt-0.5 font-mono tabular-nums">
                  {result.documentCount} fichier
                  {result.documentCount > 1 ? "s" : ""}
                  {result.secondaryDomainLabel
                    ? ` · ${result.secondaryDomainLabel}`
                    : ""}
                </dd>
              </div>
            </dl>

            <div className="space-y-4">
              <h2 className="text-xl font-normal text-[#10241C] tracking-tight">
                Suite du parcours
              </h2>
              <ol className="space-y-3 text-sm text-[#555F5A] leading-relaxed">
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-medium text-[#10241C] tabular-nums mt-0.5">
                    01
                  </span>
                  <span>
                    <strong className="text-[#10241C] font-medium">
                      Présélection documentaire :
                    </strong>{" "}
                    étude des informations et pièces jointes par les membres
                    habilités.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-medium text-[#10241C] tabular-nums mt-0.5">
                    02
                  </span>
                  <span>
                    <strong className="text-[#10241C] font-medium">
                      Échange et évaluation éventuels :
                    </strong>{" "}
                    si le profil correspond à un besoin, un échange initial et
                    une évaluation adaptée peuvent être proposés.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-medium text-[#10241C] tabular-nums mt-0.5">
                    03
                  </span>
                  <span>
                    <strong className="text-[#10241C] font-medium">
                      Clarification avant engagement :
                    </strong>{" "}
                    le rôle, les responsabilités et les conditions éventuelles
                    sont précisés avant toute contribution substantielle.
                  </span>
                </li>
              </ol>
            </div>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <Button
                variant="primary"
                size="lg"
                showArrowBadge
                onClick={() => onTrackReference(result.reference)}
                className="w-full sm:w-auto"
              >
                Suivre mon dossier
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={onReturnHome}
                className="w-full sm:w-auto"
              >
                Retourner à l’accueil
              </Button>
            </div>
          </EditorialCard>
        </motion.div>
      </div>
    </section>
  );
}
