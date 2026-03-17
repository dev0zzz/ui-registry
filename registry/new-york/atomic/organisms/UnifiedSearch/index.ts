// Components
export { UnifiedSearch, unifiedSearchVariants } from './UnifiedSearch'
export { UnifiedSearchPopover } from './UnifiedSearchPopover'
export { UnifiedSearchCommand } from './UnifiedSearchCommand'
export { UnifiedSearchProvider, useUnifiedSearchContext, useUnifiedSearchContextSafe } from './UnifiedSearchProvider'

// Hooks
export { useUnifiedSearch } from './hooks/useUnifiedSearch'
export { useSearchResults } from './hooks/useSearchResults'
export { useKeyboardNavigation, getFlatIndexForResult, isItemSelected } from './hooks/useKeyboardNavigation'

// Config
export {
  ENTITY_CONFIGS,
  getEntityConfig,
  getEntityConfigs,
  getSearchableEntityTypes,
  getPreloadedEntityTypes
} from './config/entityConfigs'

export { SEARCH_PRESETS, getPreset, getPresetEntities, getPresetIds, hasPreset } from './config/presets'

export {
  GRID_SEARCH_PRESETS,
  getGridSearchPreset,
  type GridSearchPreset,
  type GridSearchPresetName
} from './config/gridSearchPresets'

export {
  DEFAULT_ENTITY_MAPPINGS,
  getEntityColumnMapping,
  type EntityColumnMapping
} from './config/entityColumnMappings'

// Types
export type {
  SearchEntityType,
  SearchFilter,
  SearchResult,
  GroupedSearchResults,
  EntityConfig,
  SearchPreset,
  UnifiedSearchState,
  UnifiedSearchMode,
  UnifiedSearchProps,
  UseSearchResultsReturn,
  UseKeyboardNavigationReturn,
  UseUnifiedSearchReturn,
  FlatNavigationItem
} from './config/types'
