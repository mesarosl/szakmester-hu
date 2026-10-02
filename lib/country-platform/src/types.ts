import type { ReactNode } from "react";

export interface CountryDirection {
  title: string;
  eyebrow: string;
  description: string;
  action: string;
  href: string;
  image: string;
}

export interface CountryContentCard {
  title: string;
  description: string;
  href: string;
  action: string;
  image?: string;
}

export interface CountryFeedStatus {
  state: "loading" | "error" | "ready";
  total: number;
  retry: () => void;
}

export interface CountryHomeFeedCopy {
  loading: string;
  unavailable: string;
  retry: string;
  profilesCount: string;
  jobsCount: string;
}

export interface CountryHomeCopy {
  eyebrow: string;
  heading: string;
  pauseTitle: string;
  pauseDescription: string;
  infoMessages: [string, string, string];
  searchHeading: string;
  introEyebrow: string;
  introTitle: string;
  introDescription: string;
  workflowTitle: string;
  workflowSteps: Array<{ title: string; description: string; image?: string }>;
  jobsTitle: string;
  jobsDescription: string;
  jobsEmpty: string;
  newsTitle: string;
  newsEmpty: string;
  audienceTitle: string;
  profilesTitle: string;
  profilesEmpty: string;
  categoriesTitle: string;
  categoriesDescription: string;
  infoTitle: string;
}

export interface CountryHomeProps {
  brand: string;
  countryName: string;
  copy: CountryHomeCopy;
  directions: CountryDirection[];
  introImage: string;
  profileImage: string;
  jobsHref: string;
  jobsAction: string;
  audienceCards: CountryContentCard[];
  categoryCards: CountryContentCard[];
  infoCards: CountryContentCard[];
  statistics: Array<{ label: string; value: number | string }>;
  regionSlot: ReactNode;
  guideLinks?: Array<{ label: string; href: string }>;
  /** Existing country-specific gallery, pricing, insurance and other content. */
  extraSections?: ReactNode;
  reassuranceCards?: Array<{ title: string; description: string }>;
  topBanner?: ReactNode;
  middleBanner?: ReactNode;
  showInfoStrip?: boolean;
  workflowLabels?: { previous: string; next: string; illustration: string };
  /** Honest empty-state content for the existing paused promotions placement. */
  promotionContent?: {
    eyebrow: string;
    title: string;
    description: string;
    status: string;
    image: string;
    imageAlt: string;
    href: string;
    action: string;
  };
  /** Optional summaries from existing, approved country feeds; no transport lives in this package. */
  publicFeeds?: {
    profiles: CountryFeedStatus;
    jobs: CountryFeedStatus;
    copy: CountryHomeFeedCopy;
  };
}