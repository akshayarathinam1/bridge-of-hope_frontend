'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { DeadlineNote } from '@/components/CampaignDeadline';
import SectionLabel from "@/components/ui/SectionLabel";
import {
  FiArrowLeft,
  FiX,
  FiLock,
  FiAlertCircle,
} from "react-icons/fi";
import { SITE_IMAGES } from '@/lib/images';
import { apiMutate } from "@/lib/api";
import { friendlyPaymentError, NETWORK_ERROR_MESSAGE, VERIFY_ERROR_MESSAGE } from "@/lib/paymentErrors";
import { isValidEmail, rememberReceiptEmail, suggestEmailFix } from "@/lib/emailCheck";
import { digitsOnly, lettersOnly, phoneOnly, PHONE_PATTERN, PHONE_TITLE } from "@/lib/inputFilters";
import { isBankTransferMode } from "@/lib/payments";
import UpdatesConsent from "@/components/ui/UpdatesConsent";
import BankTransferDetails from "@/components/sections/BankTransferDetails";
import {
  BLIND_CAMPAIGN_SLUG,
  DEFAULT_AMOUNT,
  DONATION_NOTE,
  PRESET_AMOUNTS,
  TRUST,
  TRUST_BOX_TEXT,
  giftLabelFor,
  giftsPriced,
} from "@/lib/campaign";
import type { BankTransferResponse, CreateOrderResponse, VerifyResponse } from "@/types/api";

/* `id` is the backend campaign slug (see seed_dev.py and the admin dashboard's causes). */
const CAUSES = [
  { id: BLIND_CAMPAIGN_SLUG, label: "Blind Children Campaign" },
  { id: "education", label: "Child Education" },
  { id: "child-orphan-care", label: "Child Care" },
  { id: "elderly-care", label: "Elderly Care" },
  { id: "medical-support", label: "Medical Support" },
];

const MIN_AMOUNT = 100;
const MAX_AMOUNT = 10_00_000;
const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

type Step = "step1" | "step2" | "bank" | "failed";

