"use client";

import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";
import { collaborationApi } from "../src/lib/api/client";
import type {
  ApplicationType,
  CandidateFileCategory,
} from "../src/lib/api/contracts";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  applicationType: ApplicationType;
  primaryDomain: string;
  declaredLevel: string;
  availability: string;
  collaborationType: string;
  referralName: string;
  referralEmail: string;
  summary: string;
  aiUseDeclaration: string;
  nonSalaryAcknowledged: boolean;
  consentData: boolean;
  consentContact: boolean;
  rememberDraft: boolean;
};

type Attachment = {
  file: File;
  category: CandidateFileCategory;
  label: string;
};

const initialForm: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  applicationType: "SPONTANEOUS",
  primaryDomain: "",
  declaredLevel: "",
  availability: "",
  collaborationType: "",
  referralName: "",
  referralEmail: "",
  summary: "",
  aiUseDeclaration: "",
  nonSalaryAcknowledged: false,
  consentData: false,
  consentContact: false,
  rememberDraft: true,
};

const steps = [
  { eyebrow: "01", title: "Votre identité" },
  { eyebrow: "02", title: "Votre collaboration" },
  { eyebrow: "03", title: "Votre proposition" },
  { eyebrow: "04", title: "Vos pièces" },
];

export default function CandidateApplicationPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialForm);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [draftRecovered, setDraftRecovered] = useState(false);
  const [draftSaving, setDraftSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [submissionError, setSubmissionError] = useState("");
  const [submittedReference, setSubmittedReference] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    collaborationApi
      .getDraft()
      .then((draft) => {
        if (!mounted || !draft?.data) return;
        setForm((current) => ({ ...current, ...draft.data }) as FormState);
        setDraftRecovered(true);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const progress = useMemo(
    () => `${Math.round(((step + 1) / steps.length) * 100)}%`,
    [step],
  );

  function updateField<K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors([]);
    setSubmissionError("");
  }

  async function saveDraft() {
    setDraftSaving(true);
    try {
      await collaborationApi.saveDraft(form, form.rememberDraft);
    } finally {
      setDraftSaving(false);
    }
  }

  function validateCurrentStep() {
    const nextErrors: string[] = [];
    if (step === 0) {
      if (form.firstName.trim().length < 2)
        nextErrors.push("Prénom : au moins 2 caractères.");
      if (form.lastName.trim().length < 2)
        nextErrors.push("Nom : au moins 2 caractères.");
      if (!/^\S+@\S+\.\S+$/.test(form.email))
        nextErrors.push("Adresse e-mail invalide.");
    }
    if (step === 1) {
      if (form.primaryDomain.trim().length < 2)
        nextErrors.push("Domaine principal : ce champ est requis.");
      if (!form.declaredLevel)
        nextErrors.push("Niveau d'expérience : choisissez une option.");
      if (!form.availability)
        nextErrors.push("Disponibilité : choisissez une option.");
      if (!form.collaborationType)
        nextErrors.push("Type de collaboration : choisissez une option.");
    }
    if (step === 2) {
      if (form.summary.trim().length < 40)
        nextErrors.push(
          "Votre présentation doit contenir au moins 40 caractères.",
        );
      if (!form.nonSalaryAcknowledged)
        nextErrors.push("Vous devez confirmer le modèle de collaboration.");
      if (!form.consentData || !form.consentContact)
        nextErrors.push(
          "Les deux consentements sont nécessaires pour poursuivre.",
        );
    }
    setErrors(nextErrors);
    return nextErrors.length === 0;
  }

  async function nextStep() {
    if (!validateCurrentStep()) return;
    await saveDraft();
    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  function previousStep() {
    setErrors([]);
    setStep((current) => Math.max(current - 1, 0));
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    setAttachments(
      files.map((file, index) => ({
        file,
        category: index === 0 ? "CV" : "PORTFOLIO",
        label:
          index === 0 ? "CV principal" : "Portfolio / pièce complémentaire",
      })),
    );
    setErrors([]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateCurrentStep()) return;
    setIsSubmitting(true);
    setSubmissionError("");
    setUploadProgress(0);
    try {
      const candidate = await collaborationApi.createCandidate({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        city: form.city.trim() || undefined,
        applicationType: form.applicationType,
        primaryDomain: form.primaryDomain.trim(),
        declaredLevel: form.declaredLevel,
        availability: form.availability,
        collaborationType: form.collaborationType,
        referralName: form.referralName.trim() || undefined,
        referralEmail: form.referralEmail.trim() || undefined,
        summary: form.summary.trim(),
        aiUseDeclaration: form.aiUseDeclaration.trim() || undefined,
        nonSalaryAcknowledged: form.nonSalaryAcknowledged,
        consents: [
          { kind: "CANDIDATE_DATA", version: "v1" },
          { kind: "CONTACT", version: "v1" },
        ],
      });
      for (const [index, attachment] of attachments.entries()) {
        await collaborationApi.uploadFile(
          candidate.reference,
          attachment.file,
          attachment.category,
        );
        setUploadProgress(Math.round(((index + 1) / attachments.length) * 100));
      }
      await collaborationApi.deleteDraft().catch(() => undefined);
      setSubmittedReference(candidate.reference);
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "Impossible d'envoyer la candidature.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submittedReference) {
    return (
      <main className="portal-page">
        <PortalHeader />
        <section className="success-shell" aria-labelledby="success-title">
          <div className="success-icon" aria-hidden="true">
            ✓
          </div>
          <p className="eyebrow">Candidature reçue</p>
          <h1 id="success-title">
            Votre proposition est entre de bonnes mains.
          </h1>
          <p className="lead-copy">
            Nous avons enregistré votre candidature. Conservez cette référence
            pour suivre son avancement sans créer de compte.
          </p>
          <div className="reference-card">
            <span>Référence du dossier</span>
            <strong>{submittedReference}</strong>
          </div>
          <p className="muted-copy">
            Un e-mail de confirmation vient d’être envoyé à {form.email}.
          </p>
          <a
            className="button button-primary"
            href={`/?reference=${encodeURIComponent(submittedReference)}`}
          >
            Suivre mon dossier <span aria-hidden="true">→</span>
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="portal-page">
      <PortalHeader draftRecovered={draftRecovered} />
      <section className="hero-grid" aria-labelledby="page-title">
        <div className="hero-copy">
          <p className="eyebrow">MonarQue Group · Collaboration</p>
          <h1 id="page-title">
            Construisons quelque chose de solide, ensemble.
          </h1>
          <p className="lead-copy">
            Partagez votre expertise, votre manière de penser et la valeur que
            vous souhaitez créer. Nous étudions chaque proposition avec
            attention.
          </p>
          <div className="hero-meta">
            <span>
              <b>01</b> Sans compte
            </span>
            <span>
              <b>02</b> Brouillon sécurisé
            </span>
            <span>
              <b>03</b> Réponse suivie
            </span>
          </div>
        </div>
        <aside className="hero-note" id="how-it-works">
          <span className="note-number">01</span>
          <h2>Une candidature qui vous ressemble.</h2>
          <p>
            Pas de compte à créer. Vos informations restent dans un brouillon
            sécurisé pendant que vous préparez votre proposition.
          </p>
          <div className="note-rule" />
          <p className="note-small">
            Temps estimé <strong>6–8 minutes</strong>
          </p>
        </aside>
      </section>
      <section
        className="application-shell"
        aria-label="Formulaire de candidature"
      >
        <div className="progress-header">
          <div>
            <p className="eyebrow">Votre proposition</p>
            <h2>{steps[step]!.title}</h2>
          </div>
          <span className="progress-count">{progress}</span>
        </div>
        <div className="progress-track" aria-hidden="true">
          <span style={{ width: progress }} />
        </div>
        <nav className="step-nav" aria-label="Étapes de candidature">
          {steps.map((item, index) => (
            <span
              className={
                index === step
                  ? "step-item is-current"
                  : index < step
                    ? "step-item is-done"
                    : "step-item"
              }
              key={item.eyebrow}
            >
              <b>{item.eyebrow}</b>
              {item.title}
            </span>
          ))}
        </nav>
        <form onSubmit={submit}>
          {errors.length > 0 && (
            <div className="alert alert-error" role="alert">
              <strong>Quelques vérifications sont nécessaires.</strong>
              <ul>
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          )}
          {submissionError && (
            <div className="alert alert-error" role="alert">
              {submissionError}
            </div>
          )}
          {step === 0 && (
            <div className="form-grid">
              <Field
                id="firstName"
                label="Prénom"
                value={form.firstName}
                onChange={(value) => updateField("firstName", value)}
                autoComplete="given-name"
                placeholder="Ameno"
                required
              />
              <Field
                id="lastName"
                label="Nom"
                value={form.lastName}
                onChange={(value) => updateField("lastName", value)}
                autoComplete="family-name"
                placeholder="Sompwe"
                required
              />
              <Field
                id="email"
                label="Adresse e-mail"
                value={form.email}
                onChange={(value) => updateField("email", value)}
                autoComplete="email"
                placeholder="vous@exemple.com"
                type="email"
                wide
                required
              />
              <Field
                id="phone"
                label="Téléphone"
                value={form.phone}
                onChange={(value) => updateField("phone", value)}
                autoComplete="tel"
                placeholder="Optionnel"
              />
              <Field
                id="city"
                label="Ville / pays"
                value={form.city}
                onChange={(value) => updateField("city", value)}
                autoComplete="address-level2"
                placeholder="Kinshasa, RDC"
              />
            </div>
          )}
          {step === 1 && (
            <div className="form-grid">
              <Field
                id="primaryDomain"
                label="Votre domaine principal"
                value={form.primaryDomain}
                onChange={(value) => updateField("primaryDomain", value)}
                placeholder="Ex. stratégie, design, développement..."
                wide
                required
              />
              <SelectField
                id="declaredLevel"
                label="Niveau d’expérience"
                value={form.declaredLevel}
                onChange={(value) => updateField("declaredLevel", value)}
                options={[
                  ["", "Choisir"],
                  ["JUNIOR", "Débutant"],
                  ["INTERMEDIATE", "Confirmé"],
                  ["SENIOR", "Senior"],
                  ["EXPERT", "Expert"],
                ]}
                required
              />
              <SelectField
                id="availability"
                label="Disponibilité"
                value={form.availability}
                onChange={(value) => updateField("availability", value)}
                options={[
                  ["", "Choisir"],
                  ["IMMEDIATE", "Immédiate"],
                  ["PART_TIME", "Temps partiel"],
                  ["FULL_TIME", "Temps plein"],
                  ["FLEXIBLE", "À définir ensemble"],
                ]}
                required
              />
              <SelectField
                id="collaborationType"
                label="Comment souhaitez-vous collaborer ?"
                value={form.collaborationType}
                onChange={(value) => updateField("collaborationType", value)}
                options={[
                  ["", "Choisir"],
                  ["MISSION", "Mission ponctuelle"],
                  ["PARTNERSHIP", "Partenariat"],
                  ["EMPLOYMENT", "Opportunité au sein de l’équipe"],
                  ["OTHER", "Autre format"],
                ]}
                wide
                required
              />
              <SelectField
                id="applicationType"
                label="Nature de la démarche"
                value={form.applicationType}
                onChange={(value) =>
                  updateField("applicationType", value as ApplicationType)
                }
                options={[
                  ["SPONTANEOUS", "Candidature spontanée"],
                  ["TARGETED", "Réponse à une opportunité"],
                  ["RECOMMENDATION", "Recommandation"],
                ]}
              />
              <Field
                id="referralName"
                label="Personne qui vous recommande"
                value={form.referralName}
                onChange={(value) => updateField("referralName", value)}
                placeholder="Optionnel"
              />
            </div>
          )}
          {step === 2 && (
            <div className="form-stack">
              <TextAreaField
                id="summary"
                label="Présentez votre proposition"
                value={form.summary}
                onChange={(value) => updateField("summary", value)}
                placeholder="Quel problème savez-vous résoudre ? Quelle valeur souhaitez-vous créer avec MonarQue ?"
                rows={7}
                hint={`${form.summary.length}/4000 caractères · minimum 40`}
                required
              />
              <TextAreaField
                id="aiUseDeclaration"
                label="Usage d’outils d’IA"
                value={form.aiUseDeclaration}
                onChange={(value) => updateField("aiUseDeclaration", value)}
                placeholder="Si vous utilisez l’IA dans votre travail, décrivez brièvement comment vous la contrôlez et la vérifiez."
                rows={3}
              />
              <CheckRow
                checked={form.nonSalaryAcknowledged}
                onChange={(value) =>
                  updateField("nonSalaryAcknowledged", value)
                }
              >
                Je comprends que cette première démarche porte sur une
                collaboration à construire, et non sur une promesse salariale
                automatique.
              </CheckRow>
              <CheckRow
                checked={form.consentData}
                onChange={(value) => updateField("consentData", value)}
              >
                J’accepte que MonarQue traite les informations de cette
                candidature pour l’étude de mon profil.
              </CheckRow>
              <CheckRow
                checked={form.consentContact}
                onChange={(value) => updateField("consentContact", value)}
              >
                J’accepte d’être recontacté au sujet de cette proposition.
              </CheckRow>
            </div>
          )}
          {step === 3 && (
            <div className="form-stack">
              <div className="upload-panel">
                <div>
                  <p className="eyebrow">Pièces jointes</p>
                  <h3>Ajoutez les éléments utiles à votre dossier.</h3>
                  <p className="muted-copy">
                    PDF, DOCX, XLSX, PPTX, JPG, PNG ou WEBP · 10 Mo maximum par
                    fichier.
                  </p>
                </div>
                <label
                  className="button button-secondary upload-button"
                  htmlFor="attachments"
                >
                  Choisir des fichiers
                  <input
                    id="attachments"
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.webp,.txt,.csv"
                    onChange={onFileChange}
                  />
                </label>
              </div>
              {attachments.length > 0 ? (
                <ul className="file-list">
                  {attachments.map((attachment) => (
                    <li key={`${attachment.file.name}-${attachment.file.size}`}>
                      <span className="file-type">
                        {attachment.file.name.split(".").pop()?.toUpperCase()}
                      </span>
                      <span>
                        <strong>{attachment.file.name}</strong>
                        <small>
                          {attachment.label} ·{" "}
                          {(attachment.file.size / 1024 / 1024).toFixed(2)} Mo
                        </small>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-upload">
                  <span aria-hidden="true">＋</span>
                  <p>
                    Vous pouvez déposer votre CV maintenant ou poursuivre sans
                    pièce jointe.
                  </p>
                </div>
              )}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="upload-progress">
                  <span style={{ width: `${uploadProgress}%` }} />
                </div>
              )}
              <CheckRow
                checked={form.rememberDraft}
                onChange={(value) => updateField("rememberDraft", value)}
              >
                Conserver mon brouillon sur cet appareil pour pouvoir reprendre
                plus tard.
              </CheckRow>
            </div>
          )}
          <div className="form-actions">
            {step > 0 ? (
              <button
                className="button button-ghost"
                type="button"
                onClick={previousStep}
              >
                Retour
              </button>
            ) : (
              <span />
            )}
            {step < steps.length - 1 ? (
              <button
                className="button button-primary"
                type="button"
                onClick={nextStep}
              >
                {draftSaving ? "Sauvegarde…" : "Continuer"}
                <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button
                className="button button-primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Envoi en cours…" : "Envoyer ma candidature"}
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </form>
      </section>
      <footer className="portal-footer">
        <span>MonarQue Group</span>
        <span>Vos données restent confidentielles.</span>
        <span>v1.0</span>
      </footer>
    </main>
  );
}

function PortalHeader({
  draftRecovered = false,
}: {
  draftRecovered?: boolean;
}) {
  return (
    <header className="portal-header">
      <a className="brand" href="/" aria-label="MonarQue Group">
        <img src="/monarque-group-mark.png" alt="" />
        <span>
          MONARQUE <b>GROUP</b>
        </span>
      </a>
      <div className="header-actions">
        {draftRecovered && (
          <span className="draft-notice">Brouillon restauré</span>
        )}
        <a className="header-link" href="#how-it-works">
          Comment ça marche ?
        </a>
      </div>
    </header>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  type = "text",
  wide = false,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  type?: string;
  wide?: boolean;
  required?: boolean;
}) {
  return (
    <div className={`field${wide ? " field-wide" : ""}`}>
      <label htmlFor={id}>
        {label}
        {required && <span> *</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
      />
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  wide = false,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[][];
  wide?: boolean;
  required?: boolean;
}) {
  return (
    <div className={`field${wide ? " field-wide" : ""}`}>
      <label htmlFor={id}>
        {label}
        {required && <span> *</span>}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows,
  hint,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows: number;
  hint?: string;
  required?: boolean;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required && <span> *</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}

function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="check-row">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{children}</span>
    </label>
  );
}
