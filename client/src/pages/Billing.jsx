import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Check,
  Sparkles,
  Zap,
  Crown,
  ShieldCheck,
  Globe,
  RefreshCw,
  AlertCircle,
  X,
  CalendarClock,
  Ban,
} from "lucide-react";

import api from "../api/axios";

const plans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    description: "Explore your SEO potential.",
    icon: Globe,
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
    icon: Zap,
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
    icon: Crown,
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
          color: "#8b5cf6",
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
      <div className="mb-9">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles size={15} className="text-violet-300" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
            Plans & billing
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Invest in your growth.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          Choose the right plan for your websites. Scale your SEO monitoring and
          unlock more powerful insights.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={loadSubscription} className="ml-auto underline">
            Retry
          </button>
        </div>
      )}

      {checkoutMessage && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4 text-sm text-emerald-300">
          <ShieldCheck size={18} />
          {checkoutMessage}
        </div>
      )}

      {cancelMessage && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4 text-sm text-emerald-300">
          <ShieldCheck size={18} />
          {cancelMessage}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[430px] animate-pulse rounded-2xl border border-white/[0.06] bg-[#101422]"
            />
          ))}
        </div>
      ) : subscription ? (
        <>
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-9 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.10] to-indigo-500/[0.04] p-6"
          >
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-300">
                  <ShieldCheck size={15} />
                  CURRENT SUBSCRIPTION
                </div>

                <h2 className="text-2xl font-bold text-white">
                  {subscription.planName} Plan
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {subscription.unlimitedWebsites
                    ? "Unlimited websites"
                    : `${subscription.websiteLimit} website${subscription.websiteLimit === 1 ? "" : "s"}`}
                  {" · "}
                  {subscription.aiSuggestions
                    ? "AI suggestions enabled"
                    : "AI suggestions unavailable"}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-black/20 px-5 py-3">
                <p className="text-xs text-slate-500">Subscription status</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold capitalize text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  {subscription.status}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 border-t border-white/[0.07] pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Billing provider</p>
                <p className="mt-1 text-sm font-medium capitalize text-slate-200">
                  {subscription.provider}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Period started</p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  {formatDate(subscription.currentPeriodStart)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Period ends</p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  {formatDate(subscription.currentPeriodEnd)}
                </p>
              </div>
            </div>

            {subscription.cancelAtPeriodEnd && (
              <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] p-3 text-sm text-amber-300">
                Your subscription is scheduled to cancel at the end of the
                current billing period. Your paid features remain available
                until then.
              </div>
            )}

            {canCancel && (
              <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Manage your subscription
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Cancel anytime. Your paid access continues until the current
                    billing period ends.
                  </p>
                </div>

                <button
                  onClick={() => setShowCancelModal(true)}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/[0.07] px-4 text-sm font-semibold text-red-300 transition hover:border-red-500/50 hover:bg-red-500/[0.12]"
                >
                  <Ban size={16} />
                  Cancel subscription
                </button>
              </div>
            )}
          </motion.section>

          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold text-white">Choose your plan</h2>
              <p className="mt-1 text-sm text-slate-500">
                Transparent pricing. No hidden charges.
              </p>
            </div>

            <p className="text-xs text-slate-500">
              All prices in INR · Billed monthly
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {plans.map((plan, index) => {
              const Icon = plan.icon;
              const isCurrent = currentPlan === plan.id;

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -6 }}
                  className={`relative flex flex-col overflow-hidden rounded-2xl border p-6 ${
                    plan.popular
                      ? "border-violet-500/40 bg-gradient-to-b from-violet-500/[0.10] to-[#101422] shadow-xl shadow-violet-950/20"
                      : "border-white/[0.07] bg-[#101422]"
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute right-4 top-4 rounded-full bg-violet-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">
                      Most popular
                    </div>
                  )}

                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-violet-300">
                    <Icon size={21} />
                  </div>

                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>

                  <p className="mt-2 min-h-10 text-sm text-slate-400">
                    {plan.description}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight text-white">
                      ₹{plan.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm text-slate-500">/ month</span>
                  </div>

                  <div className="my-6 h-px bg-white/[0.07]" />

                  <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    What's included
                  </p>

                  <ul className="flex-1 space-y-4">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm text-slate-300"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
                          <Check size={12} />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => startCheckout(plan)}
                    disabled={
                      isCurrent ||
                      plan.id === "free" ||
                      currentPlan !== "free" ||
                      checkoutPlan !== null ||
                      Boolean(subscription.pendingPlan)
                    }
                    className={`mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all ${
                      isCurrent
                        ? "border border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-300"
                        : currentPlan === "free" && checkoutPlan === null
                          ? "bg-violet-600 text-white hover:bg-violet-500"
                          : "cursor-not-allowed border border-white/[0.07] bg-white/[0.04] text-slate-500"
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <Check size={16} />
                        Current plan
                      </>
                    ) : checkoutPlan === plan.id ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        Opening checkout...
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
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-[#101422] p-5 sm:flex-row sm:items-center">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                Secure payments with Razorpay
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Payment processing uses Razorpay hosted checkout. Your payment
                details are handled securely by the provider.
              </p>
            </div>
          </div>

          {/* Payment History */}
<motion.section
  initial={{ opacity: 0, y: 15 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4, delay: 0.2 }}
  className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
>
  <div className="mb-6 flex items-center justify-between gap-4">
    <div>
      <h2 className="text-xl font-semibold text-white">
        Payment history
      </h2>
      <p className="mt-1 text-sm text-gray-400">
        Your recent subscription payments.
      </p>
    </div>

    <button
      type="button"
      onClick={loadPaymentHistory}
      disabled={paymentsLoading}
      className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:bg-white/10 disabled:opacity-50"
    >
      <RefreshCw
        size={15}
        className={paymentsLoading ? 'animate-spin' : ''}
      />
      Refresh
    </button>
  </div>

  {paymentsLoading ? (
    <div className="py-8 text-center text-sm text-gray-400">
      Loading payment history...
    </div>
  ) : paymentsError ? (
    <div className="py-6 text-center">
      <p className="mb-3 text-sm text-red-400">{paymentsError}</p>
      <button
        type="button"
        onClick={loadPaymentHistory}
        className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
      >
        Try again
      </button>
    </div>
  ) : payments.length === 0 ? (
    <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
      <p className="text-sm text-gray-400">
        No payments yet.
      </p>
    </div>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
            <th className="px-3 py-3 font-medium">Plan</th>
            <th className="px-3 py-3 font-medium">Date</th>
            <th className="px-3 py-3 font-medium">Payment ID</th>
            <th className="px-3 py-3 font-medium">Amount</th>
            <th className="px-3 py-3 font-medium">Status</th>
          </tr>
        </thead>

        <tbody>
          {payments.map((payment) => (
            <tr
              key={payment._id}
              className="border-b border-white/5 last:border-0"
            >
              <td className="px-3 py-4 text-sm font-medium capitalize text-white">
                {payment.plan}
              </td>

              <td className="px-3 py-4 text-sm text-gray-400">
                {formatDate(payment.createdAt)}
              </td>

              <td className="max-w-[180px] truncate px-3 py-4 font-mono text-xs text-gray-400">
                {payment.providerPaymentId}
              </td>

              <td className="px-3 py-4 text-sm font-medium text-white">
                {new Intl.NumberFormat('en-IN', {
                  style: 'currency',
                  currency: payment.currency || 'INR',
                  maximumFractionDigits: 2,
                }).format(payment.amount / 100)}
              </td>

              <td className="px-3 py-4">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    payment.status === 'success'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : payment.status === 'failed'
                        ? 'bg-red-500/10 text-red-400'
                        : 'bg-yellow-500/10 text-yellow-400'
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
</motion.section>
        </>
      ) : null}

      <AnimatePresence>
        {showCancelModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => !cancelling && setShowCancelModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#101422] p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-300">
                  <CalendarClock size={23} />
                </div>

                <button
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>

              <h2 className="text-xl font-bold text-white">
                Cancel your subscription?
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Your {subscription?.planName} plan will remain active until{" "}
                <span className="font-semibold text-white">
                  {formatDate(subscription?.currentPeriodEnd)}
                </span>
                . You won't be charged for the next billing cycle after
                cancellation takes effect.
              </p>

              <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] p-3 text-xs leading-5 text-amber-300">
                Your websites, audit history, and reports will not be deleted.
                After the billing period ends, Free plan limits will apply.
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  className="h-11 rounded-xl border border-white/10 text-sm font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Keep plan
                </button>

                <button
                  onClick={handleCancelSubscription}
                  disabled={cancelling}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {cancelling ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      Cancelling...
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
