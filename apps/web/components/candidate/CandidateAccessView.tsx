"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EditorialCard } from "@/components/ui/EditorialCard";
import { TextField } from "@/components/ui/FormControls";
import {
  isValidEmailFormat,
  isValidReferenceFormat,
  normalizeReference,
} from "@/lib/private-utils";
import {
  CandidateApiError,
  CandidateCodeRequestResult,
} from "@/types/candidate";

export interface CandidateAccessViewProps {
  isMockMode: boolean;
  initialStage?: "request" | "verify";
  initialError?: CandidateApiError | null;
  onRequestCode: (
    reference: string,
    email: string,
  ) => Promise<CandidateCodeRequestResult>;
  onVerifyCode: (
    reference: string,
    email: string,
    code: string,
  ) => Promise<void>;
}

export function CandidateAccessView({
  isMockMode,
  initialStage = "request",
  initialError = null,
  onRequestCode,
  onVerifyCode,
}: CandidateAccessViewProps) {
  const [stage, setStage] = useState<"request" | "verify">(initialStage);
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [requestResult, setRequestResult] =
    useState<CandidateCodeRequestResult | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    reference?: string;
    email?: string;
    code?: string;
  }>({});
  const [error, setError] = useState<CandidateApiError | null>(initialError);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResendMessage(null);
    const nextErrors: { reference?: string; email?: string } = {};

    const normalizedRef = normalizeReference(reference);
    if (!isValidReferenceFormat(normalizedRef)) {
      nextErrors.reference =
        "Saisissez une référence valide (ex. MQ-2026-4A7D21).";
    }
    if (!isValidEmailFormat(email)) {
      nextErrors.email = "Saisissez une adresse e-mail valide.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const result = await onRequestCode(
        normalizedRef,
        email.trim().toLowerCase(),
      );
      setRequestResult(result);
      setReference(result.reference);
      setStage("verify");
    } catch (err) {
      const apiErr = err as CandidateApiError;
      setError({
        code: apiErr?.code ?? "API_ERROR",
        message:
          apiErr?.message ??
          "Impossible d’envoyer le code de vérification pour le moment.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifySubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResendMessage(null);

    const cleanedCode = code.trim().replace(/\s+/g, "");
    if (!/^\d{6}$/.test(cleanedCode)) {
      setFieldErrors({
        code: "Veuillez saisir les 6 chiffres du code reçu par e-mail.",
      });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      await onVerifyCode(
        normalizeReference(reference),
        email.trim().toLowerCase(),
        cleanedCode,
      );
    } catch (err) {
      const apiErr = err as CandidateApiError;
      setError({
        code: apiErr?.code ?? "INVALID_CODE",
        message:
          apiErr?.message ??
          "Le code saisi est invalide ou expiré. Veuillez réessayer.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResendMessage(null);
    setIsResending(true);
    try {
      const result = await onRequestCode(
        normalizeReference(reference),
        email.trim().toLowerCase(),
      );
      setRequestResult(result);
      setResendMessage(
        "Un nouveau code de vérification a été envoyé à votre adresse e-mail.",
      );
    } catch (err) {
      const apiErr = err as CandidateApiError;
      setError({
        code: apiErr?.code ?? "API_ERROR",
        message:
          apiErr?.message ??
          "Impossible de renvoyer un nouveau code actuellement.",
      });
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Colonne présentation */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="flex items-start gap-3.5">
            <span
              className="w-1 h-12 rounded-full bg-[#FF8D00] shrink-0 mt-1"
              aria-hidden="true"
            />
            <div>
              <h1 className="text-3xl sm:text-4xl font-medium text-[#10241C] tracking-tight leading-[1.1]">
                Accéder à votre espace candidat
              </h1>
              <p className="mt-3 text-sm sm:text-[15px] text-[#555F5A] leading-relaxed">
                Consultez l’avancement de votre candidature de collaboration,
                vos messages officiels, vos pièces jointes et vos évaluations
                sans créer de compte ni de mot de passe.
              </p>
            </div>
          </div>

          <div className="rounded-[24px] bg-[#E8EFEA] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#10241C]">
              <ShieldCheck
                className="h-5 w-5 shrink-0 text-[#2B5816]"
                aria-hidden="true"
              />
              <h2 className="text-sm font-semibold">
                Accès sécurisé sans mot de passe
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm text-[#35443C] leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 rounded-full bg-[#FF8D00] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Saisissez la référence de votre dossier et l’adresse e-mail
                  utilisée lors du dépôt.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 rounded-full bg-[#FF8D00] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Entrez le code à usage unique envoyé par e-mail pour ouvrir
                  votre session privée.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 rounded-full bg-[#FF8D00] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Aucune note interne n’est visible ici : vous accédez
                  uniquement aux éléments officiels de votre dossier.
                </span>
              </li>
            </ul>
          </div>
        </motion.div>

        {/* Formulaire OTP */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <EditorialCard tone="white" padding="lg">
            {stage === "request" ? (
              <form
                onSubmit={handleRequestSubmit}
                noValidate
                className="space-y-5"
              >
                <div className="flex items-center gap-3 pb-3 border-b border-[#EFECE2]">
                  <span className="h-10 w-10 rounded-full bg-[#E8EFEA] text-[#10241C] inline-flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-medium text-[#10241C]">
                      Étape 1 sur 2 — Identifier votre dossier
                    </h2>
                    <p className="text-xs text-[#555F5A]">
                      Un code de vérification à 6 chiffres vous sera transmis
                      par e-mail.
                    </p>
                  </div>
                </div>

                {error && (
                  <Alert
                    variant={
                      error.code === "SESSION_EXPIRED" ? "warning" : "error"
                    }
                    title={
                      error.code === "NOT_FOUND"
                        ? "Dossier introuvable"
                        : error.code === "NETWORK_ERROR"
                          ? "Erreur de connexion"
                          : error.code === "SESSION_EXPIRED"
                            ? "Session expirée"
                            : "Impossible de poursuivre"
                    }
                    onDismiss={() => setError(null)}
                  >
                    {error.message}
                  </Alert>
                )}

                <TextField
                  id="candidate-ref"
                  label="Référence de candidature"
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Ex. MQ-2026-4A7D21"
                  autoComplete="off"
                  spellCheck={false}
                  className="[&_input]:font-mono [&_input]:uppercase"
                  helperText="Indiquée dans votre confirmation de dépôt."
                  error={fieldErrors.reference}
                />

                <TextField
                  id="candidate-email"
                  label="Adresse e-mail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="prenom.nom@domaine.com"
                  autoComplete="email"
                  error={fieldErrors.email}
                />

                {isMockMode && (
                  <div className="rounded-[16px] bg-[#FFF8D6] px-4 py-3 text-xs text-[#35443C] leading-relaxed">
                    Le mode aperçu est désactivé : cet espace utilise
                    exclusivement le service de candidature.
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#555F5A]">
                    Pas encore déposé de dossier ?{" "}
                    <Link
                      href="/"
                      className="font-medium text-[#10241C] underline underline-offset-4 hover:text-[#8C4D00]"
                    >
                      Retour au portail public
                    </Link>
                  </p>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    showArrowBadge
                    loading={isSubmitting}
                  >
                    Recevoir mon code
                  </Button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handleVerifySubmit}
                noValidate
                className="space-y-5"
              >
                <div className="flex items-center gap-3 pb-3 border-b border-[#EFECE2]">
                  <span className="h-10 w-10 rounded-full bg-[#FFF0DD] text-[#8C4D00] inline-flex items-center justify-center shrink-0">
                    <KeyRound className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-medium text-[#10241C]">
                      Étape 2 sur 2 — Saisir le code reçu
                    </h2>
                    <p className="text-xs text-[#555F5A]">
                      Envoyé à{" "}
                      <span className="font-mono text-[#10241C]">
                        {requestResult?.maskedEmail ?? email}
                      </span>{" "}
                      pour le dossier{" "}
                      <span className="font-mono text-[#10241C]">
                        {normalizeReference(reference)}
                      </span>
                      .
                    </p>
                  </div>
                </div>

                {error && (
                  <Alert
                    variant={
                      error.code === "SESSION_EXPIRED" ? "warning" : "error"
                    }
                    title={
                      error.code === "INVALID_CODE"
                        ? "Code invalide"
                        : error.code === "SESSION_EXPIRED"
                          ? "Session expirée"
                          : "Vérification impossible"
                    }
                    onDismiss={() => setError(null)}
                  >
                    {error.message}
                  </Alert>
                )}

                {resendMessage && (
                  <Alert
                    variant="success"
                    onDismiss={() => setResendMessage(null)}
                  >
                    {resendMessage}
                  </Alert>
                )}

                <TextField
                  id="candidate-otp-code"
                  label="Code de vérification (6 chiffres)"
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  className="[&_input]:font-mono [&_input]:tracking-[0.28em] [&_input]:text-lg"
                  helperText={
                    requestResult
                      ? `Ce code expire après ${requestResult.expiresInMinutes} minutes.`
                      : "Saisissez les 6 chiffres transmis par e-mail."
                  }
                  error={fieldErrors.code}
                />

                {isMockMode && requestResult?.demoCodeHint && (
                  <div className="rounded-[16px] bg-[#EFECE2] px-4 py-3 text-xs text-[#35443C] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="font-semibold text-[#10241C]">
                        Code d’aperçu :
                      </span>{" "}
                      <span className="font-mono text-[#10241C] font-semibold tracking-wider">
                        {requestResult.demoCodeHint}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCode(requestResult.demoCodeHint ?? "")}
                      className="text-xs font-medium text-[#10241C] underline underline-offset-4 cursor-pointer"
                    >
                      Préremplir
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStage("request");
                      setCode("");
                      setError(null);
                      setResendMessage(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#555F5A] hover:text-[#10241C] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Modifier la référence</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      loading={isResending}
                      leftIcon={
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      }
                      onClick={handleResend}
                    >
                      Renvoyer un code
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      showArrowBadge
                      loading={isSubmitting}
                    >
                      Ouvrir mon espace
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </EditorialCard>
        </motion.div>
      </div>
    </div>
  );
}
