/**
 * Status Variant Mappings
 *
 * Consolidated status-to-variant mappings for DataGrid StatusBadge columns.
 * Use these configurations with createStatusVariantMapper() for consistent styling.
 */

// =============================================================================
// Types
// =============================================================================

export type BadgeVariant = 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'outline'

export interface StatusConfig {
  /** Map from status value to variant */
  variants: Record<string, BadgeVariant>
  /** Optional: Map from raw status code to display label */
  labels?: Record<string, string>
  /** Default variant if status not found */
  defaultVariant?: BadgeVariant
}

// =============================================================================
// Status Configurations
// =============================================================================

/**
 * Order Position Status (e.g., Geliefert, Offen, Storniert)
 */
export const POSITION_STATUS_CONFIG: StatusConfig = {
  variants: {
    geliefert: 'success',
    versendet: 'success',
    offen: 'warning',
    bestätigt: 'warning',
    storniert: 'destructive'
  },
  defaultVariant: 'secondary'
}

/**
 * Product Status (mapped from backend codes)
 */
export const PRODUCT_STATUS_CONFIG: StatusConfig = {
  labels: {
    '0': 'Aktiv',
    '1': 'Inaktiv',
    '9': 'Gelöscht'
  },
  variants: {
    Aktiv: 'success',
    Inaktiv: 'warning',
    Gelöscht: 'destructive',
    Verkaufsartikel: 'success',
    'Shop Artikel': 'success',
    'Kein Verkaufsartikel': 'secondary',
    'Shop gesperrt': 'warning',
    TOP: 'info'
  },
  defaultVariant: 'default'
}

/**
 * Contract Approval Status (mapped from backend codes)
 */
export const APPROVAL_STATUS_CONFIG: StatusConfig = {
  labels: {
    '9': 'Freigegeben',
    '2': 'Manuell',
    '3': 'Gesperrt für Kommission'
  },
  variants: {
    Offen: 'secondary',
    'Gesperrt für Kommission': 'warning',
    Freigegeben: 'success',
    Manuell: 'info',
    'Offene Fakturen': 'warning',
    Fakturiert: 'default'
  },
  defaultVariant: 'default'
}

/**
 * Spiral Offer Status
 */
export const OFFER_STATUS_CONFIG: StatusConfig = {
  variants: {
    Offen: 'info',
    Angenommen: 'success',
    Abgelehnt: 'destructive',
    Abgelaufen: 'destructive',
    Storniert: 'destructive',
    'Teilweise angenommen': 'warning',
    Unbekannt: 'secondary'
  },
  defaultVariant: 'default'
}

/**
 * Spiral Offer Position Status
 */
export const OFFER_POSITION_STATUS_CONFIG: StatusConfig = {
  variants: {
    Aktiv: 'success',
    Storniert: 'destructive'
  },
  defaultVariant: 'success'
}

/**
 * Entity Status (generic active/inactive/deleted)
 */
export const ENTITY_STATUS_CONFIG: StatusConfig = {
  variants: {
    Aktiv: 'success',
    Inaktiv: 'warning',
    Gelöscht: 'destructive',
    Gesperrt: 'destructive'
  },
  defaultVariant: 'secondary'
}

/**
 * Campaign Flag Status
 */
export const CAMPAIGN_FLAG_CONFIG: StatusConfig = {
  variants: {
    Unbearbeitet: 'default',
    Markiert: 'warning',
    Konvertiert: 'success',
    Termin: 'secondary',
    'Kein Potenzial': 'destructive',
    Offen: 'default'
  },
  defaultVariant: 'default'
}

/**
 * Purchase/Order Type Status
 */
export const PURCHASE_TYPE_CONFIG: StatusConfig = {
  variants: {
    Artikel: 'default',
    Product: 'default',
    Variante: 'info',
    Set: 'secondary'
  },
  defaultVariant: 'outline'
}

/**
 * Origin Status
 */
export const ORIGIN_CONFIG: StatusConfig = {
  variants: {
    Auftrag: 'success',
    Contract: 'success',
    Angebot: 'warning',
    Offer: 'warning'
  },
  defaultVariant: 'secondary'
}

