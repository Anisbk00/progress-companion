"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  // Map custom dark themes (gymbro, gymgirl) to "dark" so Sonner uses
  // light text on dark backgrounds. Without this, Sonner treats unknown
  // theme names as "light" → black text on dark popover = invisible.
  const sonnerTheme = (theme === 'gymbro' || theme === 'gymgirl')
    ? 'dark'
    : (theme as ToasterProps["theme"])

  return (
    <Sonner
      theme={sonnerTheme}
      className="toaster group"
      position="top-center"
      duration={3000}
      expand={true}
      gap={10}
      visibleToasts={3}
      toastOptions={{
        classNames: {
          toast: 'group-[.toaster]:flex group-[.toaster]:items-center group-[.toaster]:justify-center group-[.toaster]:gap-2 group-[.toaster]:py-2.5 group-[.toaster]:px-4 group-[.toaster]:rounded-xl group-[.toaster]:text-sm group-[.toaster]:font-medium group-[.toaster]:shadow-lg',
          title: 'group-[.toast]:text-center',
          success: 'group-[.toaster]:bg-emerald-500/15 group-[.toaster]:text-emerald-700 group-[.toaster]:dark:text-emerald-300 group-[.toaster]:border-emerald-500/20',
          error: 'group-[.toaster]:bg-red-500/15 group-[.toaster]:text-red-700 group-[.toaster]:dark:text-red-300 group-[.toaster]:border-red-500/20',
          info: 'group-[.toaster]:bg-blue-500/15 group-[.toaster]:text-blue-700 group-[.toaster]:dark:text-blue-300 group-[.toaster]:border-blue-500/20',
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
