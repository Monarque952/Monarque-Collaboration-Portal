"use client";

import React, { useState } from "react";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import type { AssessmentInvitation } from "@/src/lib/api/contracts";
import { collaborationApi } from "@/src/lib/api/client";
import { ApiError } from "@/src/lib/api/http";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

export interface AssessmentCandidateCardProps {
  reference: string;
  assessment: AssessmentInvitation;
  onSubmitted: () => void;
}

export function AssessmentCandidateCard({
  reference,
  assessment,
  onSubmitted,
}: AssessmentCandidateCardProps) {
  const [content, setContent] = useState("");
  const [aiDeclaration, setAiDeclaration] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content.trim()) {
      setError("Rédigez votre réponse avant de l’envoyer.");
      return;
    }
    if (!aiDeclaration.trim()) {
      setError(
        "Déclarez l’usage ou non d’un outil d’intelligence artificielle.",
      );
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await collaborationApi.submitAssessment(reference, assessment.id, {
        content: content.trim(),
        aiDeclaration: { statement: aiDeclaration.trim() },
      });
      onSubmitted();
    } catch (reason) {
      const apiError = reason as ApiError;
      setError(apiError.message || "La réponse n’a pas pu être envoyée.");
    } finally {
      setSubmitting(false);
    }
  };

  if (assessment.status === "SUBMITTED") {
    return (
      <div className="rounded-[16px] bg-[#E6F3DF] p-4 text-sm text-[#2B5816]">
        <p className="inline-flex items-center gap-2 font-medium">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Réponse envoyée pour « {assessment.template.name} ».
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[16px] bg-white/70 p-4"
      noValidate
    >
      <div className="flex items-start gap-2.5">
        <ClipboardCheck
          className="h-4 w-4 text-[#4E8A35] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h4 className="font-medium text-[#10241C]">
            {assessment.template.name}
          </h4>
          <p className="text-xs text-[#555F5A] leading-relaxed whitespace-pre-line">
            {assessment.template.instructions}
          </p>
        </div>
      </div>

      {assessment.template.exercises.length > 0 && (
        <ol className="list-decimal list-inside space-y-1 text-xs text-[#555F5A]">
          {assessment.template.exercises.map((exercise) => (
            <li key={exercise.id}>
              <span className="font-medium text-[#10241C]">
                {exercise.title}
              </span>
              {` · ${exercise.mode}`}
            </li>
          ))}
        </ol>
      )}

      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        rows={5}
        placeholder="Rédigez votre réponse ici..."
        className="w-full px-4 py-3 bg-[#FBFBF9] border border-[#DCE1DC] rounded-[14px] text-sm text-[#10241C] leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20"
      />
      <textarea
        value={aiDeclaration}
        onChange={(event) => setAiDeclaration(event.target.value)}
        rows={2}
        placeholder="Déclarez les outils d’IA utilisés, ou indiquez qu’aucun outil n’a été utilisé."
        className="w-full px-4 py-3 bg-[#FBFBF9] border border-[#DCE1DC] rounded-[14px] text-sm text-[#10241C] leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10241C]/20"
      />
      {error && <Alert variant="error">{error}</Alert>}
      <Button type="submit" variant="primary" size="sm" loading={submitting}>
        Envoyer ma réponse
      </Button>
    </form>
  );
}
