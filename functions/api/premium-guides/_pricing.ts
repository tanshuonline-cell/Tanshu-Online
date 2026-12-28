// Single source of truth for Premium Guides package pricing.
// Amounts are INR paise. Video-related checkout remains disabled until real lessons are published.
export const PREMIUM_GUIDE_PRICING = {
  // Legacy package key retained for existing frontend/order compatibility; new ₹49 purchases unlock Written only.
  written_audio: { amountPaise: 4900, entitlements: ['written'] as const },
  video: { amountPaise: 24900, entitlements: ['video'] as const, requiresPublishedVideo: true },
  bundle: { amountPaise: 19900, entitlements: ['written', 'audio', 'video'] as const, requiresPublishedVideo: true },
  written_to_video: { amountPaise: 15000, entitlements: ['video'] as const, requiresPublishedVideo: true, requiresExisting: ['written'] as const },
  video_to_written: { amountPaise: 4900, entitlements: ['written', 'audio'] as const, requiresPublishedVideo: true, requiresExisting: ['video'] as const },
} as const;

export type PremiumGuidePackageType = keyof typeof PREMIUM_GUIDE_PRICING;
export type PremiumGuideEntitlement = 'written' | 'audio' | 'video';

export function premiumGuidePackageAmount(packageType: PremiumGuidePackageType): number {
  return PREMIUM_GUIDE_PRICING[packageType].amountPaise;
}
