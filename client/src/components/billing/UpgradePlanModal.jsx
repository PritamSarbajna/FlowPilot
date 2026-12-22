import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Crown,
  LoaderCircle,
  ShieldCheck,
  X,
} from 'lucide-react';

import api from '../../api/axios';
import { PAID_PLANS } from '../../utils/plans';
import { startRazorpaySubscriptionCheckout } from '../../utils/razorpayCheckout';
import { SPRING_SNAPPY } from '../../utils/motion';

function UpgradeModalContent({
  onClose,
  currentPlan,
  pendingPlan,
  initialPlanId,
  onVerified,
  onActivated,
  onDismissed,
  onFailed,
}) {
  const defaultPlan = PAID_PLANS.some((item) => item.id === initialPlanId)
    ? initialPlanId
    : 'pro';

  const [selectedPlanId, setSelectedPlanId] = useState(defaultPlan);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingPending, setCancellingPending] = useState(false);
  const [localError, setLocalError] = useState('');
  const [releasedPending, setReleasedPending] = useState(false);

  const effectivePending = releasedPending ? null : pendingPlan;
  const selectedPlan =
    PAID_PLANS.find((item) => item.id === selectedPlanId) || PAID_PLANS[0];

  const handleReleasePending = async () => {
    try {
      setCancellingPending(true);
      setLocalError('');
      await api.post('/subscriptions/cancel-pending');
      setReleasedPending(true);
      onDismissed?.();
    } catch (err) {
      setLocalError(
        err.response?.data?.message || 'Unable to release pending checkout.'
      );
    } finally {
      setCancellingPending(false);
    }
  };

  const handleCheckout = async () => {
    try {
      setSubmitting(true);
      setLocalError('');

      await startRazorpaySubscriptionCheckout({
        plan: selectedPlan,
        onBeforeOpen: () => {
          setSubmitting(false);
          onClose();
        },
        onVerified,
        onActivated,
        onDismissed,
        onFailed,
      });
    } catch (err) {
      setSubmitting(false);
      setLocalError(
        err.response?.data?.message ||
          err.message ||
          'Unable to start checkout. Please try again.'
      );
    }
  };

  const checkoutDisabled =
    submitting ||
    cancellingPending ||
    currentPlan !== 'free' ||
    Boolean(effectivePending);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4">
      <motion.button
        type="button"
        aria-label="Close upgrade modal"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => !submitting && onClose()}
        className="absolute inset-0 cursor-default bg-black/80 backdrop-blur-xs"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 10 }}
        transition={SPRING_SNAPPY}
        className="trace-line relative my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.1] bg-[#090c14] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="rim flex h-8 w-8 items-center justify-center rounded-lg text-[#7fabff]">
              <Crown size={15} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">
                Upgrade your FlowPilot plan
              </h2>
              <p className="text-[11px] text-[#8b93a3]">
                Instant in-app checkout via Razorpay without leaving this page
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            disabled={submitting}
            onClick={onClose}
            aria-label="Close upgrade modal"
            className="rounded-lg p-1 text-[#8b93a3] transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
          >
            <X size={16} />
          </motion.button>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {PAID_PLANS.map((plan) => {
              const selected = plan.id === selectedPlan.id;

              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`relative rounded-xl border p-4 text-left transition ${
                    selected
                      ? 'border-[#4d8dff]/65 bg-[#2f7bff]/[0.1]'
                      : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {plan.name}
                    </span>
                    {plan.popular && (
                      <span className="rounded border border-[#4d8dff]/30 bg-[#2f7bff]/15 px-2 py-0.5 text-[10px] font-medium text-[#7fabff]">
                        Popular
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-[11px] text-[#8b93a3]">
                    {plan.description}
                  </p>

                  <p className="mt-3 text-xl font-semibold tabular-nums text-white">
                    ₹{plan.price.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-[#8b93a3]">
                      {' '}
                      / month
                    </span>
                  </p>

                  <ul className="mt-3 space-y-1.5 border-t border-white/[0.07] pt-3 text-[11px] text-slate-300">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <Check size={12} className="shrink-0 text-[#4d8dff]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          {effectivePending && (
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#ffc06a]/30 bg-[#ffc06a]/[0.07] px-3.5 py-3 text-xs text-[#ffc06a] sm:flex-row sm:items-center">
              <span>
                A pending checkout for <strong className="uppercase">{effectivePending}</strong> is already open.
              </span>
              <button
                type="button"
                disabled={cancellingPending}
                onClick={handleReleasePending}
                className="ws-secondary inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium"
              >
                {cancellingPending && (
                  <LoaderCircle size={11} className="animate-spin" />
                )}
                Cancel pending checkout
              </button>
            </div>
          )}

          {currentPlan !== 'free' && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-300">
              You are already on the <strong className="capitalize">{currentPlan}</strong> plan.
            </div>
          )}

          <AnimatePresence>
            {localError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 overflow-hidden rounded-xl border border-rose-500/25 bg-rose-500/[0.08] px-3.5 py-2.5 text-xs text-rose-300"
              >
                <AlertCircle size={14} className="shrink-0" />
                <span>{localError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col justify-between gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#8b93a3]">
              <ShieldCheck size={14} className="text-[#4d8dff]" />
              Opens Razorpay checkout overlay right here
            </span>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="ws-secondary h-9 rounded-lg px-3.5 text-xs font-medium"
              >
                Cancel
              </button>

              <motion.button
                type="button"
                whileHover={checkoutDisabled ? undefined : { scale: 1.02 }}
                whileTap={checkoutDisabled ? undefined : { scale: 0.97 }}
                transition={SPRING_SNAPPY}
                disabled={checkoutDisabled}
                onClick={handleCheckout}
                className="ws-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-medium"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={13} className="animate-spin" />
                    Preparing Razorpay...
                  </>
                ) : (
                  <>
                    <Crown size={13} />
                    Pay ₹{selectedPlan.price.toLocaleString('en-IN')} with Razorpay
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function UpgradePlanModal({ open, ...props }) {
  return (
    <AnimatePresence>
      {open && <UpgradeModalContent {...props} />}
    </AnimatePresence>
  );
}
