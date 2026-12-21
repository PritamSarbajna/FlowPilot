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
          color: "#171717",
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
    <div className="pb-10">
      <div className="flex flex-col justify-between gap-2 border-b border-neutral-800 px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-base font-semibold text-white">Billing &amp; Plans</h1>
          <p className="mt-0.5 text-xs text-neutral-500">
            Subscription tier, website limits, and invoice history
          </p>
        </div>
        <span className="text-xs text-neutral-500">Prices in INR · Billed monthly</span>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 border-b border-neutral-800 bg-red-950/30 px-6 py-3 text-xs text-red-300">
          <AlertCircle size={14} />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={loadSubscription} className="underline">
            Retry
          </button>
        </div>
      )}

      {checkoutMessage && (
        <div className="flex items-center gap-2.5 border-b border-neutral-800 bg-emerald-950/30 px-6 py-3 text-xs text-emerald-300">
          <ShieldCheck size={14} />
          {checkoutMessage}
        </div>
      )}

      {cancelMessage && (
        <div className="flex items-center gap-2.5 border-b border-neutral-800 bg-emerald-950/30 px-6 py-3 text-xs text-emerald-300">
          <ShieldCheck size={14} />
          {cancelMessage}
        </div>
      )}

      {loading ? (
        <div className="grid gap-px border-b border-neutral-800 bg-neutral-800 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-72 animate-pulse bg-[#0a0a0a]" />
          ))}
        </div>
      ) : subscription ? (
        <>
          {/* Current subscription */}
          <section className="border-b border-neutral-800">
            <div className="flex flex-col justify-between gap-4 border-b border-neutral-800/80 px-6 py-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-semibold text-white">
                    {subscription.planName} Plan
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded border border-neutral-800 bg-neutral-900 px-2 py-0.5 text-[11px] capitalize text-neutral-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {subscription.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-500">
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
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="inline-flex h-8 w-fit items-center gap-1.5 rounded border border-red-900 bg-red-950/30 px-3 text-xs font-medium text-red-300 transition hover:bg-red-950/60"
                >
                  <Ban size={12} />
                  Cancel subscription
                </button>
              )}
            </div>

            <div className="grid divide-y divide-neutral-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-6 py-3.5">
                <p className="text-[11px] text-neutral-500">Billing provider</p>
                <p className="mt-1 text-xs font-medium capitalize text-neutral-200">
                  {subscription.provider}
                </p>
              </div>
              <div className="px-6 py-3.5">
                <p className="text-[11px] text-neutral-500">Period started</p>
                <p className="mt-1 text-xs font-medium text-neutral-200">
                  {formatDate(subscription.currentPeriodStart)}
                </p>
              </div>
              <div className="px-6 py-3.5">
                <p className="text-[11px] text-neutral-500">Period ends</p>
                <p className="mt-1 text-xs font-medium text-neutral-200">
                  {formatDate(subscription.currentPeriodEnd)}
                </p>
              </div>
            </div>

            {subscription.cancelAtPeriodEnd && (
              <div className="border-t border-neutral-800 bg-neutral-900/60 px-6 py-3 text-xs text-neutral-300">
                Your subscription is scheduled to cancel at the end of the current billing period. Your paid features remain available until then.
              </div>
            )}
          </section>

          {/* Plans hairline grid */}
          <div className="grid gap-px border-b border-neutral-800 bg-neutral-800 lg:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = currentPlan === plan.id;

              return (
                <div
                  key={plan.id}
                  className="flex flex-col bg-[#0a0a0a] p-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">{plan.name}</h3>
                    {plan.popular && (
                      <span className="rounded border border-neutral-700 bg-neutral-900 px-2 py-0.5 text-[10px] font-medium text-neutral-200">
                        Recommended
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-neutral-500">{plan.description}</p>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-2xl font-semibold tracking-tight tabular-nums text-white">
                      ₹{plan.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-neutral-500">/ month</span>
                  </div>

                  <ul className="my-5 flex-1 space-y-2 border-t border-neutral-800/80 pt-4 text-xs text-neutral-300">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <Check size={13} className="shrink-0 text-neutral-400" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => startCheckout(plan)}
                    disabled={
                      isCurrent ||
                      plan.id === "free" ||
                      currentPlan !== "free" ||
                      checkoutPlan !== null ||
                      Boolean(subscription.pendingPlan)
                    }
                    className={`flex h-8 w-full items-center justify-center gap-1.5 rounded text-xs font-medium transition ${
                      isCurrent
                        ? "border border-neutral-800 bg-neutral-900 text-neutral-400"
                        : currentPlan === "free" && checkoutPlan === null
                          ? plan.popular
                            ? "ws-primary"
                            : "ws-secondary"
                          : "cursor-not-allowed border border-neutral-800 bg-neutral-900/50 text-neutral-600"
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <Check size={12} /> Current plan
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
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 border-b border-neutral-800 px-6 py-3 text-xs text-neutral-500">
            <ShieldCheck size={14} className="shrink-0 text-neutral-400" />
            <span>Payments are processed securely through Razorpay hosted checkout.</span>
          </div>

          {/* Payment History */}
          <section className="border-b border-neutral-800">
            <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-3">
              <h2 className="text-xs font-medium text-neutral-300">Payment history</h2>

              <button
                type="button"
                onClick={loadPaymentHistory}
                disabled={paymentsLoading}
                className="ws-secondary flex h-7 items-center gap-1.5 rounded px-2.5 text-xs font-medium"
              >
                <RefreshCw size={11} className={paymentsLoading ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>

            {paymentsLoading ? (
              <div className="py-8 text-center text-xs text-neutral-500">
                Loading payment history...
              </div>
            ) : paymentsError ? (
              <div className="py-6 text-center">
                <p className="mb-2 text-xs text-red-400">{paymentsError}</p>
                <button
                  type="button"
                  onClick={loadPaymentHistory}
                  className="text-xs font-medium text-neutral-300 underline hover:text-white"
                >
                  Try again
                </button>
              </div>
            ) : payments.length === 0 ? (
              <div className="py-8 text-center text-xs text-neutral-500">
                No payments recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-800 text-neutral-500">
                      <th className="px-6 py-2.5 font-medium">Plan</th>
                      <th className="px-4 py-2.5 font-medium">Date</th>
                      <th className="px-4 py-2.5 font-medium">Payment ID</th>
                      <th className="px-4 py-2.5 font-medium">Amount</th>
                      <th className="px-6 py-2.5 text-right font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-neutral-800/70">
                    {payments.map((payment) => (
                      <tr key={payment._id} className="transition hover:bg-neutral-900/50">
                        <td className="px-6 py-3 font-medium capitalize text-white">
                          {payment.plan}
                        </td>
                        <td className="px-4 py-3 text-neutral-400">
                          {formatDate(payment.createdAt)}
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3 font-mono text-neutral-400">
                          {payment.providerPaymentId}
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-white">
                          {new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: payment.currency || "INR",
                            maximumFractionDigits: 2,
                          }).format(payment.amount / 100)}
                        </td>
                        <td className="px-6 py-3 text-right">
                          <span
                            className={`rounded border px-2 py-0.5 text-[11px] font-medium capitalize ${
                              payment.status === "success"
                                ? "border-emerald-900/80 bg-emerald-950/30 text-emerald-300"
                                : payment.status === "failed"
                                  ? "border-red-900 bg-red-950/40 text-red-300"
                                  : "border-neutral-800 bg-neutral-900 text-neutral-300"
                            }`}
                          >
                            {payment.status}
                          </span>
                        </td>
                      </tr>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            onClick={() => !cancelling && setShowCancelModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-md border border-neutral-800 bg-[#0e0e0e] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <h2 className="text-sm font-semibold text-white">Cancel subscription</h2>
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  aria-label="Close modal"
                  className="rounded p-1 text-neutral-500 transition hover:bg-neutral-800 hover:text-white"
                >
                  <X size={15} />
                </button>
              </div>

              <p className="mt-4 text-xs leading-5 text-neutral-400">
                Your {subscription?.planName} plan will remain active until{" "}
                <span className="font-medium text-white">
                  {formatDate(subscription?.currentPeriodEnd)}
                </span>
                . You won&apos;t be charged for the next billing cycle after cancellation takes effect.
              </p>

              <div className="mt-3 rounded border border-neutral-800 bg-[#0a0a0a] p-3 text-xs leading-5 text-neutral-400">
                Your websites, audit history, and reports will not be deleted. After the billing period ends, Free plan limits will apply.
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  className="ws-secondary h-8 rounded px-3 text-xs font-medium"
                >
                  Keep plan
                </button>

                <button
                  type="button"
                  onClick={handleCancelSubscription}
                  disabled={cancelling}
                  className="inline-flex h-8 items-center gap-1.5 rounded bg-red-600 px-3 text-xs font-medium text-white transition hover:bg-red-500 disabled:opacity-60"
                >
                  {cancelling ? (
                    <>
                      <RefreshCw size={12} className="animate-spin" /> Cancelling...
                    </>
                  ) : (
                    "Confirm cancellation"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
