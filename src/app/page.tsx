 "use client";

import { FormEvent, useState } from "react";

type Status =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "success"; message: string }
  | { state: "error"; message: string };

const initialStatus: Status = { state: "idle" };

export default function Home() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>(initialStatus);

  const isLoading = status.state === "loading";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setStatus(initialStatus);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setStatus({
        state: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setStatus({ state: "loading" });

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data: { message?: string; error?: string } =
        await response.json();

      if (!response.ok) {
        setStatus({
          state: "error",
          message: data.error ?? "Something went wrong. Please try again.",
        });
        return;
      }

      setEmail("");
      setStatus({
        state: "success",
        message: data.message ?? "You're on the waitlist.",
      });
    } catch {
      setStatus({
        state: "error",
        message: "Network error. Please try again.",
      });
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-xl rounded-2xl border border-white/5 bg-white/5 px-6 py-8 shadow-xl backdrop-blur-sm sm:px-8 sm:py-10">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--reyvo-text-secondary)]">
            Reyvo
          </p>
          <h1 className="text-balance text-2xl font-semibold leading-tight text-[var(--reyvo-text)] sm:text-3xl">
            Meta ads analytics built for all businesses.
          </h1>
          <p className="text-sm leading-relaxed text-[var(--reyvo-text-secondary)] sm:text-base">
            Reyvo helps ecommerce brands understand what drives their ad
            performance. Join the waitlist for early access.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row"
        >
          <label className="sr-only" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-11 flex-1 rounded-full border border-white/10 bg-black/20 px-4 text-sm text-[var(--reyvo-text)] outline-none ring-0 transition focus:border-[var(--reyvo-button)] focus:bg-black/30 focus:ring-2 focus:ring-[var(--reyvo-button)]/40 placeholder:text-[var(--reyvo-text-secondary)] sm:h-12"
            disabled={isLoading}
            required
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--reyvo-button)] px-5 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--reyvo-button-hover)] disabled:cursor-not-allowed disabled:opacity-70 sm:h-12 sm:px-6"
          >
            {isLoading ? "Joining..." : "Join waitlist"}
          </button>
        </form>

        {status.state === "success" && (
          <p className="mt-3 text-sm font-medium text-emerald-300">
            {status.message}
          </p>
        )}

        {status.state === "error" && (
          <p className="mt-3 text-sm font-medium text-rose-300">
            {status.message}
          </p>
        )}

        <p className="mt-6 text-xs text-[var(--reyvo-text-secondary)]">
          We&apos;ll only email you about Reyvo and early access. No spam.
        </p>
      </div>
    </main>
  );
}
