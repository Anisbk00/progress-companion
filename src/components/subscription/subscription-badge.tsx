'use client';

import { Crown, Zap, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PlanId } from '@/lib/subscription/types';

// ═══════════════════════════════════════════════════════════════
// Subscription Badge
// ═══════════════════════════════════════════════════════════════
// Compact pill-shaped badge showing the current plan tier.
// Uses theme-safe CSS variable tokens so it adapts to all 5 themes.
// ═══════════════════════════════════════════════════════════════

interface SubscriptionBadgeProps {
  plan: PlanId;
  size?: 'sm' | 'md';
  className?: string;
}

const PLAN_CONFIG: Record<PlanId, {
  label: string;
  icon: typeof Crown;
  variant: string;
}> = {
  free: {
    label: 'Free',
    icon: Star,
    variant:
      'bg-muted text-muted-foreground border-border/60',
  },
  pro: {
    label: 'Pro',
    icon: Zap,
    variant:
      'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ' +
      'border-emerald-500/30 dark:border-emerald-500/20',
  },
  elite: {
    label: 'Elite',
    icon: Crown,
    variant:
      'bg-amber-500/15 text-amber-600 dark:text-amber-400 ' +
      'border-amber-500/30 dark:border-amber-500/20',
  },
};

const SIZE_MAP = {
  sm: 'px-2 py-0.5 text-[10px] font-semibold gap-1 [&>svg]:size-3',
  md: 'px-2.5 py-1 text-xs font-semibold gap-1.5 [&>svg]:size-3.5',
};

export function SubscriptionBadge({
  plan,
  size = 'sm',
  className,
}: SubscriptionBadgeProps) {
  const config = PLAN_CONFIG[plan];
  const Icon = config.icon;

  return (
    <span
      data-slot="subscription-badge"
      className={cn(
        'inline-flex items-center rounded-full border font-medium leading-none whitespace-nowrap select-none',
        config.variant,
        SIZE_MAP[size],
        className,
      )}
    >
      <Icon />
      <span>{config.label}</span>
    </span>
  );
}

export default SubscriptionBadge;
