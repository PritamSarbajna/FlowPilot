import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Check,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  X,
  Ban,
} from "lucide-react";

import api from "../api/axios";
import { trackPointer } from "../utils/spotlight";
import { CARD_VARIANTS, EASE_OUT, ROW_VARIANTS, SPRING_SNAPPY } from "../utils/motion";

const plans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    description: "Explore your SEO potential.",
    features: [
      "1 website",
      "Daily SEO audits",
      "Basic SEO reports",
      "Standard processing priority",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 499,
    description: "For growing websites and teams.",
    popular: true,
    features: [
      "Up to 10 websites",
      "Hourly SEO audits",
      "AI-powered suggestions",
      "Advanced SEO insights",
      "Priority processing",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: 1499,
    description: "Maximum power for serious growth.",
    features: [
      "Unlimited websites",
      "Audits every 15 minutes",
      "AI-powered suggestions",
      "Advanced SEO insights",
      "Higher processing priority",
    ],
  },
];

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function Billing() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [paymentsError, setPaymentsError] = useState("");
  const [error, setError] = useState("");
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState("");

  const loadSubscription = async () => {
    try {
      setError("");
      const response = await api.get("/subscriptions/me");
      setSubscription(response.data.data);
    } catch {
      setError("Unable to load your subscription information.");
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentHistory = async () => {
    try {
      setPaymentsError("");

      const response = await api.get("/subscriptions/payments");

      setPayments(response.data.data || []);
    } catch (error) {
      console.error("Payment history error:", error);

      setPaymentsError("Unable to load payment history.");
    } finally {
      setPaymentsLoading(false);
    }
  };

  useEffect(() => {
    loadSubscription();
    loadPaymentHistory();
  }, []);

  const startCheckout = async (plan) => {
    try {
      setError("");
      setCheckoutMessage("");
      setCheckoutPlan(plan.id);

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout. Please try again.");
      }

      const response = await api.post("/subscriptions", {
        plan: plan.id,
      });

      const data = response.data.data;
      let paymentSucceeded = false;

      const options = {
        key: data.keyId,
        subscription_id: data.subscriptionId,
        name: "FlowPilot",
        description: `${plan.name} monthly subscription`,
        prefill: {
          name: data.name,
          email: data.email,
        },
        theme: {
          color: "#2f7bff",
        },

        handler: async (paymentResponse) => {
          paymentSucceeded = true;

          try {
            await api.post("/subscriptions/verify", {
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_subscription_id:
                paymentResponse.razorpay_subscription_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            setCheckoutMessage(
              "Payment verified. Your subscription will activate after Razorpay confirms it.",
            );

            await loadSubscription();
          } catch (verificationError) {
            console.error("Payment verification error:", verificationError);
            setError(
              "Payment was submitted, but verification could not be completed. Please contact support before retrying.",
            );
          } finally {
            setCheckoutPlan(null);
          }
        },

        modal: {
          ondismiss: async () => {
            if (!paymentSucceeded) {
              try {
                await api.post("/subscriptions/cancel-pending");
              } catch (cancelError) {
                console.error(
                  "Pending checkout cancellation error:",
                  cancelError,
                );
              }
            }

            setCheckoutPlan(null);
            await loadSubscription();
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", async (paymentError) => {
        console.error("Razorpay payment failed:", paymentError);

        setError(
          "Payment failed. You can try again after the pending checkout is cancelled.",
        );

        try {
          await api.post("/subscriptions/cancel-pending");
        } catch (cancelError) {
          console.error("Pending checkout cancellation error:", cancelError);
        }

        setCheckoutPlan(null);
        await loadSubscription();
      });

      razorpay.open();
    } catch (checkoutError) {
      console.error("Checkout error:", checkoutError);

      setError(
        checkoutError.response?.data?.message ||
          checkoutError.message ||
          "Unable to start checkout. Please try again.",
      );

      setCheckoutPlan(null);
    }
  };

  const handleCancelSubscription = async () => {
    try {
      setCancelling(true);
      setError("");
      setCancelMessage("");

      const response = await api.post("/subscriptions/cancel", {
        cancelAtPeriodEnd: true,
      });

      setCancelMessage(
        response.data.message ||
          "Your subscription cancellation has been scheduled.",
      );

      setShowCancelModal(false);
      await loadSubscription();
    } catch (cancelError) {
      console.error("Subscription cancellation error:", cancelError);

      setError(
        cancelError.response?.data?.message ||
          "Unable to cancel your subscription. Please try again.",
      );
    } finally {
      setCancelling(false);
    }
  };

  const currentPlan = subscription?.plan || "free";

  const canCancel =
    ["pro", "business"].includes(currentPlan) &&
    subscription?.provider === "razorpay" &&
    ["active", "past_due"].includes(subscription?.status) &&
    !subscription?.cancelAtPeriodEnd;

  return (
    <div className="space-y-5 p-4 pb-10 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">Billing &amp; Plans</h1>
          <p className="mt-0.5 text-xs text-[#8b93a3]">
            Subscription tier, website limits, and invoice history
          </p>
        </div>
        <span className="text-xs text-[#8b93a3]">Prices in INR · Billed monthly</span>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2.5 overflow-hidden rounded-xl border border-rose-500/25 bg-rose-500/[0.08] px-4 py-3 text-xs text-rose-300"
          >
            <AlertCircle size={14} />
            <span className="flex-1">{error}</span>
            <button type="button" onClick={loadSubscription} className="underline">
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checkoutMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2.5 overflow-hidden rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-4 py-3 text-xs text-emerald-300"
          >
            <ShieldCheck size={14} />
            {checkoutMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cancelMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2.5 overflow-hidden rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-4 py-3 text-xs text-emerald-300"
          >
            <ShieldCheck size={14} />
            {cancelMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <motion.div
              key={item}
              animate={{ opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 1.4, delay: item * 0.12, repeat: Infinity }}
              className="ws-card h-72 rounded-xl"
            />
          ))}
        </div>
      ) : subscription ? (
        <>
          {/* Current subscription */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="ws-card trace-line overflow-hidden rounded-xl"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-semibold text-white">
                    {subscription.planName} Plan
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] capitalize text-slate-200">
                    <motion.span
                      animate={{ scale: [1, 1.45, 1], opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                    />
                    {subscription.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#8b93a3]">
                  {subscription.unlimitedWebsites
                    ? "Unlimited websites"
                    : `${subscription.websiteLimit} website${subscription.websiteLimit === 1 ? "" : "s"}`}
                  {" · "}
                  {subscription.aiSuggestions
                    ? "AI suggestions enabled"
                    : "AI suggestions unavailable"}
                </p>
              </div>

              {canCancel && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setShowCancelModal(true)}
                  className="inline-flex h-8 w-fit items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                >
                  <Ban size={12} />
                  Cancel subscription
                </motion.button>
              )}
            </div>

            <div className="grid divide-y divide-white/[0.06] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-5 py-3.5">
                <p className="text-[11px] text-[#8b93a3]">Billing provider</p>
                <p className="mt-1 text-xs font-medium capitalize text-slate-200">
                  {subscription.provider}
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-[11px] text-[#8b93a3]">Period started</p>
                <p className="mt-1 text-xs font-medium text-slate-200">
                  {formatDate(subscription.currentPeriodStart)}
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-[11px] text-[#8b93a3]">Period ends</p>
                <p className="mt-1 text-xs font-medium text-slate-200">
                  {formatDate(subscription.currentPeriodEnd)}
                </p>
              </div>
            </div>

            {subscription.cancelAtPeriodEnd && (
              <div className="border-t border-white/[0.07] bg-white/[0.03] px-5 py-3 text-xs text-slate-300">
                Your subscription is scheduled to cancel at the end of the current billing period. Your paid features remain available until then.
              </div>
            )}
          </motion.section>

          {/* Plans grid */}
          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan, idx) => {
              const isCurrent = currentPlan === plan.id;

              return (
                <motion.div
                  key={plan.id}
                  custom={idx}
                  initial="hidden"
                  animate="visible"
                  variants={CARD_VARIANTS}
                  whileHover={{ y: -5 }}
                  onMouseMove={trackPointer}
                  className={`spot ws-card flex flex-col rounded-xl p-6 ${
                    plan.popular
                      ? "!border-[#2f7bff]/65 shadow-[0_-24px_65px_-35px_rgba(47,123,255,0.6)]"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">{plan.name}</h3>
                    {plan.popular && (
                      <motion.span
                        animate={{ opacity: [0.65, 1, 0.65] }}
                        transition={{ duration: 2.2, repeat: Infinity }}
                        className="rounded-lg border border-[#4d8dff]/30 bg-[#2f7bff]/15 px-2 py-0.5 text-[10px] font-medium text-[#7fabff]"
                      >
                        Recommended
                      </motion.span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-[#8b93a3]">{plan.description}</p>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-semibold tracking-tight tabular-nums text-white">
                      ₹{plan.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-[#8b93a3]">/ month</span>
                  </div>

                  <ul className="my-5 flex-1 space-y-2.5 border-t border-white/[0.07] pt-4 text-xs text-slate-300">
                    {plan.features.map((feature, fIdx) => (
                      <motion.li
                        key={feature}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.14 + idx * 0.06 + fIdx * 0.04, duration: 0.3 }}
                        className="flex items-center gap-2.5"
                      >
                        <Check size={14} className="shrink-0 text-[#4d8dff]" />
                        {feature}
                      </motion.li>
                    ))}
                  </ul>

                  <motion.button
                    type="button"
                    whileHover={
                      !(
                        isCurrent ||
                        plan.id === "free" ||
                        currentPlan !== "free" ||
                        checkoutPlan !== null ||
                        Boolean(subscription.pendingPlan)
                      )
                        ? { scale: 1.02 }
                        : undefined
                    }
                    whileTap={
                      !(
                        isCurrent ||
                        plan.id === "free" ||
                        currentPlan !== "free" ||
                        checkoutPlan !== null ||
                        Boolean(subscription.pendingPlan)
                      )
                        ? { scale: 0.97 }
                        : undefined
                    }
                    transition={SPRING_SNAPPY}
                    onClick={() => startCheckout(plan)}
                    disabled={
                      isCurrent ||
                      plan.id === "free" ||
                      currentPlan !== "free" ||
                      checkoutPlan !== null ||
                      Boolean(subscription.pendingPlan)
                    }
                    className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition ${
                      isCurrent
                        ? "border border-white/10 bg-white/[0.05] text-slate-300"
                        : currentPlan === "free" && checkoutPlan === null
                          ? plan.popular
                            ? "ws-primary"
                            : "ws-secondary"
                          : "cursor-not-allowed border border-white/[0.06] bg-white/[0.02] text-[#64748b]"
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <Check size={12} className="text-[#7fabff]" /> Current plan
                      </>
                    ) : checkoutPlan === plan.id ? (
                      <>
                        <RefreshCw size={12} className="animate-spin" /> Opening checkout...
                      </>
                    ) : currentPlan !== "free" ? (
                      "Plan change unavailable"
                    ) : plan.id === "free" ? (
                      "Free plan"
                    ) : subscription.pendingPlan ? (
                      "Checkout pending"
                    ) : checkoutPlan !== null ? (
                      "Please wait..."
                    ) : (
                      `Upgrade to ${plan.name}`
                    )}
                  </motion.button>
                </motion.div>
              );
            })}
          </div>

          <div className="ws-card flex items-center gap-2.5 rounded-xl px-5 py-3 text-xs text-[#8b93a3]">
            <ShieldCheck size={15} className="shrink-0 text-[#4d8dff]" />
            <span>Payments are processed securely through Razorpay hosted checkout.</span>
          </div>

          {/* Payment History */}
          <section className="ws-card overflow-hidden rounded-xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
              <h2 className="text-xs font-medium text-slate-200">Payment history</h2>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={loadPaymentHistory}
                disabled={paymentsLoading}
                className="ws-secondary flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium"
              >
                <RefreshCw size={11} className={paymentsLoading ? "animate-spin" : ""} />
                Refresh
              </motion.button>
            </div>

            {paymentsLoading ? (
              <div className="py-8 text-center text-xs text-[#8b93a3]">
                Loading payment history...
              </div>
            ) : paymentsError ? (
              <div className="py-6 text-center">
                <p className="mb-2 text-xs text-rose-400">{paymentsError}</p>
                <button
                  type="button"
                  onClick={loadPaymentHistory}
                  className="text-xs font-medium text-[#7fabff] underline hover:text-white"
                >
                  Try again
                </button>
              </div>
            ) : payments.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#8b93a3]">
                No payments recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[#8b93a3]">
                      <th className="px-5 py-3 font-medium">Plan</th>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Payment ID</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-5 py-3 text-right font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06]">
                    {payments.map((payment, idx) => (
                      <motion.tr
                        key={payment._id}
                        custom={idx}
                        initial="hidden"
                        animate="visible"
                        variants={ROW_VARIANTS}
                        className="transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="px-5 py-3.5 font-medium capitalize text-white">
                          {payment.plan}
                        </td>
                        <td className="px-4 py-3.5 text-[#8b93a3]">
                          {formatDate(payment.createdAt)}
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3.5 font-mono text-[#7fabff]">
                          {payment.providerPaymentId}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-medium text-white">
                          {new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: payment.currency || "INR",
                            maximumFractionDigits: 2,
                          }).format(payment.amount / 100)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span
                            className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium capitalize ${
                              payment.status === "success"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                : payment.status === "failed"
                                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                                  : "border-white/15 bg-white/[0.04] text-slate-300"
                            }`}
                          >
                            {payment.status}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}

      <AnimatePresence>
        {showCancelModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
            onClick={() => !cancelling && setShowCancelModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={SPRING_SNAPPY}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#090c14] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <h2 className="text-sm font-semibold text-white">Cancel subscription</h2>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  aria-label="Close modal"
                  className="rounded-lg p-1 text-[#8b93a3] transition hover:bg-white/[0.06] hover:text-white"
                >
                  <X size={15} />
                </motion.button>
              </div>

              <p className="mt-4 text-xs leading-5 text-[#8b93a3]">
                Your {subscription?.planName} plan will remain active until{" "}
                <span className="font-medium text-white">
                  {formatDate(subscription?.currentPeriodEnd)}
                </span>
                . You won&apos;t be charged for the next billing cycle after cancellation takes effect.
              </p>

              <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs leading-5 text-[#8b93a3]">
                Your websites, audit history, and reports will not be deleted. After the billing period ends, Free plan limits will apply.
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  className="ws-secondary h-8 rounded-lg px-3 text-xs font-medium"
                >
                  Keep plan
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleCancelSubscription}
                  disabled={cancelling}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-medium text-white transition hover:bg-rose-500 disabled:opacity-60"
                >
                  {cancelling ? (
                    <>
                      <RefreshCw size={12} className="animate-spin" /> Cancelling...
                    </>
                  ) : (
                    "Confirm cancellation"
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
