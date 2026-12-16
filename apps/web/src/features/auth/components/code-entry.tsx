"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { LOGIN_CODE_LENGTH, LOGIN_LINK_TTL_MINUTES } from "@yompi/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { verifyLoginCode } from "@/services/auth/auth";

const SIGNED_IN_PATH = "/adventures?welcome=1";

export function CodeEntry({ email, onChangeEmail }: { email: string; onChangeEmail: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setChecking(true);
    setError(null);
    const failure = await verifyLoginCode({ email, code });
    if (failure) {
      setChecking(false);
      setError(failure);
      return;
    }
    router.replace(SIGNED_IN_PATH);
    router.refresh();
  }

  return (
    <div
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6"
      role="status"
    >
      <h2 className="font-display text-2xl">Check your email</h2>
      <p className="text-sm text-muted">
        If <strong className="text-foreground">{email}</strong> can sign in, we sent a{" "}
        {LOGIN_CODE_LENGTH}-digit code and a sign-in link. Enter the code here or tap the link. Both
        expire in {LOGIN_LINK_TTL_MINUTES} minutes and work once.
      </p>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <label htmlFor="login-code" className="text-sm font-semibold">
          Verification code
        </label>
        <Input
          id="login-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={`\\d{${LOGIN_CODE_LENGTH}}`}
          maxLength={LOGIN_CODE_LENGTH}
          required
          placeholder={"0".repeat(LOGIN_CODE_LENGTH)}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
          className="text-center text-xl tracking-[0.5em]"
        />
        <Button type="submit" disabled={checking || code.length !== LOGIN_CODE_LENGTH}>
          {checking && <Spinner />}
          {checking ? "Checking…" : "Verify and sign in →"}
        </Button>
      </form>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={onChangeEmail}
        className="self-start text-sm text-accent underline"
      >
        Use a different email
      </button>
    </div>
  );
}
