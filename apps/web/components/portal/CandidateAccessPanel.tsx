"use client";

import React, { useEffect, useState } from "react";
import {
  ClipboardCheck,
  Edit3,
  FileText,
  LockKeyhole,
  Mail,
  MessageSquareText,
  UserRound,
} from "lucide-react";
import { collaborationApi } from "@/src/lib/api/client";
import type {
  AssessmentInvitation,
  CandidateFile,
  CandidateProfile,
  OfficialMessage,
} from "@/src/lib/api/contracts";
import { ApiError } from "@/src/lib/api/http";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EditorialCard } from "@/components/ui/EditorialCard";
import { formatFileSize } from "@/lib/api/monarque-portal-api";
import { AssessmentCandidateCard } from "@/components/portal/AssessmentCandidateCard";

export interface CandidateAccessPanelProps {
  reference: string;
}

type AccessPhase = "locked" | "requesting" | "code" | "loading" | "unlocked";

export function CandidateAccessPanel({ reference }: CandidateAccessPanelProps) {
  const [phase, setPhase] = useState<AccessPhase>("locked");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [messages, setMessages] = useState<OfficialMessage[]>([]);
  const [files, setFiles] = useState<CandidateFile[]>([]);
  const [assessments, setAssessments] = useState<AssessmentInvitation[]>([]);
  const [error, setError] = useState("");
  const [deletionRequested, setDeletionRequested] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileForm>({
    phone: "",
    city: "",
    declaredLevel: "",
    availability: "",
    collaborationType: "",
    summary: "",
    aiUseDeclaration: "",
  });

  const loadPrivateSpace = async (silent = false) => {
    if (!silent) setError("");
    if (!silent) setPhase("loading");
    const [profileResult, messagesResult, filesResult, assessmentsResult] =
      await Promise.allSettled([
        collaborationApi.getMyProfile(reference),
        collaborationApi.listMessages(reference),
        collaborationApi.listFiles(reference),
        collaborationApi.listAssessments(reference),
      ]);

    if (profileResult.status === "rejected") {
      const apiError = profileResult.reason as ApiError;
      setPhase("locked");
      if (!silent) {
        setError(
          apiError.message ||
            "La session candidat n’est plus disponible. Demandez un nouveau code d’accès.",
        );
      }
      return;
    }

    setProfile(profileResult.value);
    setProfileForm(toProfileForm(profileResult.value));
    if (messagesResult.status === "fulfilled")
      setMessages(messagesResult.value);
    if (filesResult.status === "fulfilled") setFiles(filesResult.value);
    if (assessmentsResult.status === "fulfilled") {
      setAssessments(assessmentsResult.value);
    }
    setPhase("unlocked");
  };

  useEffect(() => {
    void loadPrivateSpace(true);
  }, [reference]);

  const handleRequestCode = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      setError("Saisissez l’adresse e-mail utilisée pour la candidature.");
      return;
    }
    setError("");
    setPhase("requesting");
    try {
      await collaborationApi.requestAccessCode(reference, email.trim());
      setPhase("code");
    } catch (reason) {
      const apiError = reason as ApiError;
      setError(apiError.message || "Le code n’a pas pu être envoyé.");
      setPhase("locked");
    }
  };

  const handleVerifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!code.trim()) {
      setError("Saisissez le code reçu par e-mail.");
      return;
    }
    setError("");
    setPhase("loading");
    try {
      await collaborationApi.verifyAccessCode(
        reference,
        email.trim(),
        code.trim(),
      );
      await loadPrivateSpace();
    } catch (reason) {
      const apiError = reason as ApiError;
      setError(apiError.message || "Le code est invalide ou expiré.");
      setPhase("code");
    }
  };

  const handleDeletionRequest = async () => {
    if (
      !window.confirm(
        "Confirmez-vous votre demande de retrait et de suppression de la candidature ?",
      )
    ) {
      return;
    }
    try {
      await collaborationApi.requestDeletion(reference);
      setDeletionRequested(true);
    } catch (reason) {
      const apiError = reason as ApiError;
      setError(apiError.message || "La demande n’a pas pu être enregistrée.");
    }
  };

  if (phase === "unlocked" && profile) {
    return (
      <EditorialCard tone="sage" padding="lg" className="space-y-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#555F5A]">
              Espace candidat
            </p>
            <h3 className="text-2xl font-normal text-[#10241C] tracking-tight mt-1">
              Bonjour {profile.firstName}.
            </h3>
          </div>
          <LockKeyhole
            className="h-5 w-5 text-[#4E8A35] shrink-0"
            aria-hidden="true"
          />
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-xs text-[#555F5A]">Référence</dt>
            <dd className="font-mono font-medium text-[#10241C] mt-1">
              {profile.reference}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#555F5A]">E-mail</dt>
            <dd className="font-medium text-[#10241C] mt-1 break-all">
              {profile.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#555F5A]">Statut</dt>
            <dd className="font-medium text-[#10241C] mt-1">
              {profile.status}
            </dd>
          </div>
        </dl>

        {editingProfile ? (
          <CandidateProfileEditor
            value={profileForm}
            onChange={setProfileForm}
            onCancel={() => setEditingProfile(false)}
            onSaved={async () => {
              setEditingProfile(false);
              await loadPrivateSpace();
            }}
            reference={reference}
          />
        ) : (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => setEditingProfile(true)}
          >
            Modifier mes informations
          </Button>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <PrivateSection
            icon={<MessageSquareText className="h-4 w-4" aria-hidden="true" />}
            title="Messages officiels"
            empty="Aucun message publié pour le moment."
          >
            {messages.map((message) => (
              <article key={message.id} className="space-y-1.5">
                <h4 className="font-medium text-[#10241C]">
                  {message.subject}
                </h4>
                <p className="text-xs text-[#555F5A] whitespace-pre-line leading-relaxed">
                  {message.body}
                </p>
              </article>
            ))}
          </PrivateSection>

          <PrivateSection
            icon={<FileText className="h-4 w-4" aria-hidden="true" />}
            title="Pièces enregistrées"
            empty="Aucune pièce disponible."
          >
            {files.map((file) => (
              <div key={file.id} className="flex items-start gap-2 text-xs">
                <span className="font-medium text-[#10241C] truncate">
                  {file.fileName}
                </span>
                <span className="text-[#555F5A] shrink-0">
                  {formatFileSize(Number(file.sizeBytes))}
                </span>
              </div>
            ))}
          </PrivateSection>

          <PrivateSection
            icon={<ClipboardCheck className="h-4 w-4" aria-hidden="true" />}
            title="Évaluations"
            empty="Aucune évaluation ouverte."
          >
            {assessments.map((assessment) => (
              <AssessmentCandidateCard
                key={assessment.id}
                reference={reference}
                assessment={assessment}
                onSubmitted={() =>
                  setAssessments((current) =>
                    current.map((item) =>
                      item.id === assessment.id
                        ? { ...item, status: "SUBMITTED" }
                        : item,
                    ),
                  )
                }
              />
            ))}
          </PrivateSection>
        </div>

        {error && <Alert variant="error">{error}</Alert>}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#10241C]/10">
          <p className="text-xs text-[#555F5A]">
            Session sécurisée par cookie HttpOnly. Elle expire automatiquement.
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void handleDeletionRequest()}
            disabled={deletionRequested}
          >
            {deletionRequested ? "Demande enregistrée" : "Demander le retrait"}
          </Button>
        </div>
      </EditorialCard>
    );
  }

  return (
    <EditorialCard padding="lg" className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="h-10 w-10 rounded-full bg-[#E8EFEA] inline-flex items-center justify-center shrink-0">
          <UserRound className="h-4 w-4 text-[#10241C]" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-xl font-normal text-[#10241C] tracking-tight">
            Accéder à mon espace candidat
          </h3>
          <p className="text-sm text-[#555F5A] leading-relaxed mt-1">
            Retrouvez vos messages, vos pièces et les éventuelles évaluations
            avec votre adresse e-mail et un code temporaire.
          </p>
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {phase === "code" || phase === "loading" ? (
        <form onSubmit={handleVerifyCode} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="candidate-access-code"
              className="text-sm font-medium text-[#10241C]"
            >
              Code reçu par e-mail
            </label>
            <input
              id="candidate-access-code"
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              className="w-full min-h-[50px] px-4 py-3 bg-[#FBFBF9] border border-[#DCE1DC] rounded-[14px] font-mono tracking-[0.3em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="submit"
              variant="primary"
              loading={phase === "loading"}
              showArrowBadge
            >
              Ouvrir mon espace
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setPhase("locked")}
            >
              Renvoyer un code
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleRequestCode} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="candidate-access-email"
              className="text-sm font-medium text-[#10241C]"
            >
              Adresse e-mail de la candidature
            </label>
            <div className="relative">
              <Mail
                className="h-4 w-4 text-[#555F5A] absolute left-4 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="candidate-access-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="vous@example.com"
                className="w-full min-h-[50px] pl-11 pr-4 py-3 bg-[#FBFBF9] border border-[#DCE1DC] rounded-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20"
              />
            </div>
          </div>
          <Button
            type="submit"
            variant="primary"
            loading={phase === "requesting"}
            showArrowBadge
          >
            Recevoir un code
          </Button>
        </form>
      )}
    </EditorialCard>
  );
}

