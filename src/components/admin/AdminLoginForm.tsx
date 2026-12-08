"use client";

import { useState, type FormEvent } from "react";
import { Lock, LogIn } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";

export function AdminLoginForm({
  nextPath = "/admin",
  authConfigured,
}: {
  nextPath?: string;
  authConfigured: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const safeTarget =
    nextPath.startsWith("/admin") && !nextPath.startsWith("/admin/login")
      ? nextPath
      : "/admin";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both your administrator email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setError(json.error ?? "Authentication failed.");
        return;
      }

      window.location.assign(safeTarget);
    } catch {
      setError("Unable to reach authentication endpoint.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {!authConfigured ? (
        <Alert
          tone="warning"
          title="Environment Configuration Required"
        >
          Administrator login requires <code>AUTH_SESSION_SECRET</code> and{" "}
          <code>ADMIN_USERS_JSON</code> (or{" "}
          <code>ADMIN_BOOTSTRAP_EMAIL</code> /{" "}
          <code>ADMIN_BOOTSTRAP_PASSWORD_HASH</code>) to be configured in server
          environment variables. See <code>docs/DEPLOYMENT_GUIDE.md</code>.
        </Alert>
      ) : null}

      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6 shadow-[var(--shadow-card)] sm:p-8"
      >
        {error ? (
          <Alert tone="error" title="Sign-in failed" role="alert">
            {error}
          </Alert>
        ) : null}

        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          label="Administrator Email"
          placeholder="reviewer@example.org"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          label="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          disabled={submitting}
          aria-busy={submitting}
        >
          <LogIn aria-hidden="true" className="h-4 w-4" />
          <span>{submitting ? "Verifying Session…" : "Sign In to Governance"}</span>
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--color-ink-secondary)]">
          <Lock aria-hidden="true" className="h-3.5 w-3.5 text-[var(--color-brand-primary)]" />
          <span>
            Role-based access • Signed HttpOnly session • All actions audited
          </span>
        </p>
      </form>
    </div>
  );
}
