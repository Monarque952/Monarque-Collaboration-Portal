import React from "react";
import {
  Archive,
  CheckCircle2,
  ClipboardList,
  Clock,
  HelpCircle,
  Inbox,
  MessageSquare,
  RotateCcw,
  Search,
  UserCheck,
  XCircle,
} from "lucide-react";
import { STATUS_META } from "@/data/portal-content";
import { ApplicationStatus } from "@/types/portal";
import { cn } from "@/lib/utils";

export interface StatusBadgeProps {
  status: ApplicationStatus;
  compact?: boolean;
  className?: string;
}

const iconByStatus: Record<ApplicationStatus, React.ReactNode> = {
  candidature_recue: (
    <Inbox className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  ),
  en_analyse: <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  informations_complementaires_demandees: (
    <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  ),
  preselectionnee: (
    <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  ),
  evaluation_a_realiser: (
    <ClipboardList className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  ),
  evaluation_en_cours: (
    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  ),
  echange_demande: (
    <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  ),
  retenue_pour_discussion: (
    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  ),
  non_retenue: <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  a_recontacter: (
    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  ),
  retiree: <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  archivee: <Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
};

const styleByTone: Record<string, string> = {
  neutral: "bg-[#E7ECE8] text-[#10241C]",
  ink: "bg-[#10241C] text-[#FBFBF9]",
  orange: "bg-[#FFF0DD] text-[#8C4D00]",
  yellow: "bg-[#FFF8D6] text-[#7B6000]",
  green: "bg-[#E6F3DF] text-[#2B5816]",
  red: "bg-[#FCEAE6] text-[#9B230E]",
};

export function StatusBadge({
  status,
  compact = false,
  className,
}: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium leading-tight",
        styleByTone[meta.tone],
        className,
      )}
    >
      {iconByStatus[status]}
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}
