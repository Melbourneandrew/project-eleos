export interface Bindings {
  readonly ENVIRONMENT: 'staging' | 'production';
  readonly STAGING_KEY?: string;
  readonly SOCIAL_KEY: string;
  readonly SOCIAL: Fetcher;
  readonly ASSETS: Fetcher;
  readonly DAILY_LIMIT: string;
  readonly RATE: RateLimit;
  readonly BUDGET: D1Database;
  readonly AI: Ai;
}
