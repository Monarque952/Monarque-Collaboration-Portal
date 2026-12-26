"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { apiFetch, ApiError } from "@/src/lib/api/http";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EditorialCard } from "@/components/ui/EditorialCard";
import { TextField } from "@/components/ui/FormControls";
import { MonarqueLogo } from "@/components/ui/MonarqueLogo";

export function InternalLoginView() {
  const [secret, setSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  function getSafeNextPath(): string {
    if (typeof window === "undefined") return "/interne";
    const requested = new URLSearchParams(window.location.search).get("next");
    if (
      requested &&
      requested.startsWith("/interne") &&
      !requested.startsWith("//") &&
      !requested.startsWith("/interne/connexion")
    ) {
      return requested;
    }
    return "/interne";
  }

  useEffect(() => {
    let cancelled = false;
    apiFetch("internal-auth/session")
      .then(() => {
        if (!cancelled) window.location.replace(getSafeNextPath());
      })
      .catch((reason) => {
        if (cancelled) return;
        if (!(reason instanceof ApiError) || reason.status !== 401) {
          setError(
            reason instanceof ApiError
              ? reason.message
              : "Impossible de vérifier la session actuelle.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch("internal-auth/login", {
        method: "POST",
        body: JSON.stringify({ secret }),
      });
      window.location.replace(getSafeNextPath());
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Connexion impossible pour le moment.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FBFBF9] text-[#10241C] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <section className="lg:col-span-5 space-y-6">
          <Link href="/" aria-label="MonarQue Group — Accueil">
            <MonarqueLogo variant="dark" markSize={48} />
          </Link>
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8C4D00] font-semibold">
              Accès réservé
            </p>
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight">
              Connexion à l’espace interne
            </h1>
            <p className="text-sm sm:text-base text-[#555F5A] leading-relaxed">
              Utilisez votre code opérateur configuré côté serveur. Il ne sera
              jamais conservé dans le navigateur.
            </p>
          </div>
          <div className="rounded-[22px] bg-[#E8EFEA] p-5 text-sm text-[#35443C] leading-relaxed flex gap-3">
            <ShieldCheck
              className="h-5 w-5 shrink-0 text-[#2B5816]"
              aria-hidden="true"
            />
            <p>
              La session est créée dans un cookie HttpOnly et expire
              automatiquement après huit heures.
            </p>
          </div>
        </section>

        <EditorialCard tone="white" padding="lg" className="lg:col-span-7">
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="flex items-center gap-3 border-b border-[#EFECE2] pb-4">
              <span className="h-10 w-10 rounded-full bg-[#E8EFEA] inline-flex items-center justify-center">
                <LockKeyhole className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-medium">
                  Authentification opérateur
                </h2>
                <p className="text-xs text-[#555F5A]">
                  Les droits sont déterminés côté serveur.
                </p>
              </div>
            </div>
            {error && (
              <Alert variant="error" onDismiss={() => setError(null)}>
                {error}
              </Alert>
            )}
            <TextField
              id="internal-secret"
              label="Code opérateur"
              type="password"
              required
              value={secret}
              onChange={(event) => setSecret(event.target.value)}
              autoComplete="current-password"
              helperText="Fourni hors du dépôt et configuré dans les variables serveur."
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link
                href="/"
                className="text-sm font-medium underline underline-offset-4 hover:text-[#8C4D00]"
              >
                Retour au portail public
              </Link>
              <Button
                type="submit"
                variant="primary"
                showArrowBadge
                loading={loading || checkingSession}
                disabled={checkingSession}
              >
                {checkingSession ? "Vérification…" : "Ouvrir la session"}
              </Button>
            </div>
          </form>
        </EditorialCard>
      </div>
    </main>
  );
}
