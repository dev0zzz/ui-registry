'use client'

import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { useZoom, ZOOM_MIN, ZOOM_MAX } from '@/contexts/ZoomContext'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export interface ZoomControlsProps {
  collapsed?: boolean
  className?: string
}

function ZoomControls({ collapsed = false, className }: ZoomControlsProps) {
  const { zoomLevel, zoomIn, zoomOut, resetZoom } = useZoom()

  const isMin = zoomLevel <= ZOOM_MIN
  const isMax = zoomLevel >= ZOOM_MAX
  const isDefault = zoomLevel === 100

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={cn('h-8 w-8', className)}
            onClick={resetZoom}
            aria-label={`Zoom: ${zoomLevel}%`}
          >
            <span className="text-xs font-semibold">{zoomLevel}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={zoomOut} disabled={isMin} aria-label="Zoom verkleinern">
              <Minus className="h-3 w-3" />
            </Button>
            <span className="text-xs w-8 text-center">{zoomLevel}%</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={zoomIn} disabled={isMax} aria-label="Zoom vergrößern">
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={zoomOut}
            disabled={isMin}
            aria-label="Zoom verkleinern"
          >
            <Minus className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Verkleinern</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 min-w-10 px-1 text-xs font-semibold"
            onClick={resetZoom}
            disabled={isDefault}
            aria-label={`Zoom zurücksetzen (${zoomLevel}%)`}
          >
            {zoomLevel}%
          </Button>
        </TooltipTrigger>
        <TooltipContent>Zurücksetzen</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={zoomIn}
            disabled={isMax}
            aria-label="Zoom vergrößern"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Vergrößern</TooltipContent>
      </Tooltip>
    </div>
  )
}

ZoomControls.displayName = 'ZoomControls'

export { ZoomControls }
