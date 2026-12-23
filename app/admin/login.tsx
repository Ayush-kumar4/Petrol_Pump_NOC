"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
export function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const password = new FormData(e.currentTarget).get("password");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
    setBusy(false);
    if (res?.ok) router.refresh();
    else setError((await res?.json().catch(() => null))?.error ?? "Could not sign in. Please try again.");
  }
  return (
    <>
      <h1>Manage your page</h1>
      <form className="form" onSubmit={submit}>
        <label className="field">Password<input className="input" name="password" type="password" autoComplete="current-password" required autoFocus /></label>
        {error && <p className="notice bad" role="alert">{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
    </>
  );
}
