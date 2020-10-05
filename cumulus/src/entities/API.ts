import { Moment } from 'moment';

/* eslint-disable camelcase */
export interface DefaultSet {
  word: string;
  alt: string;
  definition: string;
}
export interface RomanjiSet extends DefaultSet {
  rom: string;
}
export interface CardStructure {
  category: string;
  classification: string;
  origin: string;
  en: DefaultSet;
  ja: RomanjiSet;
  ko: RomanjiSet;
  zh_t: RomanjiSet;
  zh_s: RomanjiSet;
  es: RomanjiSet;
  id: number;
  image: string;
  popularity: string;
  premium: boolean;
  favorites: number;
}

export interface WordPair {
  word: string;
  rom?: string;
  definition: string;
}

export interface WordAction {
  wordId: number;
  favorited: boolean;
  mastery: number;
}

export interface WordAccuracyScore {
  id: number;
  avgAccuracy: number;
}
export interface WordPlaylist {
  id: number;
  name: string;
  wordSet: Array<CardStructure>;
  totalFCAttempts: number;
  totalMCAttempts: number;
  totalWFAttempts: number;
  avgFCAccuracy: number;
  avgMCAccuracy: number;
  bestWFCompletionTime: number;
  wordAccuracyScore: Array<WordAccuracyScore>;
  public: boolean;
  tags: Array<string>;
}

export interface UserActions {
  wordId: string;
  favorited: boolean;
  note: string;
  mastery: number;
  accuracy: number;
  precision: number;
}

export interface AudioPlays {
  plays: number;
  timstamp: Moment;
}
export interface UserData {
  id: number;
  age: number;
  country: number;
  email: string;
  gender: string;
  premium: boolean;
  stripeId?: string;
  learning: Array<string>;
  native: string;
  nativeUpdated: boolean;
  studiesVerified: boolean;
  name: string;
  username: string;
  s3ProfileImage: boolean;
  profileImage: string;
  suspended: boolean;
  userActions: Array<UserActions>;
  fbUserId: string;
  fbAccessToken: string;
  wordFlipGamesRemaining: number;
  audioPlays: AudioPlays;
  tourComplete: boolean;
}

export interface UpdatableUserAttributes {
  id: number;
  increaseAudioPlays?: boolean;
  age?: number;
  country?: number;
  email?: string;
  gender?: string;
  premium?: boolean;
  stripeId?: string;
  learning?: Array<string>;
  native?: string;
  nativeUpdated?: boolean;
  studiesVerified?: boolean;
  name?: string;
  username?: string;
  profileImage?: string;
  suspended?: boolean;
  userActions?: Array<UserActions>;
  fbUserId?: string;
  wordFlipGamesRemaining?: number;
  tourComplete?: boolean;
}

export interface StripeInvoiceSettings {
  custom_fields: any | null;
  default_payment_method: any | null;
  footer: any | null;
}

export interface StripeAddress {
  city: string;
  country: string;
  line1: string;
  line2: string;
  postal_code: string;
  state: string;
}

export interface StripeCustomer {
  id: string;
  object: string;
  address?: StripeAddress | null;
  balance: number;
  created: number;
  currency: string;
  default_source: any | null;
  deliquent: boolean;
  description: any | null;
  discount: any | null;
  email: any | null;
  invoice_prefix: string;
  invoice_settings: StripeInvoiceSettings;
  livemode: false;
  metadata: Object;
  name: string | null;
  next_invoice_sequence: number;
  phone: string | null;
  preferred_locales: Array<any>;
  shipping: any | null;
  sources: Object;
  subscriptions: Object;
  tax_exempt: string;
  tax_ids: Object;
}

export interface SubscriptionItem {
  has_more: boolean;
  total_count: number;
  url: string;
}

export interface StripeProduct {
  active: boolean;
  attributes: any | null;
  caption: string;
  created: number;
  deactivate_on: any | null;
  description: string;
  id: string;
  images: any | null;
  livemode: boolean;
  metadata: any | null;
  name: string;
  package_dimensions: any | null;
  shippable: boolean;
  statement_descriptor: string;
  type: string;
  unit_label: string;
  url: string;
  updated: number;
}

