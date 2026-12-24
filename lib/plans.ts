export type Lang = "ar" | "en";
export type PlanId = "basic" | "professional" | "enterprise";

export type Plan = {
    name: string;
    egp: number;
    usd: number;
    /** Renewal prices are per year, on every plan. */
    renewalEgp: number;
    renewalUsd: number;
    /** Years covered before the renewal price applies. */
    years: number;
    featured?: boolean;
    features: Record<Lang, string[]>;
};

/** Plans and prices, shared by the home page and the signup form. */
export const PLANS: Record<PlanId, Plan> = {
    basic: {
        name: "Basic",
        egp: 800,
        usd: 20,
        renewalEgp: 400,
        renewalUsd: 10,
        years: 1,
        features: {
            ar: ["سوشيال ميديا وأرقام وعناوين", "ألوان وعنوان ووصف خاص", "لوجو وأيقونة خاصة", "لغتين"],
            en: ["Social media, phones & locations", "Custom color, title & description", "Custom logo & favicon", "Two languages"],
        },
    },
    professional: {
        name: "Professional",
        egp: 1000,
        usd: 25,
        renewalEgp: 500,
        renewalUsd: 12,
        years: 1,
        featured: true,
        features: {
            ar: ["كل مميزات Basic", "١٠ صور مخصصة", "قسم مخصص عند الحاجة"],
            en: ["Everything in Basic", "10 custom images", "Custom section if needed"],
        },
    },
    enterprise: {
        name: "Enterprise",
        egp: 1800,
        usd: 40,
        renewalEgp: 800,
        renewalUsd: 20,
        years: 2,
        features: {
            ar: ["كل مميزات Professional", "٢٠ صورة مخصصة", "تصميم مخصص عند الحاجة"],
            en: ["Everything in Professional", "20 custom images", "Custom style if needed"],
        },
    },
};

export const PLAN_IDS = Object.keys(PLANS) as PlanId[];

export const isPlanId = (value: unknown): value is PlanId => PLAN_IDS.includes(value as PlanId);
