"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LOGIN_LINK_TTL_MINUTES } from "@yompi/shared";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import { API_URL } from "@/lib/config";
import { CodeEntry } from "./code-entry";
import { GoogleMark } from "./google-mark";
import { requestLoginLink } from "@/services/auth/auth";

const URL_ERRORS: Record<string, string> = {
  "invalid-link": "That sign-in link has expired or was already used. Request a new one below.",
  "google-failed": "Google sign-in didn't work. Please try again or use your email.",
  "google-unavailable": "Google sign-in isn't set up yet. Please use your email instead.",
};

type Mode = "signup" | "login";

export function JoinForm() {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(URL_ERRORS[params.get("error") ?? ""] ?? null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    const failure = await requestLoginLink(
      mode === "signup" ? { mode, email, name } : { mode, email },
    );
    setSending(false);
    if (failure) setError(failure);
    else setSentTo(email.trim().toLowerCase());
  }

  if (sentTo) return <CodeEntry email={sentTo} onChangeEmail={() => setSentTo(null)} />;

  const tab = (value: Mode, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === value}
      onClick={() => {
        setMode(value);
        setError(null);
      }}
      className={cn(
        "h-[39px] flex-1 text-sm font-medium transition-colors",
        mode === value ? "bg-foreground text-background" : "bg-surface-muted hover:bg-border-soft",
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" className="flex">
        {tab("signup", "Create account")}
        {tab("login", "Log in")}
      </div>

      <ButtonLink href={`${API_URL}/auth/google`} variant="outline" className="h-[39px]">
        <GoogleMark />
        Continue with Google
      </ButtonLink>

      <p className="text-center text-xs text-muted">or use your email</p>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className={cn(mode === "login" && "invisible")} inert={mode === "login"}>
          <Field label="Your name" htmlFor="name">
            <Input
              id="name"
              required={mode === "signup"}
              maxLength={80}
              autoComplete="name"
              placeholder="What should we call you?"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Email address" htmlFor="email">
          <Input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <Button type="submit" disabled={sending}>
          {sending && <Spinner />}
          {sending ? "Sending…" : "Email me a code and link →"}
        </Button>
      </form>

      {error ? (
        <p role="alert" className="min-h-9 text-xs text-red-700">
          {error}
        </p>
      ) : (
        <p className="min-h-9 text-xs text-muted">
          No password to remember. Your code and link expire in {LOGIN_LINK_TTL_MINUTES} minutes. By
          continuing, you agree to the Terms and Privacy Policy.
        </p>
      )}
      <p className="text-sm text-accent">
        Just looking around?{" "}
        <Link href="/" className="underline">
          Explore without an account →
        </Link>
      </p>
    </div>
  );
}
