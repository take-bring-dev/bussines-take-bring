/**
 * Product feature switches.
 * Keep payment/escrow code in the repo; hide UI until Stripe is live.
 */
export const features = {
  /**
   * When false:
   * - Hide Billing / Escrow / payment CTAs from navigation
   * - Disable Request Payment button
   * - Soften escrow marketing copy
   * Settlement is offline (admin AR/AP) after award.
   */
  paymentsEnabled: false,
} as const;
