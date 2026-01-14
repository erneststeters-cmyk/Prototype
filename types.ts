
export enum SurveyStep {
  RATING = 'RATING',
  FEEDBACK = 'FEEDBACK',
  POSITIVE_ACTION = 'POSITIVE_ACTION',
  NEGATIVE_ACTION = 'NEGATIVE_ACTION',
  SUCCESS = 'SUCCESS'
}

export interface ReviewData {
  rating: number;
  text: string;
  isPositive: boolean;
  sentimentScore?: number;
}

export interface BusinessConfig {
  name: string;
  logoUrl?: string;
  googleMapsUrl: string;
  yelpUrl?: string;
}
