'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import { Info } from 'lucide-react'
import {
  PopoverRoot as Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/atomic/atoms/Popover'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/atomic/atoms/Dialog'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'

// ============================================
// Variants
// ============================================

const infoCardVariants = cva(
  'flex flex-col overflow-hidden',
  {
    variants: {
      color: {
        default: 'bg-card border-border',
        primary: 'bg-primary-light border-primary/30 text-primary-light-foreground',
        success: 'bg-success-light border-success/30 text-success-light-foreground',
        warning: 'bg-warning-light border-warning/30 text-warning-light-foreground',
        destructive: 'bg-destructive-light border-destructive/30 text-destructive-light-foreground',
      },
      layout: {
        default: '',
        compact: 'justify-center',
      },
      /** Size variant: default (card style) or inline (stat strip style) */
      size: {
        default: 'rounded-lg min-w-[150px] border',
        /** Inline variant for stat strips - no borders, minimal padding, vertical dividers */
        inline: 'rounded-none border-0 border-r border-border last:border-r-0 min-w-0',
      },
      highlighted: {
        true: 'ring-2',
        false: '',
      },
      /** Header style: subtle (default), filled (prominent gray header), or transparent (no background) */
      headerStyle: {
        subtle: '',
        filled: '',
        transparent: '',
      },
      /** Accent border on the left side (like Netto card) */
      accentBorder: {
        none: '',
        primary: 'border-l-4 border-l-primary',
        success: 'border-l-4 border-l-success',
        warning: 'border-l-4 border-l-warning',
        destructive: 'border-l-4 border-l-destructive',
      },
    },
    compoundVariants: [
      // Highlighted rings per color (intensified backgrounds)
      { color: 'success', highlighted: true, className: 'ring-success bg-success/20' },
      { color: 'warning', highlighted: true, className: 'ring-warning bg-warning/20' },
      { color: 'destructive', highlighted: true, className: 'ring-destructive bg-destructive/20' },
      { color: 'primary', highlighted: true, className: 'ring-primary bg-primary/20' },
      { color: 'default', highlighted: true, className: 'ring-muted bg-muted/50' },
      // Inline size with accentBorder needs border-l
      { size: 'inline', accentBorder: 'primary', className: 'border-l-4' },
      { size: 'inline', accentBorder: 'success', className: 'border-l-4' },
      { size: 'inline', accentBorder: 'warning', className: 'border-l-4' },
      { size: 'inline', accentBorder: 'destructive', className: 'border-l-4' },
    ],
    defaultVariants: {
      color: 'default',
      layout: 'default',
      size: 'default',
      highlighted: false,
      headerStyle: 'subtle',
      accentBorder: 'none',
    },
  }
)

const valueColorVariants = cva('', {
  variants: {
    valueColor: {
      default: '',
      primary: 'text-primary',
      success: 'text-success',
      warning: 'text-warning',
      destructive: 'text-destructive',
    },
  },
  defaultVariants: {
    valueColor: 'default',
  },
})

// ============================================
// Types
// ============================================

export interface InfoCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onChange'>,
    VariantProps<typeof infoCardVariants>,
    VariantProps<typeof valueColorVariants> {
  /** Ref to the card element */
  ref?: React.Ref<HTMLDivElement>
  /** Header label (optional - card can be headerless) */
  header?: string
  /** Optional badge content (e.g., "66%") */
  badge?: React.ReactNode
  /** Optional clickable link in header (e.g., "#12345") */
  headerLink?: {
    label: string
    onClick?: () => void
    href?: string
  }
  /** Optional header action (e.g., info icon button with popover/modal) */
  headerAction?: React.ReactNode
  /** Optional metadata in header (e.g., date) - shown right-aligned before headerAction */
  headerMeta?: React.ReactNode
  /** Main value to display (ignored when children is provided) */
  value?: React.ReactNode
  /** Optional subtitle below value (ignored when children is provided) */
  subtitle?: React.ReactNode
  /** Custom body content - overrides value/subtitle when provided */
  children?: React.ReactNode
  /** Color variant for card background */
  color?: 'default' | 'primary' | 'success' | 'warning' | 'destructive'
  /** Layout variant: default or compact (centered body) */
  layout?: 'default' | 'compact'
  /** Size variant: default (card style) or inline (stat strip style with minimal padding) */
  size?: 'default' | 'inline'
  /** Highlighted state (adds ring) */
  highlighted?: boolean
  /** Value text color (overrides default) */
  valueColor?: 'default' | 'primary' | 'success' | 'warning' | 'destructive'
  /** Loading state - shows spinner instead of content */
  loading?: boolean
  /** Header style: subtle (light background), filled (gray background), or transparent (no background) */
  headerStyle?: 'subtle' | 'filled' | 'transparent'
  /** Accent border on the left side (colored stripe) */
  accentBorder?: 'none' | 'primary' | 'success' | 'warning' | 'destructive'
  // ============================================
  // Editable Mode Props
  // ============================================
  /** Enable editable input mode */
  editable?: boolean
  /** Input value (controlled) - used when editable is true */
  inputValue?: string
  /** Change handler for editable mode */
  onChange?: (value: string) => void
  /** Suffix text shown after value/input (e.g., "€", "%") */
  suffix?: string
  /** Placeholder for input when editable */
  placeholder?: string
  /** Custom input width class (default: "w-16") */
  inputWidth?: string
  /** Input type (default: "text") */
  inputType?: 'text' | 'number'
  /** Max height for scrollable body content (e.g., "max-h-64"). When set, body uses ScrollArea. */
  scrollHeight?: string
  /** Optional footer content (rendered with top border) */
  footer?: React.ReactNode
}

// ============================================
// Component
// ============================================

/**
 * InfoCard - Flexible info display card for ProductDetails
 *
 * A versatile card used in SellCardContent/StockCardContent/OrdersCardContent
 * to display prices, stock values, order information, and other metrics.
 *
 * @example
 * ```tsx
 * // Basic usage
 * <InfoCard
 *   header="Netto"
 *   value="24,26"
 *   subtitle="1 STK · 14.11.2025"
 * />
 *
 * // With badge and popover action
 * <InfoCard
 *   header="Netto"
 *   badge={<Badge variant="success">66%</Badge>}
 *   headerAction={
 *     <InfoCardPopover content={<FactorsList factors={...} />}>
 *       <Info className="h-3 w-3" />
 *     </InfoCardPopover>
 *   }
 *   value="24,26"
 *   color="success"
 *   highlighted
 * />
 *
 * // With header link (like order card)
 * <InfoCard
 *   header="Offen 1/3"
 *   headerLink={{ label: "#12345", onClick: () => navigate('/orders/12345') }}
 *   headerAction={<InfoCardModal title="Historie" content={<OrderHistory />} />}
 *   color="warning"
 * >
 *   <div className="flex items-center gap-1">
 *     <span className="text-lg font-semibold">150</span>
 *     <ArrowRight className="h-3 w-3" />
 *     <span className="text-success">120</span>
 *     <span className="text-xs">Stk</span>
 *   </div>
 *   <div className="text-xs text-muted-foreground">
 *     01.01.2025 · Max Mustermann · LT 15.01.2025
 *   </div>
 * </InfoCard>
 *
 * // Compact layout (StockCardContent style)
 * <InfoCard
 *   header="Verfügbar"
 *   value="1.250"
 *   layout="compact"
 *   color="success"
 *   valueColor="success"
 * />
 *
 * // Editable mode (price/ROA input)
 * <InfoCard
 *   header="Preis"
 *   editable
 *   inputValue={price}
 *   onChange={setPrice}
 *   suffix="€"
 *   inputWidth="w-16"
 * />
 *
 * // Value with suffix (read-only)
 * <InfoCard
 *   header="ROA"
 *   value="28.5"
 *   suffix="%"
 *   color="success"
 *   valueColor="success"
 * />
 * ```
 */
function InfoCard({
  className,
  header,
  badge,
  headerLink,
  headerAction,
  headerMeta,
  value,
  subtitle,
  children,
  color = 'default',
  layout = 'default',
  size = 'default',
  highlighted = false,
  valueColor = 'default',
  loading = false,
  headerStyle = 'subtle',
  accentBorder = 'none',
  // Editable props
  editable = false,
  inputValue,
  onChange,
  suffix,
  placeholder = '–',
  inputWidth = 'w-16',
  inputType = 'text',
  scrollHeight,
  footer,
  ref,
  ...props
}: InfoCardProps) {
  const isCompact = layout === 'compact'
  const isInline = size === 'inline'
  const hasCustomContent = children !== undefined
  const isFilledHeader = headerStyle === 'filled'

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e.target.value)
  }

  // Render body content based on mode
  const renderBodyContent = () => {
    // Loading state
    if (loading) {
      return <Spinner size="sm" />
    }

    // Custom children
    if (hasCustomContent) {
      return children
    }

    // Editable mode
    if (editable) {
      return (
        <>
          <div className="flex items-center gap-1">
            <Input
              type={inputType}
              aria-label={header}
              placeholder={placeholder}
              value={inputValue ?? ''}
              onChange={handleInputChange}
              variant="ghost"
              inputSize="auto"
              className={cn(
                inputWidth,
                'text-lg md:text-lg font-semibold tabular-nums leading-tight',
                valueColorVariants({ valueColor })
              )}
            />
            {suffix && (
              <span className={cn(
                'text-lg font-semibold',
                valueColorVariants({ valueColor })
              )}>
                {suffix}
              </span>
            )}
          </div>
          {subtitle && (
            <div className="text-xs text-muted-foreground">
              {subtitle}
            </div>
          )}
        </>
      )
    }

    // Default display mode
    return (
      <>
        {value !== undefined && (
          <div className={cn(
            'flex items-center gap-1',
            'text-lg font-semibold tabular-nums leading-tight',
            valueColorVariants({ valueColor })
          )}>
            <span>{value}</span>
            {suffix && <span>{suffix}</span>}
          </div>
        )}
        {subtitle && !isCompact && (
          <div className="text-xs text-muted-foreground">
            {subtitle}
          </div>
        )}
      </>
    )
  }

  const hasHeader = header || headerLink || badge || headerAction || headerMeta

  return (
    <div
      ref={ref}
      className={cn(infoCardVariants({ color, layout, size, highlighted, headerStyle, accentBorder }), className)}
      {...props}
    >
      {/* Header - only rendered if has content */}
      {hasHeader && (
        <div className={cn(
          'flex items-center justify-between gap-2',
          isInline
            ? 'px-3 pt-2 pb-0' // Minimal padding for inline
            : 'px-2 py-2 min-h-8',
          !isInline && (isFilledHeader
            ? 'bg-muted border-b border-border'
            : headerStyle === 'transparent'
              ? ''
              : 'bg-muted/30')
        )}>
          <span className={cn(
            'text-xs font-medium truncate',
            isCompact && valueColor !== 'default' && valueColorVariants({ valueColor })
          )}>
            {header}
          </span>
          <div className="flex items-center gap-1 flex-shrink-0">
            {headerLink && (
              headerLink.href ? (
                <a
                  href={headerLink.href}
                  className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  {headerLink.label}
                </a>
              ) : headerLink.onClick ? (
                <Button
                  variant="link"
                  onClick={headerLink.onClick}
                  className="text-xs font-medium h-auto p-0"
                >
                  {headerLink.label}
                </Button>
              ) : (
                <span className="text-xs font-medium text-primary">
                  {headerLink.label}
                </span>
              )
            )}
            {badge}
            {headerMeta}
            {headerAction}
          </div>
        </div>
      )}

      {/* Body */}
      {scrollHeight ? (
        <div className={cn('flex-1 min-h-0', scrollHeight, 'overflow-hidden')}>
          <ScrollArea size="full">
            <div className={cn(
              'flex gap-1',
              isInline ? 'px-3 pt-1 pb-2' : 'px-3 pt-2 pb-4',
              isCompact
                ? 'flex-row items-center justify-center'
                : 'flex-col'
            )}>
              {renderBodyContent()}
            </div>
          </ScrollArea>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-hidden">
          <ScrollArea size="full">
            <div className={cn(
              'flex gap-1',
              isInline ? 'px-3 pt-1 pb-2' : footer ? 'px-3 pt-2 pb-2' : 'px-3 pt-2 pb-4',
              isCompact
                ? 'flex-row items-center justify-center'
                : 'flex-col'
            )}>
              {renderBodyContent()}
            </div>
          </ScrollArea>
        </div>
      )}

      {/* Footer */}
      {footer && (
        <div className="px-3 pb-3 pt-2 border-t border-border text-xs text-muted-foreground">
          {footer}
        </div>
      )}
    </div>
  )
}