export interface StripePlan {
  active: boolean;
  aggregate_usage: string;
  amount: number;
  amount_decimal: string;
  billing_scheme: string;
  created: number;
  currency: string;
  deleted: boolean;
  id: string;
  interval: string;
  interval_count: number;
  livemode: boolean;
  metadata: Object;
  nickname: string;
  product: StripeProduct;
  tiers: any | null;
  tiers_mode: string;
  transform_usage: any | null;
  trial_period_days: number;
  usage_type: string;
}
export interface StripeSubscription {
  application_fee_percent: number;
  billing_cycle_anchor: number;
  billing_thresholds: any | null;
  cancel_at: number;
  cancel_at_period_end: boolean;
  canceled_at: number;
  collection_method: string;
  created: number;
  current_period_end: number;
  current_period_start: number;
  customer: StripeCustomer;
  days_until_due: number;
  default_payment_method: any | null;
  default_source: any | null;
  default_tax_rates: Array<any>;
  discount: any | null;
  ended_at: number;
  id: string;
  items: Object;
  latest_invoice: Object;
  livemode: false;
  metadata: Object;
  next_pending_invoice_item_invoice: number;
  object: string;
  on_behalf_of: any | null;
  pending_invoice_item_interval: Object;
  pending_setup_intent: any | null;
  plan: StripePlan;
  quantity: number;
  schedule: any | null;
  start_date: number;
  status: string;
  transfer_data: any | null;
  trial_end: number;
  trial_start: number;
  tax_percent: number;
}

export interface StripeCustomerSubscriptions {
  has_more: boolean;
  total_count: number;
  url: string;
  data: Array<StripeSubscription>;
}

export interface StripeCustomerSubscriptionsResponse {
  address: StripeAddress;
  balance: number;
  created: number;
  currency: string;
  default_source: any | null;
  deleted: boolean;
  delinquent: boolean;
  description: string;
  discount: any | null;
  email: string;
  id: string;
  invoice_prefix: string;
  invoice_settings: Object;
  livemode: boolean;
  metadata: Object;
  name: string;
  phone: string;
  preferred_locales: Array<any>;
  shipping: any | null;
  sources: Object;
  subscriptions: StripeCustomerSubscriptions;
  tax_exempt: string;
  tax_ids: Object;
}

export interface StripeCard {
  brand: string;
  checks: {
    address_line1_check: string;
    address_postal_code_check: string;
    cvc_check: string;
  };
  country: string;
  exp_month: number;
  exp_year: number;
  fingerprint: string;
  funding: string;
  last4: string;
  three_d_secure_usage: {
    supported: true;
  };
  wallet: any | null;
  description: string;
  iin: string;
  issuer: string;
}
export interface StripePaymentMethod {
  au_becs_debit: any | null;
  billing_details: {
    address: StripeAddress;
    email: string;
    name: string;
    phone: string;
  };
  card: StripeCard;
  card_present: any | null;
  created: number;
  customer: StripeCustomer;
  fpx: any | null;
  id: string;
  ideal: any | null;
  livemode: boolean;
  metadata: Object;
  object: string;
  sepa_debit: any | null;
  type: string;
}

export interface Language {
  name: string; // The user friendly name
  shortName: string; // The shorter version of the user friendly name used for places where we don't have space to use the full name
  code: string; // The 2 characters language code
  nativeName: string;
}

export interface RouteParams {
  id?: string;
}

export interface FacebookLoginData {
  status: string;
  accessToken: string;
  data_access_expiration_time: number;
  email: string;
  expiresIn: number;
  graphDomain: string;
  id: string;
  name: string;
  picture: {
    data: {
      height: number;
      is_silhouette: boolean;
      url: string;
      width: string;
    }
  };
  signedRequest: string;
  userID: string;
}

export interface FacebookStatusResponse {
  status: string,
    authResponse: {
        accessToken: string;
        expiresIn: string;
        signedRequest: string;
        userID: string;
    }
}
