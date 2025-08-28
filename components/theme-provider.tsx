"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { type ThemeProviderProps } from "next-themes/dist/types"
import { useAppStore } from "@/lib/store"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const { accessibilitySettings } = useAppStore()
  
  React.useEffect(() => {
    const root = document.documentElement
    
    if (accessibilitySettings.highContrast) {
      root.classList.add('high-contrast')
    } else {
      root.classList.remove('high-contrast')
    }
    
    if (accessibilitySettings.reducedMotion) {
      root.style.setProperty('--animation-duration', '0.01ms')
      root.style.setProperty('--transition-duration', '0.01ms')
    } else {
      root.style.removeProperty('--animation-duration')
      root.style.removeProperty('--transition-duration')
    }
    
    root.style.fontSize = `${accessibilitySettings.textScale * 16}px`
  }, [accessibilitySettings])
  
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}