InfoCard.displayName = 'InfoCard'

// ============================================
// InfoCardPopover - Header action with popover
// ============================================

export interface InfoCardPopoverProps {
  /** Popover content */
  content: React.ReactNode
  /** Trigger icon (default: Info) */
  children?: React.ReactNode
  /** Side of the popover */
  side?: 'top' | 'right' | 'bottom' | 'left'
}

/**
 * InfoCardPopover - Info button that opens a popover
 *
 * @example
 * ```tsx
 * <InfoCard
 *   header="Netto"
 *   value="24,26"
 *   headerAction={
 *     <InfoCardPopover content={
 *       <div>
 *         <p>RG: 1.15</p>
 *         <p>IN: 12%</p>
 *       </div>
 *     } />
 *   }
 * />
 * ```
 */
function InfoCardPopover({
  content,
  children,
  side = 'top',
}: InfoCardPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5"
        >
          {children || <Info className="h-3 w-3" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent side={side} className="w-auto">
        {content}
      </PopoverContent>
    </Popover>
  )
}

InfoCardPopover.displayName = 'InfoCardPopover'

// ============================================
// InfoCardModal - Header action with modal
// ============================================

export interface InfoCardModalProps {
  /** Modal title */
  title: string
  /** Modal content */
  content: React.ReactNode
  /** Trigger icon (default: Info) */
  children?: React.ReactNode
  /** Modal size */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

/**
 * InfoCardModal - Button that opens a modal dialog
 *
 * @example
 * ```tsx
 * <InfoCard
 *   header="Offen 1/3"
 *   headerAction={
 *     <InfoCardModal
 *       title="Bestellverlauf"
 *       content={<OrderHistoryTable productId={id} />}
 *     >
 *       <Clock className="h-3 w-3" />
 *     </InfoCardModal>
 *   }
 * >
 *   ...
 * </InfoCard>
 * ```
 */
function InfoCardModal({
  title,
  content,
  children,
  size = 'md',
}: InfoCardModalProps) {
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-4xl',
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5"
        >
          {children || <Info className="h-3 w-3" />}
        </Button>
      </DialogTrigger>
      <DialogContent className={sizeClasses[size]}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  )
}

