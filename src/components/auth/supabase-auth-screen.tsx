'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Loader2, 
  AlertCircle,
  User,
  ChevronRight,
  Inbox,
  CheckCircle,
  Dumbbell,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useSupabaseAuth } from '@/lib/supabase/auth-context';
import { useLocale } from '@/lib/i18n/locale-context';

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

type AuthMode = 'welcome' | 'signin' | 'signup' | 'success';

interface AuthState {
  mode: AuthMode;
  isLoading: boolean;
  loadingText: string;
  error: string | null;
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  showPassword: boolean;
  showConfirmPassword: boolean;
  passwordStrength: number;
  goal: string;
  step: number;
  successMessage: string | null;
}

// ═══════════════════════════════════════════════════════════════
// Error Message Helper
// ═══════════════════════════════════════════════════════════════

function getFriendlyErrorMessage(error: string | null | undefined, t: (key: import('@/lib/i18n/translations').TranslationKey) => string): string {
  if (!error) return t('auth.error.default');
  const errorLower = error.toLowerCase();
  
  if (errorLower.includes('invalid login credentials') || errorLower.includes('invalid credentials')) {
    return t('auth.error.invalidCredentials');
  }
  if (errorLower.includes('too many') || errorLower.includes('rate limit') || errorLower.includes('429')) {
    return t('auth.error.tooManyAttempts');
  }
  if (errorLower.includes('email not confirmed')) {
    return t('auth.error.emailNotConfirmed');
  }
  if (errorLower.includes('already registered') || errorLower.includes('already exists')) {
    return t('auth.error.emailExists');
  }
  if (errorLower.includes('password') && errorLower.includes('6')) {
    return t('auth.error.passwordTooShort');
  }
  if (errorLower.includes('password') && errorLower.includes('weak')) {
    return t('auth.error.passwordWeak');
  }
  if (errorLower.includes('email') && errorLower.includes('valid')) {
    return t('auth.error.invalidEmail');
  }
  if (errorLower.includes('network') || errorLower.includes('fetch') || errorLower.includes('failed to fetch')) {
    return t('auth.error.networkError');
  }
  
  return error || t('auth.error.default');
}

// ═══════════════════════════════════════════════════════════════
// Input Validation
// ═══════════════════════════════════════════════════════════════

