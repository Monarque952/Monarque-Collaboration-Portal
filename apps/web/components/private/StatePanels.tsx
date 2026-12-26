"use client";

import React from "react";
import {
  AlertTriangle,
  Eye,
  FileSearch,
  Inbox,
  Lock,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function PrivateLoadingSkeleton({
  variant = "dashboard",
}: {
  variant?: "dashboard" | "table" | "card";
}) {
  if (variant === "table") {
    return (
      <div
        role="status"
        aria-label="Chargement des données en cours"
        className="space-y-3 rounded-[24px] border border-[#E2E5E1] bg-white p-5"
      >
        <div className="h-5 w-48 rounded-full bg-[#E8EFEA] animate-pulse" />
        <div className="space-y-2.5 pt-2">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="grid grid-cols-12 gap-3 items-center py-2.5 border-b border-[#EFECE2] last:border-b-0"
            >
              <div className="col-span-4 h-4 rounded-full bg-[#EFECE2] animate-pulse" />
              <div className="col-span-3 h-4 rounded-full bg-[#E8EFEA] animate-pulse" />
              <div className="col-span-3 h-6 rounded-full bg-[#E8EFEA] animate-pulse" />
              <div className="col-span-2 h-4 rounded-full bg-[#EFECE2] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div
        role="status"
        aria-label="Chargement en cours"
        className="rounded-[24px] border border-[#E2E5E1] bg-white p-6 space-y-4"
      >
        <div className="h-6 w-2/5 rounded-full bg-[#E8EFEA] animate-pulse" />
        <div className="h-4 w-4/5 rounded-full bg-[#EFECE2] animate-pulse" />
        <div className="h-24 w-full rounded-[18px] bg-[#E8EFEA]/65 animate-pulse" />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Chargement de l’espace en cours"
      className="space-y-6"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-[22px] border border-[#E2E5E1] bg-white p-5 space-y-3"
          >
            <div className="h-8 w-16 rounded-full bg-[#E8EFEA] animate-pulse" />
            <div className="h-3.5 w-24 rounded-full bg-[#EFECE2] animate-pulse" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 h-72 rounded-[24px] bg-[#E8EFEA]/65 animate-pulse" />
        <div className="lg:col-span-8 h-72 rounded-[24px] border border-[#E2E5E1] bg-white p-6 space-y-4">
          <div className="h-6 w-1/3 rounded-full bg-[#E8EFEA] animate-pulse" />
          <div className="h-4 w-2/3 rounded-full bg-[#EFECE2] animate-pulse" />
          <div className="h-36 w-full rounded-[18px] bg-[#EFECE2]/65 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

interface StateCardProps {
  icon: React.ReactNode;
  iconTone: "neutral" | "orange" | "red" | "yellow";
  title: string;
  description: string;
  primaryAction?: { label: string; onClick: () => void; loading?: boolean };
  secondaryAction?: { label: string; onClick: () => void };
  className?: string;
}

const iconToneStyles = {
  neutral: "bg-[#E8EFEA] text-[#10241C]",
  orange: "bg-[#FFF0DD] text-[#8C4D00]",
  yellow: "bg-[#FFF8D6] text-[#7B6000]",
  red: "bg-[#FCEAE6] text-[#B83017]",
};

function StateCard({
  icon,
  iconTone,
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
}: StateCardProps) {
  return (
    <div
      className={cn(
        "rounded-[26px] border border-[#E2E5E1] bg-white px-6 py-10 sm:px-10 text-center max-w-xl mx-auto",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto mb-5 h-13 w-13 rounded-full inline-flex items-center justify-center",
          iconToneStyles[iconTone],
        )}
      >
        {icon}
      </div>
      <h2 className="text-xl sm:text-2xl font-medium text-[#10241C] tracking-tight">
        {title}
      </h2>
      <p className="mt-2.5 text-sm text-[#555F5A] leading-relaxed max-w-md mx-auto">
        {description}
      </p>
      {(primaryAction || secondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {primaryAction && (
            <Button
              variant="primary"
              size="sm"
              loading={primaryAction.loading}
              onClick={primaryAction.onClick}
            >
              {primaryAction.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              variant="secondary"
              size="sm"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function PrivateEmptyState({
  title,
  description,
  actionLabel,
  onAction,
  className,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <StateCard
      icon={<Inbox className="h-6 w-6" aria-hidden="true" />}
      iconTone="neutral"
      title={title}
      description={description}
      primaryAction={
        actionLabel && onAction
          ? { label: actionLabel, onClick: onAction }
          : undefined
      }
      className={className}
    />
  );
}

export function PrivateNetworkErrorState({
  message,
  onRetry,
  className,
}: {
  message?: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <StateCard
      icon={<WifiOff className="h-6 w-6" aria-hidden="true" />}
      iconTone="red"
      title="Connexion interrompue"
      description={
        message ??
        "Impossible de joindre le service pour le moment. Vérifiez votre connexion réseau puis relancez la requête."
      }
      primaryAction={{ label: "Réessayer", onClick: onRetry }}
      className={className}
    />
  );
}

export function PrivateApiErrorState({
  message,
  onRetry,
  className,
}: {
  message?: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <StateCard
      icon={<AlertTriangle className="h-6 w-6" aria-hidden="true" />}
      iconTone="orange"
      title="Le service a rencontré une erreur"
      description={
        message ??
        "La requête n’a pas pu être traitée. Merci de renouveler l’opération dans quelques instants."
      }
      primaryAction={{ label: "Actualiser", onClick: onRetry }}
      className={className}
    />
  );
}

export function PrivateForbiddenState({
  onBack,
  className,
}: {
  onBack?: () => void;
  className?: string;
}) {
  return (
    <StateCard
      icon={<ShieldAlert className="h-6 w-6" aria-hidden="true" />}
      iconTone="red"
      title="Accès non autorisé"
      description="Votre session actuelle ne dispose pas des droits requis pour consulter cet espace. Contactez l’administrateur MonarQue Group si nécessaire."
      primaryAction={
        onBack
          ? { label: "Retour au portail public", onClick: onBack }
          : undefined
      }
      className={className}
    />
  );
}

export function PrivateSessionExpiredState({
  title = "Session expirée",
  description = "Pour protéger vos données, votre session sécurisée a pris fin. Veuillez vous reconnecter pour poursuivre.",
  actionLabel = "Se reconnecter",
  onReconnect,
  className,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onReconnect: () => void;
  className?: string;
}) {
  return (
    <StateCard
      icon={<Lock className="h-6 w-6" aria-hidden="true" />}
      iconTone="yellow"
      title={title}
      description={description}
      primaryAction={{ label: actionLabel, onClick: onReconnect }}
      className={className}
    />
  );
}

export function PrivateNotFoundState({
  title = "Ressource introuvable",
  description = "Le dossier demandé n’existe pas ou n’est plus accessible dans cet espace.",
  actionLabel = "Revenir à la vue principale",
  onAction,
  className,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction: () => void;
  className?: string;
}) {
  return (
    <StateCard
      icon={<FileSearch className="h-6 w-6" aria-hidden="true" />}
      iconTone="neutral"
      title={title}
      description={description}
      primaryAction={{ label: actionLabel, onClick: onAction }}
      className={className}
    />
  );
}

export interface DemoStateOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Barre discrète affichée UNIQUEMENT en mode aperçu (aucun backend configuré).
 * Permet de prévisualiser tous les états système sans modifier les flux réseau réels.
 */
export function DemoStateBar<T extends string>({
  value,
  onChange,
  options,
  label = "Mode aperçu (API non configurée)",
  onReset,
}: {
  value: T;
  onChange: (next: T) => void;
  options: DemoStateOption<T>[];
  label?: string;
  onReset?: () => void;
}) {
  return (
    <div
      role="region"
      aria-label="Sélecteur d’état en mode aperçu"
      className="bg-[#EFECE2] border-b border-[#DCE1DC] text-[#10241C]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#10241C]">
          <Eye
            className="h-3.5 w-3.5 shrink-0 text-[#8C4D00]"
            aria-hidden="true"
          />
          <span>{label}</span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="mq-preview-state" className="text-[#555F5A]">
            État simulé :
          </label>
          <select
            id="mq-preview-state"
            value={value}
            onChange={(e) => onChange(e.target.value as T)}
            className="rounded-full border border-[#CCD2CC] bg-white px-3 py-1 text-xs font-medium text-[#10241C] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20"
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-full border border-[#CCD2CC] bg-white px-2.5 py-1 text-xs font-medium text-[#10241C] hover:bg-[#E8EFEA] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
