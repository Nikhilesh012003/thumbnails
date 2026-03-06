import type { IPricing } from "../types";

export const pricingData: IPricing[] = [
  {
    name: "Basic",
    price: 29,
    period: "month",
    features: [
      "50 AI thumbnails per month",
      "Basic Templates",
      "Standared Resolution",
      "No Watermark",
      "Email support",
    ],
    mostPopular: false,
  },
  {
    name: "Pro",
    price: 79,
    period: "month",
    features: [
      "Unlimited AI thumbnails with priority processing",
      "Access to advanced thumbnail templates & styles",
      "High-resolution output optimized for YouTube, Instagram, etc.",
      "Course completion certificate",
      "Priority community support with faster response times",
      "Thumbnail analytics dashboard (CTR insights, performance tracking)",
      "Job assistance for creators (portfolio reviews, channel growth tips)",
    ],
    mostPopular: true,
  },
  {
    name: "Enterprise",
    price: 199,
    period: "month",
    features: [
      "Unlimited thumbnails with enterprise-grade rendering speedurses",
      "Access to all premium templates & custom branding options",
      "Dedicated support team with SLA guarantees",
      "Collaboration features (multi-user accounts, team projects)",
      "Premium thumbnail review service (expert feedback before publishing)",
    ],
    mostPopular: false,
  },
];
