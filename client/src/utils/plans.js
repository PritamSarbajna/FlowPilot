export const BILLING_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    description: 'Explore your SEO potential.',
    features: [
      '1 website',
      'Daily SEO audits',
      'Basic SEO reports',
      'Standard processing priority',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 499,
    description: 'For growing websites and teams.',
    popular: true,
    features: [
      'Up to 10 websites',
      'Hourly SEO audits',
      'AI-powered suggestions',
      'Advanced SEO insights',
      'Priority processing',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 1499,
    description: 'Maximum power for serious growth.',
    features: [
      'Unlimited websites',
      'Audits every 15 minutes',
      'AI-powered suggestions',
      'Advanced SEO insights',
      'Higher processing priority',
    ],
  },
];

export const PAID_PLANS = BILLING_PLANS.filter((plan) => plan.id !== 'free');
