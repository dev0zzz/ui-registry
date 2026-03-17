import { TrendingUp, PackageX, Layers, Boxes, type LucideIcon } from 'lucide-react'
import type { ProductDetailsDto } from '@/api/dtos/productDetailsDto'
import type { ProductStatusBadgesProps } from '@/components/atomic/molecules/ProductStatusBadges'
import type { IconTabItem } from '@/components/atomic/molecules/IconTabs'
// Re-export utilities for backward compatibility with existing imports
export {
  formatGermanNumber,
  parseGermanNumber,
  formatThousands,
  formatCurrency,
  calculateRoa
} from '@/utilities/format'
export { getRoaColor } from '@/utilities/roaHelpers'

// ============================================
// Types
// ============================================

export interface ProductQuickInfoItem {
  label: string
  value: React.ReactNode
  onClick?: () => void
}

// ============================================
// Status Props Mapper
// ============================================

/**
 * Map ProductDetailsDto to ProductStatusBadgesProps
 */
export function mapStatusProps(product: ProductDetailsDto): ProductStatusBadgesProps {
  return {
    status: product.status,
    source: product.source,
    shopIndicator: product.shopIndicator,
    purchaseStatus: product.purchaseStatus,
    purchaseBlockReason: product.purchaseBlockReason,
    sellStatus: product.sellStatus,
    sellBlockReason: product.sellBlockReason,
    forCustomerId: product.forCustomerId,
    oldProductId: product.oldProductId,
    newProductId: product.newProductId
  }
}

// ============================================
// Tabs Builder
// ============================================

interface TabConfig {
  id: string
  label: string
  icon?: LucideIcon
  entityType?: 'product' | 'customer' | 'supplier'
  copyValue?: string
}

/**
 * Build tab configuration based on product data
 */
export function buildTabs(product: ProductDetailsDto): IconTabItem[] {
  const tabs: TabConfig[] = [
    {
      id: 'info',
      label: product.id,
      entityType: 'product',
      copyValue: product.id
    },
    {
      id: 'sells',
      label: 'Verkäufe',
      icon: TrendingUp
    },
    {
      id: 'notSold',
      label: 'Nicht Verkauft',
      icon: PackageX
    }
  ]

  // Conditional tabs based on product properties
  if (product.hasVariations) {
    tabs.push({
      id: 'variants',
      label: 'Varianten',
      icon: Layers
    })
  }

  if (product.hasSets) {
    tabs.push({
      id: 'sets',
      label: 'Satzbestandteile',
      icon: Boxes
    })
  }

  return tabs as IconTabItem[]
}

// ============================================
// ID Helpers
// ============================================

/**
 * Sanitize product ID (remove dashes)
 */
export function sanitizeProductId(id: string): string {
  return id.replaceAll('-', '')
}

/**
 * Format product ID for display (add dashes)
 */
export function formatProductId(id: string): string {
  // Format: XXXX-XXX
  if (id.length === 7) {
    return `${id.slice(0, 4)}-${id.slice(4)}`
  }
  return id
}

// ============================================
// Image URL Helper
// ============================================

/**
 * Get full image URL from relative path.
 * Normalizes double slashes in URLs (e.g. from backend returning "https://host//path").
 */
export function getImageUrl(imgUrl: string | undefined, apiUrl: string): string | undefined {
  if (!imgUrl) return undefined
  if (imgUrl.startsWith('http')) return imgUrl.replace(/([^:])\/\/+/g, '$1/')
  return `${apiUrl}${imgUrl}`.replace(/([^:])\/\/+/g, '$1/')
}

// ============================================
// ROA & Formatting Helpers
// ============================================

// All ROA helpers (getRoaColor, getRoaBadgeVariant) are in @/utilities/roaHelpers
// All formatting helpers (formatGermanNumber, etc.) are in @/utilities/format
// calculateRoa is in @/utilities/format

/**
 * Strip HTML tags from a string
 * Returns plain text without any HTML markup
 */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return ''
  // Remove HTML tags and decode entities
  return html
    .replace(/<[^>]*>/g, ' ') // Remove HTML tags
    .replace(/&nbsp;/g, ' ') // Replace nbsp
    .replace(/&amp;/g, '&') // Decode &
    .replace(/&lt;/g, '<') // Decode <
    .replace(/&gt;/g, '>') // Decode >
    .replace(/&quot;/g, '"') // Decode "
    .replace(/&#39;/g, "'") // Decode '
    .replace(/\s+/g, ' ') // Collapse whitespace
    .trim()
}