function isValidEmail(email: string): boolean {
  // RFC 5322 compliant email regex (simplified for common cases)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

function validateSignInInputs(email: string, password: string, t: (key: import('@/lib/i18n/translations').TranslationKey) => string): string | null {
  if (!email.trim()) return t('auth.validation.emailRequired');
  if (!isValidEmail(email)) return t('auth.validation.invalidEmail');
  if (!password) return t('auth.validation.passwordRequired');
  if (password.length < 8) return t('auth.validation.passwordMinLength');
  return null;
}

function validateSignUpInputs(email: string, password: string, confirmPassword?: string, name?: string, t?: (key: import('@/lib/i18n/translations').TranslationKey) => string): string | null {
  const tf = t ?? ((k) => k);
  if (!email.trim()) return tf('auth.validation.emailRequired');
  if (!isValidEmail(email)) return tf('auth.validation.invalidEmail');
  if (!password) return tf('auth.validation.passwordRequired');
  if (password.length < 8) return tf('auth.validation.passwordMinLength');
  if (confirmPassword !== undefined && password !== confirmPassword) return tf('auth.validation.passwordsNoMatch');
  if (name !== undefined && name.trim().length === 0) return tf('auth.validation.nameRequired');
  return null;
}

// ═══════════════════════════════════════════════════════════════
// Password Strength Meter
// ═══════════════════════════════════════════════════════════════

function calculatePasswordStrength(password: string): number {
  let strength = 0;
  if (password.length >= 8) strength += 25;
  if (password.length >= 12) strength += 10;
  if (/[A-Z]/.test(password)) strength += 20;
  if (/[a-z]/.test(password)) strength += 15;
  if (/[0-9]/.test(password)) strength += 15;
  if (/[^A-Za-z0-9]/.test(password)) strength += 15;
  return Math.min(100, strength);
}

function PasswordStrengthMeter({ strength }: { strength: number }) {
  const { t } = useLocale();
  const getColor = () => {
    if (strength < 30) return 'bg-amber-500';
    if (strength < 60) return 'bg-amber-400';
    return 'bg-emerald-500';
  };
  
  const getLabel = () => {
    if (strength < 30) return t('auth.passwordStrength.weak');
    if (strength < 60) return t('auth.passwordStrength.fair');
    if (strength < 80) return t('auth.passwordStrength.good');
    return t('auth.passwordStrength.strong');
  };

  return (
    <div className="mt-2 space-y-1">
      <div className="h-1 bg-muted rounded-full overflow-hidden">
        <motion.div
          className={cn('h-full rounded-full', getColor())}
          initial={{ width: 0 }}
          animate={{ width: `${strength}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>
      <p className={cn(
        'text-xs transition-colors',
        strength < 30 ? 'text-amber-500' : strength < 60 ? 'text-amber-400' : 'text-emerald-500'
      )}>
        {getLabel()}
      </p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Welcome Screen
// ═══════════════════════════════════════════════════════════════

// Custom dumbbell SVG icon matching splash screen
function DumbbellLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 32 32" 
      className={className}
      style={{ 
        filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))',
      }}
      aria-hidden="true"
    >
      <g fill="currentColor">
        {/* Left weight plate */}
        <rect x="3" y="10" width="4" height="12" rx="1" />
        {/* Left inner plate */}
        <rect x="8" y="12" width="2" height="8" rx="0.5" />
        {/* Bar */}
        <rect x="10" y="14" width="12" height="4" rx="1" />
        {/* Right inner plate */}
        <rect x="22" y="12" width="2" height="8" rx="0.5" />
        {/* Right weight plate */}
        <rect x="25" y="10" width="4" height="12" rx="1" />
        {/* Accent line - progress indicator */}
        <rect x="12" y="24" width="8" height="1.5" rx="0.75" opacity="0.6" />
      </g>
    </svg>
  );
}

function WelcomeScreen({ 
  onEmailSignIn,
  onCreateAccount,
}: { 
  onEmailSignIn: () => void;
  onCreateAccount: () => void;
}) {
  const { t } = useLocale();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-sm mx-auto px-6"
    >
      <motion.div
        className="flex justify-center mb-8"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.5 }}
      >
        <motion.div
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #14b8a6 50%, #06b6d4 100%)',
            boxShadow: `
              0 20px 40px -10px rgba(16, 185, 129, 0.4),
              0 0 60px -10px rgba(16, 185, 129, 0.3),
              inset 0 1px 0 rgba(255, 255, 255, 0.2)
            `,
          }}
            animate={{ 
            boxShadow: [
              '0 20px 40px -10px rgba(16, 185, 129, 0.4), 0 0 60px -10px rgba(16, 185, 129, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
              '0 20px 50px -10px rgba(16, 185, 129, 0.5), 0 0 80px -10px rgba(16, 185, 129, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
              '0 20px 40px -10px rgba(16, 185, 129, 0.4), 0 0 60px -10px rgba(16, 185, 129, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
            ]
          }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <DumbbellLogo className="w-8 h-8 text-white" />
        </motion.div>
      </motion.div>

      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{t('auth.appTitle')}</h1>
        <p className="text-muted-foreground mt-1 text-sm">{t('auth.appSubtitle')}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-3"
      >
        <Button
          onClick={onEmailSignIn}
          className="w-full h-12 rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium"
        >
          <Mail className="w-5 h-5 mr-3" />
          {t('auth.signInEmail')}
        </Button>
        
        <div className="text-center">
          <button
            onClick={onCreateAccount}
            className="text-emerald-500 hover:text-emerald-600 font-medium text-sm px-4 py-2"
          >
            {t('auth.createAccount')}
          </button>
        </div>
      </motion.div>

      <motion.p
        className="mt-8 text-center text-xs text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {t('auth.privacyNote')}
      </motion.p>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Sign In Form
// ═══════════════════════════════════════════════════════════════

function SignInForm({
  state,
  onUpdateState,
  onSignIn,
  onBack,
}: {
  state: AuthState;
  onUpdateState: (updates: Partial<AuthState>) => void;
  onSignIn: () => void;
  onBack: () => void;
}) {
  const { t } = useLocale();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-sm mx-auto px-6"
    >
      <button
        onClick={onBack}
        className="mb-6 flex items-center text-muted-foreground hover:text-foreground transition-colors"
        type="button"
      >
        <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
        {t('auth.back')}
      </button>

      <div className="mb-6">
        <h2 className="text-xl font-semibold">{t('auth.signIn.heading')}</h2>
        <p className="text-muted-foreground text-sm mt-1">
          {t('auth.signIn.subheading')}
        </p>
      </div>

      {/* Status Banner - Shows loading or error state */}
      {state.isLoading && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20"
        >
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm font-medium">{state.loadingText || t('auth.signIn.signingIn')}</span>
          </div>
        </motion.div>
      )}

      {state.error && !state.isLoading && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20"
        >
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">{state.error}</span>
          </div>
        </motion.div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); onSignIn(); }} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="signin-email">{t('auth.email')}</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="signin-email"
              type="email"
              placeholder={t('auth.emailPlaceholder')}
              className="pl-10 h-11"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="email"
              inputMode="email"
              enterKeyHint="next"
              value={state.email}
              onChange={(e) => onUpdateState({ email: e.target.value, error: null })}
              disabled={state.isLoading}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="signin-password">{t('auth.password')}</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="signin-password"
              type={state.showPassword ? 'text' : 'password'}
              placeholder={t('auth.passwordPlaceholder')}
              className="pl-10 pr-10 h-11"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="current-password"
              enterKeyHint="done"
              value={state.password}
              onChange={(e) => onUpdateState({ password: e.target.value, error: null })}
              disabled={state.isLoading}
            />
            <button
              type="button"
              onClick={() => onUpdateState({ showPassword: !state.showPassword })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {state.showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-11 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
          disabled={state.isLoading || !state.email || !state.password}
        >
          {state.isLoading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('auth.signIn.signingIn')}
            </span>
          ) : (
            <>
              {t('auth.signIn.button')}
              <ArrowRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </form>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Create Account Form
// ═══════════════════════════════════════════════════════════════

function CreateAccountForm({
  state,
  onUpdateState,
  onCreateAccount,
  onBack,
}: {
  state: AuthState;
  onUpdateState: (updates: Partial<AuthState>) => void;
  onCreateAccount: () => void;
  onBack: () => void;
}) {
  const { t } = useLocale();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-sm mx-auto px-6"
    >
      <button
        onClick={onBack}
        className="mb-6 flex items-center text-muted-foreground hover:text-foreground transition-colors"
        type="button"
      >
        <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
        {t('auth.back')}
      </button>

      {/* Status Banner */}
      {state.isLoading && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20"
        >
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm font-medium">{state.loadingText || t('auth.signUp.creatingAccount')}</span>
          </div>
        </motion.div>
      )}

      {state.error && !state.isLoading && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20"
        >
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">{state.error}</span>
          </div>
        </motion.div>
      )}

      <>
          <div className="mb-6">
            <h2 className="text-xl font-semibold">{t('auth.signUp.heading')}</h2>
            <p className="text-muted-foreground text-sm mt-1">
              {t('auth.signUp.subheading')}
            </p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); onCreateAccount(); }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('auth.fullName')}</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="name"
                  placeholder={t('auth.fullNamePlaceholder')}
                  className="pl-10 h-11"
                  autoComplete="name"
                  enterKeyHint="next"
                  value={state.name}
                  onChange={(e) => onUpdateState({ name: e.target.value, error: null })}
                  disabled={state.isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder={t('auth.emailPlaceholder')}
                  className="pl-10 h-11"
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="email"
                  inputMode="email"
                  enterKeyHint="next"
                  value={state.email}
                  onChange={(e) => onUpdateState({ email: e.target.value, error: null })}
                  disabled={state.isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={state.showPassword ? 'text' : 'password'}
                  placeholder={t('auth.createPasswordPlaceholder')}
                  className="pl-10 pr-10 h-11"
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="new-password"
                  enterKeyHint="next"
                  value={state.password}
                  onChange={(e) => {
                    const password = e.target.value;
                    onUpdateState({ 
                      password,
                      passwordStrength: calculatePasswordStrength(password),
                      error: null
                    });
                  }}
                  disabled={state.isLoading}
                />
                <button
                  type="button"
                  onClick={() => onUpdateState({ showPassword: !state.showPassword })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {state.showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <PasswordStrengthMeter strength={state.passwordStrength} />
              <p className="text-xs text-muted-foreground">
                {t('auth.passwordHint')}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type={state.showConfirmPassword ? 'text' : 'password'}
                  placeholder={t('auth.confirmPasswordPlaceholder')}
                  className="pl-10 pr-10 h-11"
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="new-password"
                  enterKeyHint="done"
                  value={state.confirmPassword}
                  onChange={(e) => onUpdateState({ confirmPassword: e.target.value, error: null })}
                  disabled={state.isLoading}
                />
                <button
                  type="button"
                  onClick={() => onUpdateState({ showConfirmPassword: !state.showConfirmPassword })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {state.showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {state.confirmPassword && state.password !== state.confirmPassword && (
                <p className="text-xs text-rose-500">
                  {t('auth.passwordsNoMatch')}
                </p>
              )}
              {state.confirmPassword && state.password === state.confirmPassword && (
                <p className="text-xs text-emerald-500 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  {t('auth.passwordsMatch')}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
              disabled={state.isLoading || !state.name || !state.email || state.passwordStrength < 30 || state.password !== state.confirmPassword}
            >
              {state.isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('auth.signUp.creatingAccount')}
                </span>
              ) : (
                <>
                  {t('auth.signUp.button')}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>
        </>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Success Screen (Email Confirmation)
// ═══════════════════════════════════════════════════════════════

function SuccessScreen({
  email,
  message,
  onBack,
}: {
  email: string;
  message: string;
  onBack: () => void;
}) {
  const { t } = useLocale();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-sm mx-auto px-6"
    >
      <motion.div
        className="flex justify-center mb-6"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring' }}
      >
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
          <Inbox className="w-8 h-8 text-emerald-500" />
        </div>
      </motion.div>

      <div className="text-center mb-6">
        <h2 className="text-xl font-semibold">{t('auth.checkEmail')}</h2>
        <p className="text-muted-foreground text-sm mt-2">
          {message}
        </p>
      </div>

      <motion.div
        className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400">
          <CheckCircle className="w-4 h-4" />
          <span className="text-sm font-medium">{email}</span>
        </div>
      </motion.div>

      <Button
        onClick={onBack}
        variant="outline"
        className="w-full h-11"
      >
        <ChevronRight className="w-4 h-4 rotate-180 mr-2" />
        {t('auth.backToSignIn')}
      </Button>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        {t('auth.didNotReceive')}
      </p>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Main Auth Screen
// ═══════════════════════════════════════════════════════════════

export function SupabaseAuthScreen({
  onComplete,
}: {
  onComplete?: () => void;
}) {
  const { signUp, signIn, isAuthenticated } = useSupabaseAuth();
  const { t } = useLocale();
  const [state, setState] = useState<AuthState>({
    mode: 'welcome',
    isLoading: false,
    loadingText: '',
    error: null,
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    showPassword: false,
    showConfirmPassword: false,
    passwordStrength: 0,
    goal: '',
    step: 1,
    successMessage: null,
  });
  
  // Prevent double-submit
  const hasActiveOperation = useRef(false);
  // BUG-005: Brute-force lockout — client-side
  const failedAttemptsRef = useRef(0);
  const lockedUntilRef = useRef(0);
  const [lockoutSecondsLeft, setLockoutSecondsLeft] = useState(0);

  // Redirect when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      // Reset operation flag on successful auth
      hasActiveOperation.current = false;
      onComplete?.();
    }
  }, [isAuthenticated, onComplete]);

  const updateState = useCallback((updates: Partial<AuthState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleSignIn = useCallback(async () => {
    if (hasActiveOperation.current) return;

    // SECURITY FIX: Client-side validation before server call
    const validationError = validateSignInInputs(state.email, state.password, t);
    if (validationError) {
      setState(prev => ({ ...prev, error: validationError }));
      return;
    }

    // BUG-005: Enforce client-side lockout after 5 failed attempts
    const now = Date.now();
    if (lockedUntilRef.current > now) {
      const remaining = Math.ceil((lockedUntilRef.current - now) / 1000);
      setState(prev => ({ ...prev, error: t('auth.error.tooManyAttemptsIn') + `${remaining}s.` }));
      return;
    }

    hasActiveOperation.current = true;
    setState(prev => ({ ...prev, isLoading: true, loadingText: t('auth.signIn.signingIn'), error: null }));

    try {
      const result = await signIn(state.email.trim(), state.password);

      if (result.error) {
        // Increment failure counter
        failedAttemptsRef.current += 1;

        // BUG-005: Lock out after 5 consecutive failures for 30 seconds
        const LOCKOUT_THRESHOLD = 5;
        const LOCKOUT_DURATION_MS = 30_000;
        if (failedAttemptsRef.current >= LOCKOUT_THRESHOLD) {
          lockedUntilRef.current = Date.now() + LOCKOUT_DURATION_MS;
          failedAttemptsRef.current = 0; // reset counter for next window

          // Start countdown timer
          let remaining = Math.ceil(LOCKOUT_DURATION_MS / 1000);
          setLockoutSecondsLeft(remaining);
          const interval = setInterval(() => {
            remaining -= 1;
            setLockoutSecondsLeft(remaining);
            if (remaining <= 0) {
              clearInterval(interval);
              setLockoutSecondsLeft(0);
            }
          }, 1000);

          setState(prev => ({
            ...prev,
            error: t('auth.error.lockoutMessage'),
            isLoading: false,
            loadingText: '',
          }));
          hasActiveOperation.current = false;
          return;
        }

        const attemptsLeft = LOCKOUT_THRESHOLD - failedAttemptsRef.current;
        const errorMsg = `${getFriendlyErrorMessage(result.error, t)}${attemptsLeft <= 2 ? ` (${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left)` : ''}`;

        setState(prev => ({
          ...prev,
          error: errorMsg,
          isLoading: false,
          loadingText: '',
        }));
        hasActiveOperation.current = false;
        return;
      }

      // Success — reset counters
      failedAttemptsRef.current = 0;
      lockedUntilRef.current = 0;
      hasActiveOperation.current = false;
      setState(prev => ({ ...prev, isLoading: false, loadingText: '' }));
    } catch (err) {
      failedAttemptsRef.current += 1;
      setState(prev => ({
        ...prev,
        error: getFriendlyErrorMessage(err instanceof Error ? err.message : t('auth.error.signInFailed'), t),
        isLoading: false,
        loadingText: '',
      }));
      hasActiveOperation.current = false;
    }
  }, [state.email, state.password, signIn, t]);

  const handleCreateAccount = useCallback(async () => {
    if (hasActiveOperation.current) return;
    
    // SECURITY FIX: Client-side validation before server call
    const validationError = validateSignUpInputs(state.email, state.password, state.confirmPassword, state.name, t);
    if (validationError) {
      setState(prev => ({ ...prev, error: validationError }));
      return;
    }
    
    hasActiveOperation.current = true;
    
    setState(prev => ({ 
      ...prev, 
      isLoading: true, 
      loadingText: t('auth.signUp.creatingAccount'), 
      error: null 
    }));

    try {
      const result = await signUp(state.email.trim(), state.password, state.name.trim());

      if (result.error) {
        setState(prev => ({ 
          ...prev,
          error: getFriendlyErrorMessage(result.error, t),
          step: 1,
          isLoading: false,
          loadingText: '',
        }));
        hasActiveOperation.current = false;
        return;
      }

      // Check if email confirmation is needed
      if (result.needsEmailConfirmation) {
        setState(prev => ({ 
          ...prev,
          mode: 'success',
          isLoading: false,
          loadingText: '',
          successMessage: t('auth.confirmEmail')
        }));
        hasActiveOperation.current = false;
        return;
      }

      // Success - auth context will handle navigation
      // Reset the operation flag so future operations work
      hasActiveOperation.current = false;
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        loadingText: '' 
      }));
    } catch (err) {
      setState(prev => ({ 
        ...prev,
        error: getFriendlyErrorMessage(err instanceof Error ? err.message : t('auth.error.signUpFailed'), t),
        step: 1,
        isLoading: false,
        loadingText: '',
      }));
      hasActiveOperation.current = false;
    }
  }, [state.email, state.password, state.confirmPassword, state.name, signUp, t]);

  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center overflow-hidden">

      {/* ═══ ANIMATED BACKGROUND GLOW ORBS ═══ */}
      {/* Primary large orb - top left */}
      <motion.div 
        className="absolute top-0 left-0 w-[500px] h-[500px] -translate-x-1/4 -translate-y-1/4 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.05) 40%, transparent 70%)',
        }}
        animate={{ 
          scale: [1, 1.1, 1],
          opacity: [0.6, 0.8, 0.6],
        }}
        transition={{ 
          duration: 4, 
          repeat: Infinity, 
          ease: 'easeInOut',
        }}
      />
      
      {/* Secondary orb - bottom right */}
      <motion.div 
        className="absolute bottom-0 right-0 w-[400px] h-[400px] translate-x-1/4 translate-y-1/4 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(20, 184, 166, 0.12) 0%, rgba(20, 184, 166, 0.04) 40%, transparent 70%)',
        }}
        animate={{ 
          scale: [1, 1.15, 1],
          opacity: [0.5, 0.7, 0.5],
        }}
        transition={{ 
          duration: 5, 
          repeat: Infinity, 
          ease: 'easeInOut',
          delay: 0.5,
        }}
      />
      
      {/* Floating accent orb - center right */}
      <motion.div 
        className="absolute top-1/2 right-0 w-[300px] h-[300px] translate-x-1/2 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 60%)',
        }}
        animate={{ 
          y: [0, -30, 0],
          scale: [1, 1.05, 1],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{ 
          duration: 6, 
          repeat: Infinity, 
          ease: 'easeInOut',
          delay: 1,
        }}
      />
      
      {/* Floating accent orb - center left */}
      <motion.div 
        className="absolute top-1/3 left-0 w-[250px] h-[250px] -translate-x-1/2 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 60%)',
        }}
        animate={{ 
          y: [0, 20, 0],
          x: [0, 10, 0],
          scale: [1, 1.08, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ 
          duration: 7, 
          repeat: Infinity, 
          ease: 'easeInOut',
          delay: 2,
        }}
      />
      
      {/* Pulsing ring - center behind content */}
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none rounded-full"
        style={{
          background: 'radial-gradient(circle, transparent 30%, rgba(16, 185, 129, 0.03) 50%, transparent 70%)',
        }}
        animate={{ 
          scale: [0.8, 1.2, 0.8],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{ 
          duration: 8, 
          repeat: Infinity, 
          ease: 'easeInOut',
        }}
      />
      
      <AnimatePresence mode="wait">
        {state.mode === 'welcome' && (
          <WelcomeScreen
            key="welcome"
            onEmailSignIn={() => updateState({ mode: 'signin' })}
            onCreateAccount={() => updateState({ mode: 'signup' })}
          />
        )}

        {state.mode === 'signin' && (
          <SignInForm
            key="signin"
            state={{
              ...state,
              // Overlay lockout message in error field when counting down
              error: lockoutSecondsLeft > 0
                ? `${t('auth.error.tooManyAttemptsIn')}${lockoutSecondsLeft}s.`
                : state.error,
            }}
            onUpdateState={(updates) => {
              // Reset lockout display if user clears error manually
              updateState(updates);
            }}
            onSignIn={handleSignIn}
            onBack={() => {
              // BUG-005: Reset failed attempts when navigating back
              failedAttemptsRef.current = 0;
              lockedUntilRef.current = 0;
              setLockoutSecondsLeft(0);
              updateState({ mode: 'welcome', error: null });
            }}
          />
        )}

        {state.mode === 'signup' && (
          <CreateAccountForm
            key="signup"
            state={state}
            onUpdateState={updateState}
            onCreateAccount={handleCreateAccount}
            onBack={() => updateState({ mode: 'welcome', step: 1, error: null })}
          />
        )}

        {state.mode === 'success' && (
          <SuccessScreen
            key="success"
            email={state.email}
            message={state.successMessage || t('auth.confirmEmail')}
            onBack={() => updateState({ mode: 'welcome', email: '', password: '', name: '', step: 1, error: null, successMessage: null })}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export { SupabaseAuthScreen as AuthScreenV2 };
