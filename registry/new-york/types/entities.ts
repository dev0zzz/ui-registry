/**
 * Entity Types and Mappings
 *
 * Centralized definitions for entity types used across the application.
 * Includes icons, colors, labels, and helper functions.
 */

import {
  Building,
  Building2,
  Briefcase,
  ClipboardList,
  Contact,
  FileCheck,
  FileText,
  Layers,
  Megaphone,
  Package,
  PackageCheck,
  Receipt,
  Search,
  ShoppingCart,
  Tag,
  Truck,
  User,
  UserCog,
  type LucideIcon
} from 'lucide-react'

// ============================================
// Types
// ============================================

export type SearchEntityType =
  | 'customer'
  | 'product'
  | 'supplier'
  | 'family'
  | 'adm'
  | 'idm'
  | 'companyGroup'
  | 'contact'
  | 'offer'
  | 'contract'
  | 'order'
  | 'invoice'
  | 'salesOrder'
  | 'deliveryNote'
  | 'campaign'
  | 'employee'
  | 'pva'
  | 'department'
  | 'supplierArticleNumber'
  | 'productNumber'
  | 'freeText'

export type EntityColor = 'primary' | 'success' | 'warning' | 'violet' | 'secondary'

export interface EntityColorClasses {
  bg: string
  border: string
  text: string
}

// ============================================
// Icon Mappings
// ============================================

export const entityIcons: Record<SearchEntityType, LucideIcon> = {
  customer: Building,
  product: Package,
  supplier: Truck,
  family: Layers,
  adm: User,
  idm: UserCog,
  companyGroup: Building2,
  contact: Contact,
  offer: FileText,
  contract: ClipboardList,
  order: ShoppingCart,
  invoice: Receipt,
  salesOrder: FileCheck,
  deliveryNote: PackageCheck,
  campaign: Megaphone,
  employee: User,
  pva: UserCog,
  department: Briefcase,
  supplierArticleNumber: Tag,
  productNumber: Package,
  freeText: Search
}

// ============================================
// Color Mappings
// ============================================

export const entityColors: Record<SearchEntityType, EntityColor> = {
  product: 'primary',
  customer: 'success',
  supplier: 'violet',
  family: 'primary',
  adm: 'warning',
  idm: 'warning',
  companyGroup: 'secondary',
  contact: 'secondary',
  offer: 'secondary',
  contract: 'secondary',
  order: 'secondary',
  invoice: 'secondary',
  salesOrder: 'secondary',
  deliveryNote: 'secondary',
  campaign: 'warning',
  employee: 'warning',
  pva: 'warning',
  department: 'primary',
  supplierArticleNumber: 'violet',
  productNumber: 'primary',
  freeText: 'secondary'
}

export const entityColorClasses: Record<EntityColor, EntityColorClasses> = {
  primary: {
    bg: 'bg-primary/10',
    border: 'border-primary/30',
    text: 'text-primary dark:text-primary-light-foreground'
  },
  success: {
    bg: 'bg-success/10',
    border: 'border-success/30',
    text: 'text-success dark:text-success-light-foreground'
  },
  warning: {
    bg: 'bg-warning/10',
    border: 'border-warning/30',
    text: 'text-warning dark:text-warning-light-foreground'
  },
  violet: {
    bg: 'bg-violet/10',
    border: 'border-violet/30',
    text: 'text-violet dark:text-violet-light-foreground'
  },
  secondary: {
    bg: 'bg-secondary',
    border: 'border-border',
    text: 'text-secondary-foreground'
  }
}

export const entityColorClassesFilled: Record<EntityColor, EntityColorClasses> = {
  primary: {
    bg: 'bg-primary/20',
    border: 'border-primary/50',
    text: 'text-primary dark:text-primary-light-foreground'
  },
  success: {
    bg: 'bg-success/20',
    border: 'border-success/50',
    text: 'text-success dark:text-success-light-foreground'
  },
  warning: {
    bg: 'bg-warning/20',
    border: 'border-warning/50',
    text: 'text-warning dark:text-warning-light-foreground'
  },
  violet: {
    bg: 'bg-violet/20',
    border: 'border-violet/50',
    text: 'text-violet dark:text-violet-light-foreground'
  },
  secondary: {
    bg: 'bg-muted',
    border: 'border-border',
    text: 'text-foreground'
  }
}

// ============================================
// Label Mappings
// ============================================

export const entityLabels: Record<SearchEntityType, string> = {
  customer: 'Kunde',
  product: 'Artikel',
  supplier: 'Lieferant',
  family: 'Familie',
  adm: 'ADM',
  idm: 'IDM',
  companyGroup: 'Konzern',
  contact: 'Kontakt',
  offer: 'Angebot',
  contract: 'Auftrag',
  order: 'Bestellung',
  invoice: 'Rechnung',
  salesOrder: 'Auftrag',
  deliveryNote: 'Lieferschein',
  campaign: 'Kampagne',
  employee: 'Mitarbeiter',
  pva: 'PVA',
  department: 'Abteilung',
  supplierArticleNumber: 'Lief.-Art.-Nr.',
  productNumber: 'Art.-Nr.',
  freeText: 'Suche'
}

export const entityPluralLabels: Record<SearchEntityType, string> = {
  customer: 'Kunden',
  product: 'Artikel',
  supplier: 'Lieferanten',
  family: 'Familien',
  adm: 'ADMs',
  idm: 'IDMs',
  companyGroup: 'Konzerne',
  contact: 'Kontakte',
  offer: 'Angebote',
  contract: 'Aufträge',
  order: 'Bestellungen',
  invoice: 'Rechnungen',
  salesOrder: 'Aufträge',
  deliveryNote: 'Lieferscheine',
  campaign: 'Kampagnen',
  employee: 'Mitarbeiter',
  pva: 'PVA',
  department: 'Abteilungen',
  supplierArticleNumber: 'Lief.-Art.-Nrn.',
  productNumber: 'Art.-Nrn.',
  freeText: 'Suchen'
}

// ============================================
// All Entity Types Array
// ============================================

export const allEntityTypes: SearchEntityType[] = [
  'customer',
  'product',
  'supplier',
  'family',
  'adm',
  'idm',
  'companyGroup',
  'contact',
  'offer',
  'contract',
  'order',
  'invoice',
  'salesOrder',
  'deliveryNote',
  'campaign',
  'employee',
  'pva',
  'department',
  'supplierArticleNumber',
  'productNumber',
  'freeText'
]

// ============================================
// Helper Functions
// ============================================

export function getEntityColorClasses(entityType: SearchEntityType): EntityColorClasses {
  const color = entityColors[entityType]
  return entityColorClasses[color]
}

export function getEntityIcon(entityType: SearchEntityType): LucideIcon {
  return entityIcons[entityType]
}

export function getEntityLabel(entityType: SearchEntityType): string {
  return entityLabels[entityType]
}

export function getEntityPluralLabel(entityType: SearchEntityType): string {
  return entityPluralLabels[entityType]
}
