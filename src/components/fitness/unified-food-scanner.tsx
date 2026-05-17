/**
 * Unified Food Scanner
 * 
 * Provides both barcode and photo scanning options in one interface.
 * Users can choose their preferred scanning method.
 * 
 * @module components/fitness/unified-food-scanner
 */

"use client";

import * as React from "react";
import { useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scan,
  Camera,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-context";
import { FoodPhotoScanner, type AnalyzedFood } from "./food-photo-scanner";
import type { ScannedFood } from "./premium-barcode-scanner";

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

type ScannerMode = 'menu' | 'photo';

interface UnifiedFoodScannerProps {
  open: boolean;
  onClose: () => void;
  onBarcodeScan: (food: ScannedFood) => void;
  onPhotoScan: (food: AnalyzedFood, mealType: string) => void;
  onBarcodeNotFound?: (barcode: string) => void;
  onManualAdd?: () => void;
}

// ═══════════════════════════════════════════════════════════════
// Scanner Menu Component
// ═══════════════════════════════════════════════════════════════

function ScannerMenu({
  onSelectPhoto,
  onClose,
}: {
  onSelectPhoto: () => void;
  onClose: () => void;
}) {
  const { t } = useLocale();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg bg-background rounded-t-3xl overflow-hidden"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
        </div>

        {/* Header */}
        <div className="px-6 pb-4 border-b border-border">
          <h2 className="text-xl font-semibold">{t('scanner.scanFood')}</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t('scanner.takePhotoAnalysis')}
          </p>
        </div>

        {/* Options */}
        <div className="p-4 space-y-3">
          {/* Photo Scanner Option */}
          <button
            onClick={onSelectPhoto}
            type="button"
            className="w-full p-4 rounded-2xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20 flex items-center gap-4 hover:from-violet-500/20 hover:to-purple-500/20 transition-all group"
          >
            <div className="w-14 h-14 rounded-xl bg-violet-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Camera className="w-7 h-7 text-violet-500" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold">{t('scanner.photoFood')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('scanner.takePhotoAnalysis')}
              </p>
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border">
          <button
            onClick={onClose}
            type="button"
            className="w-full py-3 rounded-xl bg-muted hover:bg-muted/80 font-medium transition-colors"
          >
            {t('common.cancel')}
          </button>
        </div>

        {/* Safe Area + tab bar clearance */}
        <div className="shrink-0" style={{ height: 'calc(56px + env(safe-area-inset-bottom, 16px))' }} />
      </motion.div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════════

export function UnifiedFoodScanner({
  open,
  onClose,
  onBarcodeScan,
  onPhotoScan,
  onBarcodeNotFound,
  onManualAdd,
}: UnifiedFoodScannerProps) {
  const [mode, setMode] = useState<ScannerMode>('menu');

  const handleSelectPhoto = useCallback(() => {
    setMode('photo');
  }, []);

  const handleBack = useCallback(() => {
    setMode('menu');
  }, []);

  const handleClose = useCallback(() => {
    setMode('menu');
    onClose();
  }, [onClose]);

  const handleBarcodeScan = useCallback((food: ScannedFood) => {
    onBarcodeScan(food);
    handleClose();
  }, [onBarcodeScan, handleClose]);

  const handlePhotoScan = useCallback((food: AnalyzedFood, mealType: string) => {
    onPhotoScan(food, mealType);
    handleClose();
  }, [onPhotoScan, handleClose]);

  // Portal target — escapes parent CSS transforms (e.g. .tab-panel) that break position:fixed
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setPortalTarget(document.body);
  }, []);

  if (!open || !portalTarget) return null;

  return createPortal(
    <AnimatePresence>
      {mode === 'menu' && (
        <ScannerMenu
          onSelectPhoto={handleSelectPhoto}
          onClose={handleClose}
        />
      )}

      {mode === 'photo' && (
        <FoodPhotoScanner
          open={true}
          onClose={handleBack}
          onSelectMeal={handlePhotoScan as any}
          onManualAdd={onManualAdd}
        />
      )}
    </AnimatePresence>,
    portalTarget
  );
}

// ═══════════════════════════════════════════════════════════════
// Compact Launch Button
// ═══════════════════════════════════════════════════════════════

export function UnifiedScanButton({
  onClick,
  className,
  variant = 'default',
}: {
  onClick: () => void;
  className?: string;
  variant?: 'default' | 'compact' | 'pill';
}) {
  const { t } = useLocale();
  if (variant === 'pill') {
    return (
      <button
        onClick={onClick}
        type="button"
        aria-label="Scan food"
        className={cn(
          "inline-flex items-center gap-2 px-5 py-2.5 rounded-full",
          "bg-gradient-to-r from-emerald-500 to-violet-500 text-white font-medium",
          "hover:from-emerald-600 hover:to-violet-600 transition-all",
          "shadow-lg hover:shadow-xl",
          className
        )}
      >
        <Scan className="w-4 h-4" />
        <span>{t('scanner.scanFood')}</span>
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        onClick={onClick}
        type="button"
        aria-label="Scan food"
        className={cn(
          "w-11 h-11 rounded-xl flex items-center justify-center",
          "bg-gradient-to-br from-emerald-500/20 to-violet-500/20",
          "hover:from-emerald-500/30 hover:to-violet-500/30",
          "border border-emerald-500/20 hover:border-violet-500/30",
          "transition-all duration-200",
          className
        )}
      >
        <Scan className="w-5 h-5 text-emerald-500" />
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      type="button"
      aria-label="Scan food"
      className={cn(
        "w-full py-3 px-4 rounded-xl",
        "bg-gradient-to-r from-emerald-500/10 to-violet-500/10",
        "border border-emerald-500/20 hover:border-violet-500/30",
        "flex items-center justify-center gap-2",
        "text-emerald-600 dark:text-emerald-400",
        "hover:from-emerald-500/20 hover:to-violet-500/20",
        "transition-all duration-200",
        className
      )}
    >
      <Scan className="w-5 h-5" />
      <span className="font-medium">{t('scanner.scanFood')}</span>
    </button>
  );
}

export default UnifiedFoodScanner;
