'use client'

import { useState } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { cn } from '@/lib/utils'

/**
 * Normalisiert den Markennamen für den Dateinamen:
 * - Entfernt Akzente (é → e, ä → a, etc.)
 * - Lowercase
 */
function normalizeForFilename(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Entfernt diakritische Zeichen
    .toLowerCase()
}

const markenLogoVariants = cva('object-contain w-auto self-center', {
  variants: {
    size: {
      sm: 'h-4', // 16px
      md: 'h-5', // 20px - Badge-Höhe
      lg: 'h-8' // 32px
    }
  },
  defaultVariants: {
    size: 'md'
  }
})

export interface MarkenLogoProps extends VariantProps<typeof markenLogoVariants> {
  /** Markenname (Dateiname ohne Extension in public/markenlogos/) */
  marke: string
  /** Zusätzliche CSS-Klassen */
  className?: string
}

/**
 * MarkenLogo - Zeigt ein Markenlogo als Bild oder Badge-Fallback.
 *
 * - Lädt Logo aus public/markenlogos/{marke}.svg
 * - Zeigt Badge mit Markennamen wenn Logo nicht verfügbar
 */
export function MarkenLogo({ marke, size, className }: MarkenLogoProps) {
  const [hasError, setHasError] = useState(false)

  if (hasError || !marke) {
    return (
      <Badge variant='info' className='text-xs text-left'>
        {marke || '?'}
      </Badge>
    )
  }

  return (
    <Tooltip content={`Marke: ${marke}`}>
      <span
        className={cn(
          'inline-flex items-center rounded-md bg-white px-1.5 py-0.5 border border-border/50 cursor-help',
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/markenlogos/SVG/${normalizeForFilename(marke)}.svg`}
          alt={marke}
          onError={() => setHasError(true)}
          className={markenLogoVariants({ size })}
        />
      </span>
    </Tooltip>
  )
}
