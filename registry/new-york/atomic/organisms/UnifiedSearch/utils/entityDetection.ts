/**
 * Entity Detection Utility
 *
 * Detects entity types from user input based on patterns.
 * Used to optimize search by using direct entity filters (fast)
 * instead of full-text search (slow).
 *
 * Pattern Priority:
 * - Product: 7 digits (eindeutig)
 * - Customer: 6 digits (overlaps with Supplier at 6)
 * - ADM: 1-3 digits (overlaps with IDM and Supplier)
 * - IDM: 2 letters (eindeutig)
 * - Supplier: 1-6 digits (broadest, lowest priority)
 */

import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'

// ============================================
// Types
// ============================================

export interface EntityPattern {
  /** Entity type this pattern matches */
  entityType: SearchEntityType
  /** Regex pattern to match input */
  pattern: RegExp
  /** Priority (higher = checked first, wins on conflict) */
  priority: number
  /** Human-readable description */
  description: string
}

export interface DetectedEntity {
  /** Detected entity type */
  entityType: SearchEntityType
  /** The ID/value to use for filtering */
  id: string
  /** Confidence level */
  confidence: 'exact' | 'preferred' | 'fallback'
}

// ============================================
// Entity Patterns
// ============================================

/**
 * Entity ID patterns ordered by priority.
 *
 * Overlap Matrix:
 * | Input Length | Matches                | Decision              |
 * |--------------|------------------------|-----------------------|
 * | 2 letters    | IDM                    | IDM (eindeutig)       |
 * | 1-3 digits   | ADM, Supplier          | Grid-Kontext          |
 * | 4-5 digits   | Supplier               | Supplier (eindeutig)  |
 * | 6 digits     | Customer, Supplier     | Grid-Kontext          |
 * | 7 chars      | Product                | Product (eindeutig)   |
 */
export const ENTITY_PATTERNS: EntityPattern[] = [
  {
    entityType: 'product',
    pattern: /^[A-Z0-9]{2}\d{5}$/i,
    priority: 100,
    description: '7-stellige Artikelnummer (2 alphanumerisch + 5 Ziffern)'
  },
  {
    entityType: 'companyGroup',
    pattern: /^55\d{4}$/,
    priority: 95,
    description: '6-stellige Konzernkundennummer (55xxxx)'
  },
  {
    entityType: 'customer',
    pattern: /^\d{6}$/,
    priority: 90,
    description: '6-stellige Kundennummer'
  },
  {
    entityType: 'family',
    pattern: /^(\d{4}|\d{2,3}\*{1,2}|[A-Z]{2}\d{2}|[A-Z]{2}\*{1,2})$/i,
    priority: 87,
    description: 'Familiennummer (4 Ziffern, 2-3 Ziffern + Wildcard, 2 Buchstaben + 2 Ziffern, oder BR** Wildcard)'
  },
  {
    entityType: 'adm',
    pattern: /^\d{1,3}$/,
    priority: 85,
    description: '1-3-stellige ADM-Nummer (z.B. 25, 47)'
  },
  {
    entityType: 'idm',
    pattern: /^[A-Z]{2}$/i,
    priority: 82,
    description: '2-Buchstaben IDM-Kürzel (z.B. HW, GS, RH)'
  },
  {
    entityType: 'pva',
    pattern: /^[A-Z]{2}$/i,
    priority: 82,
    description: '2-Buchstaben PVA-Kürzel (z.B. HW, GS, RH)'
  },
  {
    entityType: 'supplier',
    pattern: /^\d{1,6}$/,
    priority: 80,
    description: '1-6-stellige Lieferantennummer'
  },
  // Delivery Note: L or LS + numbers
  {
    entityType: 'deliveryNote',
    pattern: /^(L|LS)\d+$/i,
    priority: 78,
    description: 'Lieferscheinnummer (L oder LS + Ziffern)'
  },
  // Sales Order: AU + numbers
  {
    entityType: 'salesOrder',
    pattern: /^AU\d+$/i,
    priority: 77,
    description: 'Auftragsnummer (AU + Ziffern)'
  },
  // Invoice: AR + numbers
  {
    entityType: 'invoice',
    pattern: /^AR\d+$/i,
    priority: 76,
    description: 'Rechnungsnummer (AR + Ziffern)'
  }
]

// ============================================
// Detection Functions
// ============================================

/**
 * Find all entity types that match the input pattern
 */
export function findMatchingPatterns(input: string): EntityPattern[] {
  const trimmed = input.trim()
  if (!trimmed) return []

  // Normalize: strip dashes so formatted article numbers (e.g. "9999-020") are recognized
  const normalized = trimmed.replace(/-/g, '')

  return ENTITY_PATTERNS.filter((p) => p.pattern.test(normalized)).sort((a, b) => b.priority - a.priority)
}