InfoCardModal.displayName = 'InfoCardModal'

// ============================================
// InfoCardGroup - Group cards with shared background
// ============================================

const infoCardGroupVariants = cva(
  'rounded-xl p-3 space-y-2',
  {
    variants: {
      color: {
        default: 'bg-card/50 border border-border',
        primary: 'bg-primary-light border border-primary/30 text-primary-light-foreground',
        success: 'bg-success-light border border-success/30 text-success-light-foreground',
        warning: 'bg-warning-light border border-warning/30 text-warning-light-foreground',
        destructive: 'bg-destructive-light border border-destructive/30 text-destructive-light-foreground',
        muted: 'bg-muted/20 border border-border',
      },
    },
    defaultVariants: {
      color: 'default',
    },
  }
)

export interface InfoCardGroupProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof infoCardGroupVariants> {
  /** Ref to the group element */
  ref?: React.Ref<HTMLDivElement>
  /** Group title */
  title?: string
  /** Icon shown before title */
  icon?: React.ReactNode
  /** Optional action in the header (e.g., button, link) */
  headerAction?: React.ReactNode
  /** Background color theme for the group */
  color?: 'default' | 'primary' | 'success' | 'warning' | 'destructive' | 'muted'
}

/**
 * InfoCardGroup - Container to group related InfoCards
 *
 * Use this to visually group thematically related cards
 * (e.g., all stock-related cards, all price-related cards).
 *
 * @example
 * ```tsx
 * // Stock group with green theme
 * <InfoCardGroup title="Lager" icon={<Warehouse />} color="success">
 *   <InfoCardGrid variant="compact">
 *     <InfoCard header="Verfügbar" value="1.250" color="success" />
 *     <InfoCard header="Rückstand" value="150" color="warning" />
 *     <InfoCard header="Bestellt" value="300" color="primary" />
 *   </InfoCardGrid>
 * </InfoCardGroup>
 *
 * // Price group with blue theme
 * <InfoCardGroup title="Preise" icon={<Euro />} color="primary">
 *   <InfoCardGrid>
 *     <InfoCard header="Netto" value="24,26 €" color="success" highlighted />
 *     <InfoCard header="Brutto" value="35,50 €" />
 *   </InfoCardGrid>
 * </InfoCardGroup>
 *
 * // Orders group with warning theme
 * <InfoCardGroup title="Bestellungen" color="warning">
 *   <InfoCardGrid>
 *     <InfoCard header="Offen 1/2" value="150" color="warning" />
 *     <InfoCard header="Letzte" value="100" color="success" />
 *   </InfoCardGrid>
 * </InfoCardGroup>
 * ```
 */
function InfoCardGroup({
  className,
  title,
  icon,
  headerAction,
  color = 'default',
  children,
  ref,
  ...props
}: InfoCardGroupProps) {
  return (
    <div
      ref={ref}
      className={cn(infoCardGroupVariants({ color }), className)}
      {...props}
    >
      {/* Group Header */}
      {(title || icon || headerAction) && (
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            {icon && (
              <span className="text-muted-foreground">{icon}</span>
            )}
            {title && (
              <span className="text-sm font-semibold">{title}</span>
            )}
          </div>
          {headerAction && (
            <div className="flex-shrink-0">{headerAction}</div>
          )}
        </div>
      )}
      {/* Group Content */}
      {children}
    </div>
  )
}

InfoCardGroup.displayName = 'InfoCardGroup'

// ============================================
// Exports
// ============================================

export {
  InfoCard,
  InfoCardPopover,
  InfoCardModal,
  InfoCardGroup,
  infoCardVariants,
  valueColorVariants,
  infoCardGroupVariants,
}
