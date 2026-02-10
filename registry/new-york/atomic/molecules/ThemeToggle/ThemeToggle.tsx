'use client'

import { useEffect, useState , type JSX } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'

const themeToggleVariants = cva('', {
  variants: {
    size: {
      sm: '',
      default: '',
      lg: '',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface ThemeToggleProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'>,
    VariantProps<typeof themeToggleVariants> {
  /** Ref to the button element (React 19: ref as prop) */
  ref?: React.Ref<HTMLButtonElement>
  /** Whether the sidebar is collapsed (shows tooltip) */
  collapsed?: boolean
  /** Custom label for light mode */
  lightLabel?: string
  /** Custom label for dark mode */
  darkLabel?: string
}

function ThemeToggle({
  className,
  size = 'default',
  collapsed = false,
  lightLabel = 'Zum dunklen Modus wechseln',
  darkLabel = 'Zum hellen Modus wechseln',
  ref,
  ...props
}: ThemeToggleProps): JSX.Element {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  function toggleTheme(): void {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const isDark = resolvedTheme === 'dark'
  const label = isDark ? darkLabel : lightLabel

  function renderIcon(): JSX.Element {
    if (!mounted) {
      return <div className="h-5 w-5" />
    }
    if (isDark) {
      return <Sun className="h-5 w-5 text-muted-foreground transition-transform hover:rotate-45" />
    }
    return <Moon className="h-5 w-5 text-muted-foreground transition-transform hover:-rotate-12" />
  }

  const buttonContent = (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={label}
      className={cn(themeToggleVariants({ size, className }))}
      {...props}
    >
      {renderIcon()}
    </Button>
  )

  if (collapsed) {
    return (
      <Tooltip content={label} side="right">
        {buttonContent}
      </Tooltip>
    )
  }

  return buttonContent
}

ThemeToggle.displayName = 'ThemeToggle'

export { ThemeToggle, themeToggleVariants }