/**
 * Detect the best entity type for an input string.
 *
 * Algorithm:
 * 1. Find all patterns that match the input
 * 2. Filter to only allowed entities (from grid context)
 * 3. If preferredEntity matches, use it
 * 4. Otherwise use highest priority match
 * 5. Return null if no matches
 *
 * @param input - User input string
 * @param allowedEntities - Entities the grid can filter by
 * @param preferredEntity - Grid's preferred entity for overlapping cases
 * @returns Detected entity or null
 */
export function detectEntity(
  input: string,
  allowedEntities: SearchEntityType[],
  preferredEntity?: SearchEntityType
): DetectedEntity | null {
  const trimmed = input.trim().replace(/-/g, '')
  if (!trimmed) return null

  // 1. Find all matching patterns
  const matches = findMatchingPatterns(trimmed)
  if (matches.length === 0) return null

  // 2. Filter to allowed entities
  const allowedMatches = matches.filter((m) => allowedEntities.includes(m.entityType))
  if (allowedMatches.length === 0) return null

  // 3. Get the highest priority match
  const bestMatch = allowedMatches[0]

  // 4. Check if preferred entity should override
  // Only use preferredEntity when it has equal or higher priority than bestMatch
  // This ensures specific patterns (e.g., 55* for companyGroup) are not overridden
  if (preferredEntity && preferredEntity !== bestMatch.entityType) {
    const preferredMatch = allowedMatches.find((m) => m.entityType === preferredEntity)
    // Only prefer if priority is equal or higher (not lower!)
    if (preferredMatch && preferredMatch.priority >= bestMatch.priority) {
      return {
        entityType: preferredMatch.entityType,
        id: trimmed,
        confidence: 'preferred'
      }
    }
  }
  return {
    entityType: bestMatch.entityType,
    id: trimmed,
    confidence: allowedMatches.length === 1 ? 'exact' : 'fallback'
  }
}

/**
 * Check if input could be an entity ID (any pattern matches)
 */
export function couldBeEntityId(input: string): boolean {
  return findMatchingPatterns(input).length > 0
}

/**
 * Get all possible entity types for an input
 */
export function getPossibleEntities(input: string): SearchEntityType[] {
  return findMatchingPatterns(input).map((m) => m.entityType)
}

/**
 * Get pattern description for an entity type
 */
export function getPatternDescription(entityType: SearchEntityType): string | undefined {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === entityType)
  return pattern?.description
}

/**
 * Normalize entity ID (e.g., uppercase IDM codes, remove wildcards from family)
 */
export function normalizeEntityId(entityType: SearchEntityType, id: string): string {
  if (entityType === 'idm' || entityType === 'pva') {
    return id.toUpperCase()
  }
  if (entityType === 'family') {
    // Remove wildcards and uppercase (BR** → BR, br12 → BR12)
    return id.replace(/\*/g, '').toUpperCase()
  }
  return id
}

// ============================================
// Convenience Helper Functions
// ============================================

/**
 * Check if input looks like a product ID.
 * Pattern: 2 alphanumeric + 5 digits (e.g., PR00262, 1234567, GD00123)
 */
export function looksLikeProductId(input: string): boolean {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === 'product')
  return pattern ? pattern.pattern.test(input.trim()) : false
}

/**
 * Check if input looks like a customer ID (6 digits).
 */
export function looksLikeCustomerId(input: string): boolean {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === 'customer')
  return pattern ? pattern.pattern.test(input.trim()) : false
}

/**
 * Check if input looks like a company group ID (55 + 4 digits).
 */
export function looksLikeCompanyGroupId(input: string): boolean {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === 'companyGroup')
  return pattern ? pattern.pattern.test(input.trim()) : false
}

/**
 * Check if input looks like a supplier ID (1-6 digits).
 */
export function looksLikeSupplierId(input: string): boolean {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === 'supplier')
  return pattern ? pattern.pattern.test(input.trim()) : false
}

/**
 * Check if input looks like a delivery note ID (L or LS + numbers).
 */
export function looksLikeDeliveryNoteId(input: string): boolean {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === 'deliveryNote')
  return pattern ? pattern.pattern.test(input.trim()) : false
}

/**
 * Check if input looks like a sales order ID (AU + numbers).
 */
export function looksLikeSalesOrderId(input: string): boolean {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === 'salesOrder')
  return pattern ? pattern.pattern.test(input.trim()) : false
}

/**
 * Check if input looks like an invoice ID (AR + numbers).
 */
export function looksLikeInvoiceId(input: string): boolean {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === 'invoice')
  return pattern ? pattern.pattern.test(input.trim()) : false
}

/**
 * Check if input looks like a family number.
 * Family numbers can be:
 * - 4 digits (e.g., "1234" matches products "1234567", "1234890")
 * - 2 letters + 2 digits (e.g., "BR12" matches products "BR12345", "BR12999")
 */
export function looksLikeFamilyNumber(input: string): boolean {
  const pattern = ENTITY_PATTERNS.find((p) => p.entityType === 'family')
  return pattern ? pattern.pattern.test(input.trim()) : false
}
