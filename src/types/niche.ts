export interface Competitor {
  name: string;
  creatorName: string;
  pricePoint: string;
  mainPromise: string;
  targetAudience: string;
  uniqueSellingProposition: string;
  salesPageUrl: string;
  marketingChannels: string;
  courseFormat: string;
  successEvidence: string;
}

export interface KeywordCategory {
  problemAware: string[];
  solutionAware: string[];
  productAware: string[];
}

export interface PainPoint {
  question: string;
  source: string;
  engagement: string;
}

export interface EmotionalTrigger {
  fears: string[];
  desires: string[];
  transformations: string[];
}

export interface MarketGap {
  unaddressedNeeds: string[];
  underservedPricePoints: string[];
  missingDeliveryFormats: string[];
}

export interface PositioningStrategy {
  commonApproaches: string[];
  authorityMethods: string[];
  transformationPromises: string[];
}

export interface Creator {
  name: string;
  handle: string;
  platform: string;
}

export interface ResearchResult {
  executiveSummary: string;
  competitors: Competitor[];
  primaryKeywords: string[];
  longTailKeywords: string[];
  keywordCategories: KeywordCategory;
  topQuestions: PainPoint[];
  topPainPoints: string[];
  emotionalTriggers: EmotionalTrigger;
  marketGaps: MarketGap;
  positioningStrategies: PositioningStrategy;
  differentiationOpportunities: string[];
  strategicRecommendations: string[];
  bestSalesPages: string[];
  topCreators: Creator[];
  mostPromisingGap: string;
  recommendedPositioning: string;
}
