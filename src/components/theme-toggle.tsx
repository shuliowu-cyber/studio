"use client"

import { useTheme } from "@/components/theme-provider"
import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || !resolvedTheme) {
    // To prevent hydration flicker, render a placeholder.
    return <div className="h-8 w-16 rounded-full bg-gray-200 dark:bg-gray-700" />
  }

  const isDark = resolvedTheme === 'dark'

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'relative inline-flex h-8 w-16 items-center rounded-full border-2 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        !isDark
          ? 'border-gray-200 bg-gray-100'
          : 'border-gray-700 bg-black'
      )}
    >
      <span className="sr-only">Toggle theme</span>
      
      <div className="absolute left-1.5 flex items-center justify-center">
        <Sun className={cn('h-5 w-5 text-gray-400 transition-opacity', !isDark ? 'opacity-100' : 'opacity-50')} />
      </div>

      <div className="absolute right-1.5 flex items-center justify-center">
        <Moon className={cn('h-5 w-5 transition-opacity', !isDark ? 'text-gray-400 opacity-50' : 'text-white opacity-100')} />
      </div>

      <div
        className={cn(
          'absolute top-[2px] h-6 w-6 transform rounded-full bg-white transition-transform duration-300 ease-in-out',
          'shadow-[0_1px_2px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,0.5),inset_0_-1px_1px_rgba(0,0,0,0.2)]',
          !isDark ? 'translate-x-[30px]' : 'translate-x-[2px]'
        )}
      />
    </button>
  )
}
