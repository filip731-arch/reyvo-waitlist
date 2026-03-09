 "use client";

import { FormEvent, useEffect, useState } from "react";

type Status =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "success" }
  | { state: "error"; message: string };

const initialStatus: Status = { state: "idle" };

export default function Home() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>(initialStatus);

  const isLoading = status.state === "loading";

  useEffect(() => {
    if (status.state !== "success") return;
    import("canvas-confetti").then(({ default: confetti }) => {
      const opts = { particleCount: 120, spread: 90, origin: { y: 0.6 }, zIndex: 9999 };
      confetti(opts);
      setTimeout(() => {
        confetti({ ...opts, particleCount: 80, spread: 100, origin: { x: 0.3, y: 0.6 } });
      }, 150);
      setTimeout(() => {
        confetti({ ...opts, particleCount: 80, spread: 100, origin: { x: 0.7, y: 0.6 } });
      }, 300);
    });
  }, [status.state]);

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
      setStatus({ state: "success" });
    } catch {
      setStatus({
        state: "error",
        message: "Network error. Please try again.",
      });
    }
  };

  if (status.state === "success") {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="flex w-full max-w-xl flex-col items-center text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
            <svg
              className="h-8 w-8 text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-[var(--reyvo-text)] sm:text-3xl">
            You&apos;re on the waitlist! 🎉
          </h1>
          <p className="mt-3 text-[var(--reyvo-text-secondary)]">
            We&apos;ll be in touch soon.
          </p>
        </div>
      </main>
    );
  }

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
            className="min-h-[52px] flex-1 rounded-full border border-white/10 bg-black/20 px-5 py-3.5 text-base text-[var(--reyvo-text)] outline-none ring-0 transition focus:border-[var(--reyvo-button)] focus:bg-black/30 focus:ring-2 focus:ring-[var(--reyvo-button)]/40 placeholder:text-[var(--reyvo-text-secondary)] sm:min-h-[48px] sm:px-5 sm:py-3 sm:text-base"
            disabled={isLoading}
            required
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[var(--reyvo-button)] px-6 py-3.5 text-base font-medium text-white shadow-sm transition hover:bg-[var(--reyvo-button-hover)] disabled:cursor-not-allowed disabled:opacity-70 sm:min-h-[48px] sm:px-6 sm:py-3"
          >
            {isLoading ? "Joining..." : "Join waitlist"}
          </button>
        </form>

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
