import api from '../api/axios';

export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const pollSubscriptionActivation = (expectedPlanId, onActivated) => {
  if (!onActivated) return;

  let attempts = 0;

  const timer = setInterval(async () => {
    attempts += 1;

    try {
      const res = await api.get('/subscriptions/me');
      const data = res.data?.data;

      if (data && data.plan === expectedPlanId && !data.pendingPlan) {
        clearInterval(timer);
        onActivated(data);
        return;
      }
    } catch {
      // Keep polling briefly in case webhook confirmation arrives shortly.
    }

    if (attempts >= 8) {
      clearInterval(timer);
    }
  }, 2000);
};

export async function startRazorpaySubscriptionCheckout({
  plan,
  onBeforeOpen,
  onVerified,
  onActivated,
  onDismissed,
  onFailed,
}) {
  const scriptLoaded = await loadRazorpayScript();

  if (!scriptLoaded) {
    throw new Error('Unable to load Razorpay Checkout. Please try again.');
  }

  const response = await api.post('/subscriptions', {
    plan: plan.id,
  });

  const data = response.data.data;
  let paymentSucceeded = false;

  const options = {
    key: data.keyId,
    subscription_id: data.subscriptionId,
    name: 'FlowPilot',
    description: `${plan.name} monthly subscription`,
    prefill: {
      name: data.name,
      email: data.email,
    },
    theme: {
      color: '#2f7bff',
    },

    handler: async (paymentResponse) => {
      paymentSucceeded = true;

      try {
        await api.post('/subscriptions/verify', {
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_subscription_id:
            paymentResponse.razorpay_subscription_id,
          razorpay_signature: paymentResponse.razorpay_signature,
        });

        onVerified?.(
          'Payment verified. Your subscription will activate after Razorpay confirms it.'
        );

        pollSubscriptionActivation(plan.id, onActivated);
      } catch (verificationError) {
        console.error('Payment verification error:', verificationError);
        onFailed?.(
          'Payment was submitted, but verification could not be completed. Please contact support before retrying.'
        );
      }
    },

    modal: {
      ondismiss: async () => {
        if (!paymentSucceeded) {
          try {
            await api.post('/subscriptions/cancel-pending');
          } catch (cancelError) {
            console.error(
              'Pending checkout cancellation error:',
              cancelError
            );
          }
          onDismissed?.();
        }
      },
    },
  };

  const razorpay = new window.Razorpay(options);

  razorpay.on('payment.failed', async (paymentError) => {
    console.error('Razorpay payment failed:', paymentError);

    try {
      await api.post('/subscriptions/cancel-pending');
    } catch (cancelError) {
      console.error('Pending checkout cancellation error:', cancelError);
    }

    onFailed?.(
      'Payment failed. You can try again after the pending checkout is cancelled.'
    );
  });

  onBeforeOpen?.();
  razorpay.open();
}