function PrivateSection({
  icon,
  title,
  empty,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  empty: string;
  children: React.ReactNode;
}) {
  const hasContent = React.Children.count(children) > 0;
  return (
    <section className="bg-white/70 border border-[#DCE5DE] rounded-[18px] p-4 space-y-3 min-w-0">
      <h4 className="flex items-center gap-2 text-sm font-medium text-[#10241C]">
        <span className="text-[#4E8A35]">{icon}</span>
        {title}
      </h4>
      {hasContent ? (
        <div className="space-y-3">{children}</div>
      ) : (
        <p className="text-xs text-[#555F5A] leading-relaxed">{empty}</p>
      )}
    </section>
  );
}

type ProfileForm = {
  phone: string;
  city: string;
  declaredLevel: string;
  availability: string;
  collaborationType: string;
  summary: string;
  aiUseDeclaration: string;
};

function toProfileForm(profile: CandidateProfile): ProfileForm {
  return {
    phone: profile.phone ?? "",
    city: profile.city ?? "",
    declaredLevel: profile.declaredLevel ?? "",
    availability: profile.availability ?? "",
    collaborationType: profile.collaborationType ?? "",
    summary: profile.summary ?? "",
    aiUseDeclaration: profile.aiUseDeclaration ?? "",
  };
}

