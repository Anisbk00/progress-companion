'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ChevronRight } from 'lucide-react';
import { useSubscription } from '@/contexts/use-subscription';
import { cn } from '@/lib/utils';
import { UpgradeModal } from './upgrade-modal';

// ═══════════════════════════════════════════════════════════════
// Upgrade Trigger Guard
// ═══════════════════════════════════════════════════════════════
// Wrapper component that checks feature access via the
// subscription context. If the user can access the feature,
// children are rendered. Otherwise a locked indicator is
// shown that triggers the upgrade modal on click.
//
// Props: { feature, children, fallback? }
// ═══════════════════════════════════════════════════════════════

interface UpgradeTriggerGuardProps {
  /** Feature key to check (e.g. 'advanced_analytics', 'ai_messages_unlimited') */
  feature: string;
  children: React.ReactNode;
  /** Optional fallback rendered instead of the lock indicator */
  fallback?: React.ReactNode;
  /** Optional additional class for the locked wrapper */
  className?: string;
}

export function UpgradeTriggerGuard({
  feature,
  children,
  fallback,
  className,
}: UpgradeTriggerGuardProps) {
  const { canAccess, plan, triggerUpgrade } = useSubscription();
  const [modalOpen, setModalOpen] = React.useState(false);

  const hasAccess = canAccess(feature);

  // ─── Feature accessible: render children directly ───
  if (hasAccess) {
    return <>{children}</>;
  }

  // ─── Custom fallback provided ───
  if (fallback) {
    return (
      <>
        <div
          onClick={() => triggerUpgrade(feature)}
          className={cn('cursor-pointer', className)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerUpgrade(feature);
            }
          }}
        >
          {fallback}
        </div>
        <UpgradeModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          triggerReason={feature}
          currentPlan={plan}
        />
      </>
    );
  }

  // ─── Default: lock overlay + upgrade prompt ───
  return (
    <>
      <div className={cn('relative', className)}>
        {/* Blurred / dimmed children behind lock */}
        <div className="pointer-events-none select-none opacity-40 blur-[1px]">
          {children}
        </div>

        {/* Lock overlay */}
        <AnimatePresence>
          <motion.div
            className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-background/60 backdrop-blur-[2px] cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => triggerUpgrade(feature)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerUpgrade(feature);
              }
            }}
            aria-label={`Upgrade required to access ${feature}`}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300, delay: 0.05 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15">
                <Lock className="size-5 text-primary" />
              </div>

              <div className="flex items-center gap-1 text-xs font-semibold text-foreground">
                <span>Upgrade</span>
                <ChevronRight className="size-3.5" />
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      <UpgradeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        triggerReason={feature}
        currentPlan={plan}
      />
    </>
  );
}

export default UpgradeTriggerGuard;