export default function DonationImpactCard() {
  const router = useRouter();

  // Step 1 State
  const [step, setStep] = useState<Step>("step1");
  const [selectedAmount, setSelectedAmount] = useState<number>(DEFAULT_AMOUNT);
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [cause, setCause] = useState<string>(BLIND_CAMPAIGN_SLUG);

  // Step 2 State
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [emailTouched, setEmailTouched] = useState<boolean>(false);
  const [mobile, setMobile] = useState<string>("");
  const [wantsUpdates, setWantsUpdates] = useState<boolean>(false);
  const [claimTax, setClaimTax] = useState<boolean>(false);
  const [panNumber, setPanNumber] = useState<string>("");

  // Step 3 / payment State
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [bankDonation, setBankDonation] = useState<{ id: string; reference: string; amount: number } | null>(null);

  const amount = isCustom ? Number(customAmount) || 0 : selectedAmount;
  const amountValid = amount >= MIN_AMOUNT && amount <= MAX_AMOUNT;
  const formattedAmount = `₹${amount.toLocaleString("en-IN")}`;
  const selectedCauseLabel = CAUSES.find((c) => c.id === cause)?.label || CAUSES[0].label;

  const emailValid = isValidEmail(email);
  const emailSuggestion = emailValid ? suggestEmailFix(email) : null;
  const showEmailError = emailTouched && email.length > 0 && !emailValid;
  const panValid = !claimTax || PAN_PATTERN.test(panNumber);
  const phoneValid = !mobile || new RegExp(`^${PHONE_PATTERN}$`).test(mobile);
  const detailsValid = fullName.trim().length > 0 && emailValid && panValid && phoneValid;

  /** Temporary launch flow: record the pledge on the backend, then show our bank details. */
  const recordBankTransfer = async () => {
    setIsProcessing(true);
    setError("");
    const { data, status } = await apiMutate<BankTransferResponse>(
      "/donations/bank-transfer/",
      {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: mobile.replace(/\s+/g, "") || undefined,
        pan_number: claimTax ? panNumber : undefined,
        amount,
        campaign_slug: cause,
        wants_updates: wantsUpdates,
      },
      "POST",
      { "Idempotency-Key": crypto.randomUUID() },
    );
    setIsProcessing(false);
    if (status === 429) {
      setError("Too many attempts. Please wait a moment and try again.");
      setStep("failed");
    } else if (!data.success) {
      setError(data.message ?? "We couldn't record your donation. Please try again.");
      setStep("failed");
    } else {
      rememberReceiptEmail(email.trim());
      setBankDonation({ id: data.donation_id, reference: data.reference_code, amount: data.amount_paise / 100 });
      setStep("bank");
    }
  };

  /** Create a real order on the backend, open Razorpay Checkout, then verify the payment. */
  const handlePayNow = async () => {
    if (isProcessing || !amountValid || !detailsValid) return;
    if (isBankTransferMode) {
      await recordBankTransfer();
      return;
    }
    if (typeof window === "undefined" || !window.Razorpay) {
      setError("The payment window is still loading. Please try again in a moment.");
      setStep("failed");
      return;
    }
    setIsProcessing(true);
    setError("");

    const fail = (message: string) => {
      setError(message);
      setIsProcessing(false);
      setStep("failed");
    };

    try {
      const { data: order, status: orderStatus } = await apiMutate<CreateOrderResponse>(
        "/donations/create-order/",
        {
          full_name: fullName.trim(),
          email: email.trim(),
          phone: mobile.replace(/\s+/g, "") || undefined,
          pan_number: claimTax ? panNumber : undefined,
          amount,
          campaign_slug: cause,
          wants_updates: wantsUpdates,
        },
        "POST",
        { "Idempotency-Key": crypto.randomUUID() },
      );

      if (orderStatus === 429) {
        fail("Too many attempts. Please wait a moment and try again.");
        return;
      }
      if (!order.success || !order.razorpay_order_id) {
        fail(order.message ?? "We couldn't start your payment. You haven't been charged. Please try again.");
        return;
      }

      const rzp = new window.Razorpay({
        key: order.razorpay_key_id,
        order_id: order.razorpay_order_id,
        amount: order.amount_paise,
        currency: "INR",
        name: "Bridge of Hope Foundation",
        description: `Donation – ${selectedCauseLabel}`,
        prefill: {
          name: order.donor.name,
          email: order.donor.email,
          contact: order.donor.phone || mobile.replace(/\s+/g, ""),
        },
        theme: { color: "#D92626" },
        modal: {
          ondismiss: () => setIsProcessing(false),
        },
        handler: async (response) => {
          try {
            const { data: verify } = await apiMutate<VerifyResponse>("/donations/verify/", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (verify.success) {
              rememberReceiptEmail(order.donor.email ?? email);
              router.push(`/donate/thank-you?donation_id=${verify.donation_id ?? order.donation_id}`);
            } else {
              fail(verify.message ?? VERIFY_ERROR_MESSAGE);
            }
          } catch {
            fail(VERIFY_ERROR_MESSAGE);
          }
        },
      });
      rzp.on("payment.failed", (resp) => fail(friendlyPaymentError(resp)));
      rzp.open();
    } catch {
      fail(NETWORK_ERROR_MESSAGE);
    }
  };

  return (
    <section id="donate-section" className="relative pt-14 pb-24 bg-white overflow-visible">
      {/* ── Absolute Hero-matched blue + white background — covers top ~45% ── */}
      <div className="absolute inset-x-0 top-0 h-[45%] min-h-[260px] bg-[#032a6a] z-0 overflow-hidden">
        <Image
          src={SITE_IMAGES.childrenSmiling}
          alt=""
          fill
          className="object-cover object-center opacity-85"
        />
        {/* Blue mixed with white gradient overlays identical to hero */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#032a6a]/75 via-[#0e3b82]/50 to-white/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#032a6a]/60 via-transparent to-white/25" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.25)_0%,_transparent_65%)]" />
      </div>

      {/* ── Content layer ── */}
      <div className="relative z-10 container-site flex flex-col items-center">
        {/* Section Heading */}
        <div className="w-full max-w-4xl mb-6 sm:mb-8 text-center sm:text-left">
          <SectionLabel light>Step 1: Choose your gift</SectionLabel>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.18] sm:leading-[1.1] tracking-tight mt-2">
            Light up a blind child&rsquo;s classroom
          </h2>
          <p className="mt-3 text-sm sm:text-base text-white/90">
            {giftsPriced
              ? "Choose an amount. Each one is matched to something real a child receives."
              : "Choose an amount."}
          </p>
          <DeadlineNote dark className="mt-2" />
        </div>

        {/* ── White Card — centered, straddles dark/white boundary ── */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl bg-white border border-gray-100 min-h-0 sm:min-h-[580px]"
        >
          {/* ── Left Column: Multi-Step Interactive Donation Card (col-span-7) ── */}
          <div className="lg:col-span-7 p-4 sm:p-8 md:p-9 flex flex-col justify-between bg-white">
            <AnimatePresence mode="wait">
              {/* ─────────────────────────────────────────────────────────────
                  STEP 1 — START YOUR DONATION
              ───────────────────────────────────────────────────────────── */}
              {step === "step1" && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col flex-1 justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="pb-3 mb-4 border-b border-gray-100">
                      <span className="text-xs font-bold text-brand-red uppercase tracking-wider">
                        STEP 1: CHOOSE YOUR GIFT
                      </span>
                    </div>

                    {/* Donation Amount */}
                    <div className="mb-5">
                      <label className="block text-xs font-bold text-brand-black uppercase tracking-wider mb-2">
                        Donation Amount
                      </label>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-2">
                        {PRESET_AMOUNTS.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => {
                              setSelectedAmount(amt);
                              setIsCustom(false);
                            }}
                            className={`py-2 px-1 rounded-full text-xs font-bold border-2 transition-all duration-200 text-center ${
                              !isCustom && selectedAmount === amt
                                ? "bg-brand-red text-white border-brand-red shadow-sm"
                                : "bg-white text-brand-black border-gray-200 hover:border-brand-black"
                            }`}
                          >
                            ₹{amt.toLocaleString("en-IN")}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setIsCustom(true)}
                          className={`py-2 px-1 rounded-full text-xs font-bold border-2 transition-all duration-200 text-center ${
                            isCustom
                              ? "bg-brand-black text-white border-brand-black shadow-sm"
                              : "bg-white text-brand-black border-gray-200 hover:border-brand-black"
                          }`}
                        >
                          Custom
                        </button>
                      </div>

                      {!isCustom && giftLabelFor(selectedAmount) && (
                        <p className="text-xs font-semibold text-gray-700">Gives: {giftLabelFor(selectedAmount)}</p>
                      )}

                      {/* Custom Input when active */}
                      {isCustom && (
                        <div className="mt-2 flex items-center gap-2 bg-gray-50 border-2 border-brand-black rounded-full px-4 py-1.5">
                          <span className="text-sm font-bold text-brand-black">₹</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={customAmount}
                            onChange={(e) => setCustomAmount(digitsOnly(e.target.value).slice(0, String(MAX_AMOUNT).length))}
                            placeholder="Enter amount"
                            className="flex-1 bg-transparent text-brand-black font-bold text-sm outline-none"
                            autoFocus
                          />
                        </div>
                      )}
                    </div>

                    {/* Choose a Cause */}
                    <div className="mb-6">
                      <label className="block text-xs font-bold text-brand-black uppercase tracking-wider mb-2.5">
                        Choose a Cause
                      </label>
                      <div className="space-y-1.5">
                        {CAUSES.map((c) => (
                          <label
                            key={c.id}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border cursor-pointer transition-all duration-200 ${
                              cause === c.id
                                ? "bg-brand-red-light/40 border-brand-red text-brand-black font-semibold"
                                : "bg-gray-50/50 border-gray-200 text-gray-700 hover:border-gray-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name="cause"
                              checked={cause === c.id}
                              onChange={() => setCause(c.id)}
                              className="w-3.5 h-3.5 accent-brand-red"
                            />
                            <span className="text-xs sm:text-sm">{c.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Step 1 Action Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (amountValid) setStep("step2");
                    }}
                    disabled={!amountValid}
                    className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-brand-red hover:bg-brand-red-dark disabled:bg-gray-300 text-white text-sm font-bold shadow-[0_4px_18px_rgba(255,113,0,0.4)] hover:shadow-[0_8px_25px_rgba(255,113,0,0.5)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/35 before:to-transparent before:-translate-x-full hover:before:translate-x-full before:transition-transform before:duration-700 before:ease-in-out before:pointer-events-none cursor-pointer"
                  >
                    <span>Continue with {formattedAmount} →</span>
                  </button>
                  <p className="mt-3 text-center text-xs text-gray-500">{DONATION_NOTE}</p>
                  {isCustom && customAmount !== "" && !amountValid && (
                    <p className="mt-2 text-center text-[11px] text-red-600">
                      Please enter an amount between ₹{MIN_AMOUNT} and ₹{MAX_AMOUNT.toLocaleString("en-IN")}.
                    </p>
                  )}
                </motion.div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  STEP 2 — YOUR DETAILS
              ───────────────────────────────────────────────────────────── */}
              {step === "step2" && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col flex-1 justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="pb-3 mb-4 border-b border-gray-100">
                      <span className="text-xs font-bold text-brand-red uppercase tracking-wider block mb-1">
                        STEP 2: YOUR DETAILS
                      </span>
                      <p className="text-xs text-gray-500">
                        Help us create your donation record and receipt.
                      </p>
                    </div>

                    {/* Form Fields */}
                    <div className="space-y-3 mb-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(lettersOnly(e.target.value))}
                          placeholder="Your full name"
                          autoComplete="name"
                          maxLength={200}
                          className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm font-medium text-brand-black outline-none focus:border-brand-red"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          onBlur={() => setEmailTouched(true)}
                          placeholder="you@example.com"
                          autoComplete="email"
                          aria-invalid={showEmailError ? true : undefined}
                          aria-describedby="home-donor-email-help"
                          className={`w-full px-4 py-2.5 rounded-xl bg-gray-50 border text-xs sm:text-sm font-medium text-brand-black outline-none ${
                            showEmailError ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-brand-red"
                          }`}
                        />
                        <div id="home-donor-email-help" className="mt-1 text-[11px]" aria-live="polite">
                          {showEmailError ? (
                            <p className="text-red-600">Please enter a valid email address, like name@example.com.</p>
                          ) : emailSuggestion ? (
                            <p className="text-brand-navy">
                              Did you mean{" "}
                              <button
                                type="button"
                                onClick={() => setEmail(emailSuggestion)}
                                className="font-semibold underline underline-offset-2 hover:text-brand-orange"
                              >
                                {emailSuggestion}
                              </button>
                              ?
                            </p>
                          ) : (
                            <p className="text-gray-500">
                              {isBankTransferMode
                                ? "Your receipt will be emailed here once we confirm your transfer."
                                : "Your receipt will be emailed here right after payment."}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Mobile Number
                        </label>
                        <input
                          type="tel"
                          value={mobile}
                          onChange={(e) => setMobile(phoneOnly(e.target.value))}
                          placeholder="+91XXXXXXXXXX"
                          autoComplete="tel"
                          inputMode="tel"
                          maxLength={14}
                          aria-invalid={mobile && !phoneValid ? true : undefined}
                          className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm font-medium text-brand-black outline-none focus:border-brand-red"
                        />
                        {mobile && !phoneValid ? (
                          <p className="mt-1 text-[11px] text-red-600">{PHONE_TITLE}.</p>
                        ) : (
                          <p className="mt-1 text-[11px] text-gray-500">Needed only if you want updates on WhatsApp.</p>
                        )}
                      </div>

                      <UpdatesConsent checked={wantsUpdates} onChange={setWantsUpdates} />

                      {/* Tax Benefits Checkbox: only once 80G is approved (TRUST.taxReceiptsActive) */}
                      {TRUST.taxReceiptsActive && <div className="pt-1">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={claimTax}
                            onChange={(e) => setClaimTax(e.target.checked)}
                            className="w-4 h-4 rounded text-brand-red accent-brand-red"
                          />
                          <span className="text-xs font-semibold text-gray-700">
                            I would like to claim tax benefits, if eligible
                          </span>
                        </label>

                        {claimTax && (
                          <div className="mt-2">
                            <label className="block text-[11px] font-bold text-gray-600 mb-1">
                              PAN Number
                            </label>
                            <input
                              type="text"
                              value={panNumber}
                              onChange={(e) => setPanNumber(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                              placeholder="ABCDE1234F"
                              maxLength={10}
                              className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-mono font-bold text-brand-black uppercase tracking-wider outline-none focus:border-brand-red"
                            />
                            <p className={`mt-1 text-[11px] ${panNumber && !panValid ? "text-red-600" : "text-gray-500"}`}>
                              {panNumber && !panValid
                                ? "PAN should look like ABCDE1234F (5 letters, 4 digits, 1 letter)."
                                : "Needed for the 80G tax receipt."}
                            </p>
                          </div>
                        )}
                      </div>}
                    </div>
                  </div>

                  {/* Step 2 Actions: pay straight away in Razorpay Checkout */}
                  <div className="pt-3">
                    <p className="mb-3 text-center text-[11px] text-gray-500">
                      Donating <span className="font-bold text-brand-black">{formattedAmount}</span> to{" "}
                      <span className="font-semibold text-brand-black">{selectedCauseLabel}</span>
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setStep("step1")}
                        disabled={isProcessing}
                        className="px-5 py-3 rounded-full border-2 border-gray-200 text-xs font-bold text-gray-600 hover:border-brand-black hover:text-brand-black transition-colors flex items-center gap-1.5"
                      >
                        <FiArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (detailsValid) handlePayNow();
                          else setEmailTouched(true);
                        }}
                        disabled={!detailsValid || isProcessing}
                        className="flex-1 group relative overflow-hidden inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-brand-red hover:bg-brand-red-dark disabled:bg-gray-300 text-white text-xs sm:text-sm font-bold shadow-md transition-all duration-300"
                      >
                        {isProcessing ? (
                          <span className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            <span>Processing…</span>
                          </span>
                        ) : (
                          <span>
                            {isBankTransferMode ? `Proceed to Pay ${formattedAmount} (QR / UPI) →` : `Donate ${formattedAmount} Securely →`}
                          </span>
                        )}
                      </button>
                    </div>
                    <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
                      <FiLock className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                      <span>
                        {isBankTransferMode
                          ? "Pay via UPI QR (GPay, PhonePe, Paytm) or bank transfer."
                          : "Pay securely with UPI, card or net banking via Razorpay."}
                      </span>
                    </p>
                  </div>
                </motion.div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  BANK TRANSFER — temporary launch flow
              ───────────────────────────────────────────────────────────── */}
              {step === "bank" && bankDonation && (
                <motion.div
                  key="bank"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.25 }}
                >
                  <BankTransferDetails
                    donationId={bankDonation.id}
                    referenceCode={bankDonation.reference}
                    amountInr={bankDonation.amount}
                    programName={selectedCauseLabel}
                  />
                </motion.div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  PAYMENT FAILED
              ───────────────────────────────────────────────────────────── */}
              {step === "failed" && (
                <motion.div
                  key="failed"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col flex-1 justify-between text-center py-4"
                >
                  <div>
                    <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center mb-3">
                      <FiX className="w-7 h-7 stroke-[3]" />
                    </div>

                    <h3 className="text-xl font-black text-brand-black mb-1">
                      {isBankTransferMode ? "Donation Not Recorded" : "Payment Not Completed"}
                    </h3>
                    <p
                      role="alert"
                      className="flex items-start justify-center gap-1.5 text-xs sm:text-sm text-gray-600 max-w-xs mx-auto mb-6 leading-relaxed"
                    >
                      <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
                      <span>{error || "We couldn't complete your donation. Please try again."}</span>
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handlePayNow}
                      disabled={isProcessing}
                      className="w-full py-3 rounded-full bg-brand-red hover:bg-brand-red-dark disabled:opacity-70 text-white text-xs sm:text-sm font-bold shadow-md transition-colors"
                    >
                      {isProcessing ? "Processing…" : "Try Again"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setStep("step2");
                      }}
                      disabled={isProcessing}
                      className="w-full py-2.5 rounded-full border-2 border-gray-200 text-brand-black text-xs font-bold hover:bg-gray-50 transition-colors"
                    >
                      Edit Details
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Right Column: Hero image with torn brush edge (col-span-5) ── */}
          <div className="lg:col-span-5 relative min-h-[340px] lg:min-h-0 overflow-hidden bg-gray-100">
            <Image
              src={SITE_IMAGES.educationClassroom}
              alt="Teacher helping schoolchildren read at their desk"
              fill
              className="object-cover object-center"
            />
            {/* Torn brush stroke edge on the left */}
            <div
              className="hidden lg:block absolute inset-y-0 left-0 w-12 z-10 pointer-events-none"
              style={{
                background: "white",
                clipPath:
                  "polygon(0 0, 60% 0, 100% 4%, 80% 9%, 100% 14%, 70% 19%, 95% 24%, 75% 30%, 100% 35%, 65% 40%, 100% 46%, 70% 52%, 100% 57%, 80% 62%, 100% 67%, 75% 72%, 95% 77%, 65% 82%, 90% 87%, 60% 92%, 100% 97%, 100% 100%, 0 100%)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-black/95 via-brand-black/60 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <h3 className="text-xl sm:text-2xl font-extrabold leading-snug mb-2">You should be able to check us</h3>
              <p className="text-sm leading-relaxed text-white/95 mb-3">{TRUST_BOX_TEXT}</p>
              <Link href="/updates" className="text-sm font-bold underline underline-offset-4">
                Open the Updates page
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
