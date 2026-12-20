
export const PLANS = {
  free: {
    name: 'Free',
    websiteLimit: 1,
    scheduleMinutes: 1440,
    aiSuggestions: false,
    priority: 1,
  },

  pro: {
    name: 'Pro',
    websiteLimit: 10,
    scheduleMinutes: 60,
    aiSuggestions: true,
    priority: 1,
  },

  business: {
    name: 'Business',
    websiteLimit: Infinity,
    scheduleMinutes: 15,
    aiSuggestions: true,
    priority: 2,
  },
};

export const getPlanConfig = (plan) => {
  return PLANS[plan] || PLANS.free;
};
