// NOTE: ProductDetailPage was moved to src/app/info/product/[id]/ProductDetailContent.tsx
export {
  ProductDetailTemplate,
  productDetailTemplateVariants,
  type ProductDetailTemplateProps
} from './ProductDetailTemplate'

// Config types for the grouped props API
export type {
  BrowserNavigationConfig,
  EntityNavigationConfig,
  SearchConfig,
  HeroConfig,
  ProductIdentityConfig,
  SidebarConfig,
  TabsConfig,
  StylingConfig,
  ProductQuickInfoItem
} from './types'

// Re-export Product Tabs from new location for backwards compatibility
export {
  ProductSetsTab,
  type ProductSetsTabProps,
  ProductVariantsTab,
  type ProductVariantsTabProps,
  ProductNotSoldTab,
  type ProductNotSoldTabProps
} from '@/components/atomic/organisms/ProductTabs'

export {
  mapStatusProps,
  buildTabs,
  sanitizeProductId,
  formatProductId,
  getImageUrl,
  calculateRoa,
  getRoaColor,
  formatGermanNumber,
  parseGermanNumber,
  formatThousands,
  formatCurrency,
  stripHtml
} from './utils/mapProductData'