function CandidateProfileEditor({
  reference,
  value,
  onChange,
  onCancel,
  onSaved,
}: {
  reference: string;
  value: ProfileForm;
  onChange: (value: ProfileForm) => void;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (key: keyof ProfileForm, nextValue: string) =>
    onChange({ ...value, [key]: nextValue });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await collaborationApi.updateMyProfile(reference, value);
      await onSaved();
    } catch (reason) {
      const apiError = reason as ApiError;
      setError(
        apiError.message || "La modification n’a pas pu être enregistrée.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-[18px] bg-white/70 p-4"
      noValidate
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ProfileInput
          label="Téléphone"
          value={value.phone}
          onChange={(next) => update("phone", next)}
        />
        <ProfileInput
          label="Ville"
          value={value.city}
          onChange={(next) => update("city", next)}
        />
        <ProfileInput
          label="Niveau déclaré"
          value={value.declaredLevel}
          onChange={(next) => update("declaredLevel", next)}
        />
        <ProfileInput
          label="Disponibilité"
          value={value.availability}
          onChange={(next) => update("availability", next)}
        />
        <ProfileInput
          label="Type de contribution"
          value={value.collaborationType}
          onChange={(next) => update("collaborationType", next)}
        />
      </div>
      <ProfileTextarea
        label="Présentation"
        value={value.summary}
        onChange={(next) => update("summary", next)}
      />
      <ProfileTextarea
        label="Déclaration d’usage de l’IA"
        value={value.aiUseDeclaration}
        onChange={(next) => update("aiUseDeclaration", next)}
      />
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button type="submit" variant="primary" size="sm" loading={saving}>
          Enregistrer les modifications
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onCancel}
          disabled={saving}
        >
          Annuler
        </Button>
      </div>
    </form>
  );
}

function ProfileInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="space-y-1.5 text-sm font-medium text-[#10241C]">
      <span>{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FBFBF9] border border-[#DCE1DC] rounded-[12px] font-normal focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20"
      />
    </label>
  );
}

function ProfileTextarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="space-y-1.5 text-sm font-medium text-[#10241C] block">
      <span>{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className="w-full px-3.5 py-2.5 bg-[#FBFBF9] border border-[#DCE1DC] rounded-[12px] font-normal leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20"
      />
    </label>
  );
}