/**
 * Reporting Flag Status (used in reporting/campaign grids)
 * Different from CAMPAIGN_FLAG_CONFIG - includes more detailed appointment statuses
 */
export const REPORTING_FLAG_CONFIG: StatusConfig = {
  variants: {
    Konvertiert: 'success',
    'Termin stattgefunden': 'success',
    Markiert: 'info',
    Termin: 'info',
    'Termin offen': 'warning',
    Offen: 'warning',
    'Kein Potenzial': 'destructive',
    Unbearbeitet: 'destructive'
  },
  defaultVariant: 'warning'
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Creates a status variant mapper function from a StatusConfig.
 *
 * @example
 * const getPositionVariant = createStatusVariantMapper(POSITION_STATUS_CONFIG)
 * getPositionVariant('Geliefert') // 'success'
 * getPositionVariant('Unknown') // 'secondary' (default)
 *
 * @example
 * // With labels for code-to-label mapping
 * const getApprovalVariant = createStatusVariantMapper(APPROVAL_STATUS_CONFIG, true)
 * getApprovalVariant('0') // Returns 'secondary' (maps '0' -> 'Offen' -> 'secondary')
 */
export function createStatusVariantMapper(
  config: StatusConfig,
  useLabelLookup: boolean = false
): (status: string) => BadgeVariant {
  return (status: string): BadgeVariant => {
    // If using label lookup and labels exist, map the raw status to a label first
    let lookupKey = status
    if (useLabelLookup && config.labels) {
      lookupKey = config.labels[status] ?? status
    }

    // Try case-insensitive lookup
    const lowerKey = lookupKey.toLowerCase()
    for (const [key, variant] of Object.entries(config.variants)) {
      if (key.toLowerCase() === lowerKey || lowerKey.includes(key.toLowerCase())) {
        return variant
      }
    }

    return config.defaultVariant ?? 'default'
  }
}

/**
 * Creates a status label mapper function from a StatusConfig.
 *
 * @example
 * const getApprovalLabel = createStatusLabelMapper(APPROVAL_STATUS_CONFIG)
 * getApprovalLabel('0') // 'Offen'
 * getApprovalLabel('Unknown') // 'Unknown' (passthrough)
 */
export function createStatusLabelMapper(config: StatusConfig): (status: string) => string {
  return (status: string): string => {
    if (config.labels) {
      return config.labels[status] ?? status
    }
    return status
  }
}

// =============================================================================
// Pre-built Mappers (for convenience)
// =============================================================================

/** Get variant for order position status */
export const getPositionStatusVariant = createStatusVariantMapper(POSITION_STATUS_CONFIG)

/** Get variant for product status (with label mapping) */
export const getProductStatusVariant = createStatusVariantMapper(PRODUCT_STATUS_CONFIG, true)

/** Get label for product status */
export const getProductStatusLabel = createStatusLabelMapper(PRODUCT_STATUS_CONFIG)

/** Get variant for approval status (with label mapping) */
export const getApprovalStatusVariant = createStatusVariantMapper(APPROVAL_STATUS_CONFIG, true)

/** Get label for approval status */
export const getApprovalStatusLabel = createStatusLabelMapper(APPROVAL_STATUS_CONFIG)

/** Get variant for offer status */
export const getOfferStatusVariant = createStatusVariantMapper(OFFER_STATUS_CONFIG)

/** Get variant for offer position status */
export const getOfferPositionStatusVariant = createStatusVariantMapper(OFFER_POSITION_STATUS_CONFIG)

/** Get variant for entity status */
export const getEntityStatusVariant = createStatusVariantMapper(ENTITY_STATUS_CONFIG)

/** Get variant for campaign flag status */
export const getCampaignFlagVariant = createStatusVariantMapper(CAMPAIGN_FLAG_CONFIG)

/** Get variant for reporting flag status (with extended appointment statuses) */
export const getReportingFlagVariant = createStatusVariantMapper(REPORTING_FLAG_CONFIG)
