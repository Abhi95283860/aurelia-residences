"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  User,
  X,
} from "lucide-react";
import type { Apartment, FloorData } from "@/types/building";

interface BookViewingModalProps {
  mode: "booking" | "contact";
  prefilledFloor?: FloorData;
  prefilledUnit?: Apartment | null;
  onClose: () => void;
}

export function BookViewingModal({
  mode,
  prefilledFloor,
  prefilledUnit,
  onClose,
}: BookViewingModalProps) {
  const initialUnitInfo =
    prefilledUnit && prefilledFloor
      ? `${prefilledFloor.name} • Unit ${prefilledUnit.unitNumber} (${prefilledUnit.type})`
      : prefilledUnit
        ? `Unit ${prefilledUnit.unitNumber} (${prefilledUnit.type})`
        : "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [unitInfo] = useState(initialUnitInfo);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const todayIso = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
    ).replace(/\/+$/, "");

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(`${apiBaseUrl}/api/book-viewing`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          preferredDate,
          message: message.trim() || undefined,
          unitInfo: unitInfo.trim() || undefined,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        summary?: string;
      } | null;

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message ||
            payload?.summary ||
            "Unable to submit your viewing request. Please check your details and try again."
        );
      }

      setIsSuccess(true);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMessage(
          "The request timed out while contacting the concierge server. Please try again."
        );
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Network error while contacting the concierge server."
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="relative my-auto w-full max-w-lg rounded-3xl border border-gold/35 bg-[#0F1521]/95 p-6 shadow-2xl shadow-black/70 backdrop-blur-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 cursor-pointer rounded-full p-2 text-foreground/60 transition-colors hover:bg-white/10 hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        {isSuccess ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.25)]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">
              Private Sales Concierge
            </p>
            <h3
              id="booking-modal-title"
              className="mt-1.5 text-2xl font-light text-foreground"
            >
              Viewing Request Confirmed
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-foreground/70">
              Thank you, <span className="font-medium text-foreground">{name}</span>. Our private client advisor has received your request for{" "}
              <span className="text-gold">{preferredDate}</span> and sent a
              confirmation to <span className="text-foreground">{email}</span>.
            </p>
            {unitInfo && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-xs font-medium text-gold">
                <Building2 className="h-3.5 w-3.5" />
                <span>{unitInfo}</span>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-7 w-full cursor-pointer rounded-xl bg-gold py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B0F17] transition-all hover:bg-[#e3be47]"
            >
              Return to Aurelia Residences
            </button>
          </div>
        ) : (
          <>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
                {mode === "contact"
                  ? "Private Sales Gallery"
                  : "Private Tour Request"}
              </p>
              <h3
                id="booking-modal-title"
                className="mt-1.5 text-2xl font-light text-foreground"
              >
                {mode === "contact"
                  ? "Connect With Our Concierge"
                  : "Book a Private Viewing"}
              </h3>
              <p className="mt-1 text-xs text-foreground/60">
                Schedule an exclusive tour or request tailored residence
                information.
              </p>
            </div>

            {unitInfo && (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5">
                <Building2 className="h-4 w-4 shrink-0 text-gold" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Selected Residence
                  </p>
                  <p className="truncate text-xs font-medium text-foreground">
                    {unitInfo}
                  </p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="booking-name"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/70"
                >
                  Full Name *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold/70" />
                  <input
                    id="booking-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alexandra Sterling"
                    className="w-full rounded-xl border border-white/15 bg-[#0B0F17]/85 py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-foreground/35 focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-email"
                    className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/70"
                  >
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold/70" />
                    <input
                      id="booking-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alexandra@domain.com"
                      className="w-full rounded-xl border border-white/15 bg-[#0B0F17]/85 py-2.5 pr-3 pl-10 text-sm text-foreground placeholder:text-foreground/35 focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/70"
                  >
                    Phone *
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold/70" />
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      minLength={6}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full rounded-xl border border-white/15 bg-[#0B0F17]/85 py-2.5 pr-3 pl-10 text-sm text-foreground placeholder:text-foreground/35 focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-date"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/70"
                >
                  Preferred Viewing Date *
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold/70" />
                  <input
                    id="booking-date"
                    type="date"
                    required
                    min={todayIso}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0B0F17]/85 py-2.5 pr-4 pl-10 text-sm text-foreground [color-scheme:dark] focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-message"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/70"
                >
                  Message (Optional)
                </label>
                <div className="relative">
                  <MessageSquare className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-gold/70" />
                  <textarea
                    id="booking-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share preferred viewing time, residence preferences, or questions..."
                    className="w-full resize-none rounded-xl border border-white/15 bg-[#0B0F17]/85 py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-foreground/35 focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gold py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0F17] shadow-[0_0_24px_rgba(212,175,55,0.3)] transition-all hover:bg-[#e3be47] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending Request...</span>
                  </>
                ) : (
                  <span>Confirm Viewing Request</span>
                )}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
