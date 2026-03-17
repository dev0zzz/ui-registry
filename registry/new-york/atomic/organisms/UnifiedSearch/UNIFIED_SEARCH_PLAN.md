# UnifiedSearch Organism - Implementierungsplan

## Übersicht

UnifiedSearch ist das zentrale Such-System der Anwendung. Es ermöglicht die Suche über **14 Entity-Typen** mit Autocomplete, Filter-Chips, Keyboard-Navigation und AG Grid Integration.

---

## 🔴 Legacy-Analyse: Kritische Probleme

Die bestehende Legacy-UnifiedSearch (`src/components/shared/unifiedSearch/`) hat folgende Probleme:

| Problem                 | Details                                      | Impact                           |
| ----------------------- | -------------------------------------------- | -------------------------------- |
| **Überdimensioniert**   | 698 Zeilen in `UnifiedSearch.tsx`            | Schwer wartbar                   |
| **useEffect-Hölle**     | 14+ useEffects für State-Synchronisation     | Race Conditions, schwer debugbar |
| **Monster-Handler**     | 159-Zeilen `handleKeyDown` Funktion          | Unmöglich zu testen              |
| **setTimeout(0) Hacks** | Race Conditions werden mit Timeouts "gelöst" | Fragil, unzuverlässig            |
| **Kein Caching**        | Jeder Tastendruck = 14 API Calls             | Performance-Problem              |
| **Stille Fehler**       | Errors werden geschluckt, nicht geloggt      | Debugging-Alptraum               |
| **Tight Coupling**      | Grid-Logik direkt in UI-Komponente           | Keine Wiederverwendung           |

### Legacy-Code Beispiele (was wir NICHT wiederholen)

```typescript
// ❌ ALT: 159-Zeilen handleKeyDown mit if/else-Wahnsinn
const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'ArrowDown') {
    if (isOpen) {
      if (searchTabIndex === 'freeText') {
        if (hasTableSearchItems) {
          // 150 weitere Zeilen...
        }
      }
    }
  }
}

// ❌ ALT: setTimeout(0) für Race Conditions
setTimeout(() => {
  setSearchText('')
  setIsOpen(false)
}, 0)

// ❌ ALT: 14 parallele useEffects
useEffect(() => {
  syncFilters()
}, [filters])
useEffect(() => {
  syncGrid()
}, [gridApi])
useEffect(() => {
  syncUrl()
}, [router])
// ... 11 weitere
```

### Was wir BESSER machen

| Legacy             | Neu                          |
| ------------------ | ---------------------------- |
| 14 useEffects      | 3 spezialisierte Hooks       |
| 159-Zeilen Handler | State Machine Pattern        |
| setTimeout(0)      | AbortController + Request ID |
| Kein Caching       | TanStack Query               |
| Monolithisch       | Composable Molecules         |

```
┌─────────────────────────────────────────────────────────────────┐
│  UNIFIED SEARCH                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  SearchBar                                               │    │
│  │  ├── Input (mit Icons)                                  │    │
│  │  ├── SearchChips (aktive Filter)                        │    │
│  │  └── Kbd (⌘K Shortcut)                                  │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  SearchResults (Dropdown)                                │    │
│  │  ├── SearchResultGroup (pro Entity-Typ)                 │    │
│  │  │   ├── SearchResultItem                               │    │
│  │  │   ├── SearchResultItem                               │    │
│  │  │   └── ...                                            │    │
│  │  ├── SearchResultGroup                                  │    │
│  │  │   └── ...                                            │    │
│  │  ├── FreeTextOption                                     │    │
│  │  └── TableSearchOption                                  │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ Architektur-Entscheidung: Provider + 3 Modes

### Warum Context Provider?

- ⌘K Shortcut muss **global** funktionieren (Sidebar, jede Page)
- State kann zwischen Modes geteilt werden
- Cleaner API für Consumers

### Die 3 Display-Modes

```
                    ┌─────────────────────────────────────────┐
                    │           UnifiedSearchProvider         │
                    │  (Global ⌘K Handler, Shared State)      │
                    └──────────────┬──────────────────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │                         │                         │
         ▼                         ▼                         ▼
  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐
  │ UnifiedSearch│        │ UnifiedSearch│        │ UnifiedSearch│
  │   (Inline)   │        │   (Popover)  │        │  (Command)   │
  │              │        │              │        │              │
  │ Grid Toolbar │        │   Sidebar    │        │    ⌘K/Ctrl+K │
  │ Detail Page  │        │  (collapsed) │        │    Dialog    │
  └──────────────┘        └──────────────┘        └──────────────┘
```

| Mode        | Verwendung                 | Komponente                 |
| ----------- | -------------------------- | -------------------------- |
| **Inline**  | Grid Toolbar, Detail Pages | `<UnifiedSearch />`        |
| **Popover** | Sidebar (collapsed)        | `<UnifiedSearchPopover />` |
| **Command** | ⌘K / Ctrl+K Dialog         | `<UnifiedSearchCommand />` |

---

## ✅ Entscheidungen (Offene Fragen beantwortet)

| Frage                  | Entscheidung      | Begründung                              |
| ---------------------- | ----------------- | --------------------------------------- |
| **Grid Integration**   | Phase 5 (später)  | Core zuerst stabil, dann Grid-Sync      |
| **Wichtigste Presets** | sidebar, customer | Höchste Nutzungsfrequenz                |
| **⌘K Dialog Scope**    | Global            | Beste UX, funktioniert überall          |
| **ADM/IDM Preloading** | Beibehalten       | Performance-kritisch für häufige Suchen |

---

## Status

| Phase                     | Status        | Dateien |
| ------------------------- | ------------- | ------- |
| Planung                   | ✅            | 1       |
| Molecules erstellen       | ✅ (7/7)      | 21      |
| Phase 1: Types & Config   | ✅            | 3       |
| Phase 2: Hooks            | ✅            | 3       |
| Phase 3: Organism         | ✅            | 5       |
| Phase 4: Stories          | ✅            | 1       |
| **Atomic Design Audit**   | ✅            | -       |
| Phase 5: Grid Integration | ⬜ (optional) | 3       |
| Legacy ersetzen           | ⬜            | -       |

---

## ✅ Atomic Design Audit (2025-12-26)

### Audit Ergebnis: **A (Sehr gut)**

Die Komponenten folgen korrekt dem Atomic Design Pattern:

- **Organisms** verwenden nur **Molecules**
- **Molecules** verwenden nur **Atoms**
- Keine direkten HTML-Elemente (`<button>`, `<input>`) wo Atoms existieren

### Verifizierte Komponenten

| Komponente        | Typ      | Verwendet                                                                        | Status |
| ----------------- | -------- | -------------------------------------------------------------------------------- | ------ |
| UnifiedSearch     | Organism | SearchBar, SearchFilterChips, SearchResults, SearchResultGroup, SearchResultItem | ✅     |
| SearchBar         | Molecule | Button, Kbd, Spinner, EntityIcon                                                 | ✅     |
| SearchFilterChips | Molecule | Button, SearchChip                                                               | ✅     |
| SearchResults     | Molecule | ScrollArea, Kbd, Separator, EntityIcon                                           | ✅     |
| SearchResultGroup | Molecule | Badge, Button, Separator                                                         | ✅     |
| SearchResultItem  | Molecule | Badge, Highlight                                                                 | ✅     |
| SearchChip        | Molecule | Button                                                                           | ✅     |
| SearchEmptyState  | Molecule | Button                                                                           | ✅     |

### Behobene Bugs (2025-12-26)

1. **Bug: "Alle entfernen" entfernt nicht alle Chips**
   - **Ursache:** `forEach(removeFilter)` statt `clearFilters()` verwendet
   - **Fix:** `onClearAll={clearFilters}` direkt vom Hook verwenden
   - **Datei:** `UnifiedSearch.tsx` Zeile 256

### Strukturelle Verbesserungen

1. **SearchFilterChips** als eigenes Molecule extrahiert
   - Encapsuliert Filter-Chips + "Alle entfernen" Button
   - Saubere Trennung der Zuständigkeiten

2. **Entity-Indikatoren** in SearchBar integriert
   - Keine Inline-Komponente mehr im Organism
   - Neue Props: `enabledEntities`, `activeFilterTypes`, `compactLabels`

3. **Play Functions** zu allen wichtigen Stories hinzugefügt
   - `TestSearchInput`, `TestKeyboardNavigation`, `TestClearButton`
   - `TestFilterChipRemoval`, `TestClearAllFilters`
   - `TestEntityIndicatorsVisibility`

### ✅ Erstellte Dateien (2025-12-26)

```
organisms/UnifiedSearch/
├── config/
│   ├── types.ts           ✅ Alle TypeScript Interfaces
│   ├── entityConfigs.ts   ✅ 14 Entity-Konfigurationen
│   └── presets.ts         ✅ 10 Presets
├── hooks/
│   ├── useSearchResults.ts      ✅ API Fetching + Debounce
│   ├── useKeyboardNavigation.ts ✅ State Machine Pattern
│   └── useUnifiedSearch.ts      ✅ Combined Hook
├── UnifiedSearch.tsx           ✅ Inline Mode (nur Molecules!)
├── UnifiedSearchPopover.tsx    ✅ Popover Mode
├── UnifiedSearchCommand.tsx    ✅ Command Dialog Mode
├── UnifiedSearchProvider.tsx   ✅ Global ⌘K Context
├── UnifiedSearch.stories.tsx   ✅ Storybook Stories + Play Functions
└── index.ts                    ✅ Exports

molecules/SearchFilterChips/     ✅ NEU (Atomic Design Refactor)
├── SearchFilterChips.tsx        ✅ Filter-Chips + Clear All
├── SearchFilterChips.stories.tsx ✅ 13 Stories
└── index.ts                     ✅ Exports

molecules/SearchBar/             ✅ UPDATED
└── SearchBar.tsx                ✅ + Entity-Indikatoren integriert
```

**Zusätzlich erstellt:**

- `/src/hooks/useDebouncedValue.ts` - Debounce Utility Hook
- `.storybook/preview.ts` - QueryClientProvider Decorator hinzugefügt

---

## Entity-Typen (14)

> **Farben zentral definiert in:** `atoms/EntityIcon/EntityIcon.tsx`
> Alle Molecules verwenden `getEntityColorClasses(entityType)` für konsistente Farbgebung.

| Entity       | Icon          | EntityColor | API                        |
| ------------ | ------------- | ----------- | -------------------------- |
| Customer     | Building      | success     | customerService.search     |
| Product      | Package       | primary     | productService.search      |
| Supplier     | Truck         | violet      | supplierService.search     |
| ADM          | User          | warning     | Preloaded (useGetMyAdmNrs) |
| IDM          | UserCog       | warning     | Preloaded (useGetMyIdmNrs) |
| CompanyGroup | Building2     | secondary   | companyGroupService.search |
| Contact      | Contact       | secondary   | contactService.search      |
| Offer        | FileText      | secondary   | offerService.search        |
| Contract     | ClipboardList | secondary   | contractService.search     |
| Order        | ShoppingCart  | secondary   | orderService.search        |
| Invoice      | Receipt       | secondary   | invoiceService.search      |
| SalesOrder   | FileCheck     | secondary   | salesOrderService.search   |
| DeliveryNote | PackageCheck  | secondary   | deliveryNoteService.search |
| FreeText     | Search        | secondary   | - (lokaler Filter)         |

---

## Benötigte Molecules (6)

### 1. SearchBar

**Pfad:** `molecules/SearchBar/`

**Beschreibung:** Haupt-Eingabefeld mit integrierter Chip-Anzeige

**Atoms verwendet:**

- `Input`
- `Button`
- `Kbd`
- `Tooltip`

**Props:**

```typescript
interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onFocus?: () => void
  onKeyDown?: (e: KeyboardEvent) => void
  placeholder?: string
  isLoading?: boolean
  showShortcut?: boolean
  shortcut?: string
  chips?: ReactNode
  disabled?: boolean
  autoFocus?: boolean
  ref?: React.Ref<HTMLInputElement>
}
```

**Verhalten:**

- Input mit Search-Icon links
- Inline Chips zwischen Icon und Text
- Kbd-Shortcut rechts (⌘K)
- Loading Spinner wenn isLoading
- Clear-Button wenn value vorhanden

**Stories:**

- Default (empty)
- With Value
- With Chips
- Loading State
- With Shortcut
- Disabled
- Focused

---

### 2. SearchChip

**Pfad:** `molecules/SearchChip/`

**Beschreibung:** Filter-Chip für ausgewählte Entities

**Atoms verwendet:**

- `Badge`
- `Button`
- `Avatar` (optional für Bilder)

**Props:**

```typescript
interface SearchChipProps {
  label: string
  entityType: EntityType
  icon?: LucideIcon
  image?: string
  isLocked?: boolean
  onRemove?: () => void
}
```

**Verhalten:**

- Farbkodiert nach Entity-Typ
- Icon oder Bild links
- Label in der Mitte
- X-Button zum Entfernen (wenn nicht locked)
- Locked Chips haben kein X

**Stories:**

- Customer Chip
- Product Chip (with image)
- ADM Chip
- Locked Chip
- All Entity Types
- Removable vs Locked

---

### 3. SearchResultItem

**Pfad:** `molecules/SearchResultItem/`

**Beschreibung:** Einzelnes Suchergebnis in der Dropdown-Liste

**Atoms verwendet:**

- `Avatar`
- `Badge`
- `Highlight` ← NEU! Für Suchbegriff-Hervorhebung

**Props:**

```typescript
interface SearchResultItemProps {
  id: string
  title: string
  subtitle?: string
  description?: string
  image?: string
  icon?: LucideIcon
  entityType: EntityType
  query?: string // Für Highlight-Komponente
  isSelected?: boolean
  onClick?: () => void
}
```

**Verhalten:**

- Hover-State mit bg-accent
- Selected-State (Keyboard Navigation)
- **Text-Highlighting via Highlight Atom** ← Verwendet `atoms/Highlight`
- Icon/Avatar links
- Title + Subtitle + Description
- Entity-Badge rechts

**Beispiel mit Highlight:**

```tsx
<SearchResultItem
  title="Spiral GmbH"
  subtitle="100234"
  description="München"
  query="Spiral"  // Wird an Highlight übergeben
  entityType="customer"
/>

// Intern:
<Highlight text={title} query={query} bold />
<Highlight text={subtitle} query={query} variant="muted" />
```

**Stories:**

- Default
- Selected (keyboard)
- With Image
- With Highlight
- Long Text (truncate)
- All Entity Types

---

### 4. SearchResultGroup

**Pfad:** `molecules/SearchResultGroup/`

**Beschreibung:** Gruppierte Ergebnisse nach Entity-Typ

**Atoms verwendet:**

- `Separator`
- `Badge`

**Props:**

```typescript
interface SearchResultGroupProps {
  entityType: EntityType
  label: string
  icon: LucideIcon
  count: number
  children: ReactNode
  isCollapsible?: boolean
}
```

**Verhalten:**

- Header mit Icon + Label + Count
- Separator nach Header
- Children (SearchResultItems)
- Optional collapsible

**Stories:**

- Default
- With Many Items
- Collapsed
- Empty (hidden)

---

### 5. SearchResults

**Pfad:** `molecules/SearchResults/`

**Beschreibung:** Dropdown-Container für alle Ergebnisse

**Atoms verwendet:**

- `ScrollArea`
- `Popover` (oder Portal)
- `Separator`

**Props:**

```typescript
interface SearchResultsProps {
  isOpen: boolean
  results: GroupedSearchResults
  selectedIndex: number
  onSelect: (item: SearchResult) => void
  onClose: () => void
  showFreeText?: boolean
  showTableSearch?: boolean
  freeTextValue?: string
  onFreeTextSelect?: () => void
  onTableSearchSelect?: (entityType: EntityType) => void
  anchorRef: RefObject<HTMLElement>
  maxHeight?: number
}
```

**Verhalten:**

- Positioned unter SearchBar (Portal)
- ScrollArea mit max-height
- Gruppierte Ergebnisse
- Keyboard Navigation Highlighting
- Free-Text Option am Ende
- Table-Search Optionen

**Stories:**

- Empty State
- With Results
- With Free Text Option
- With Table Search
- Many Results (scroll)
- Single Group
- Multiple Groups

---

### ~~6. FreeTextOption~~ (in SearchResults integriert)

> **Hinweis:** FreeTextOption wird als inline-Komponente im `SearchResults` Molecule implementiert.
> Keine separate Molecule erforderlich.

---

### ~~7. TableSearchOption~~ (in SearchResults integriert)

> **Hinweis:** TableSearchOption wird als inline-Komponente im `SearchResults` Molecule implementiert.
> Keine separate Molecule erforderlich.

---

### 6. SearchEmptyState

**Pfad:** `molecules/SearchEmptyState/`

**Beschreibung:** Anzeige wenn keine Ergebnisse gefunden

**Atoms verwendet:**

- `Button`

**Props:**

```typescript
interface SearchEmptyStateProps {
  query: string
  suggestions?: string[]
  onSuggestionClick?: (suggestion: string) => void
}
```

**Verhalten:**

- "Keine Ergebnisse für {query}"
- Optional: Vorschläge
- Optional: "In Tabelle suchen" Links

**Stories:**

- Default
- With Suggestions
- With Table Links

---

## UnifiedSearch Organism

**Pfad:** `organisms/UnifiedSearch/`

### Dateien

```
organisms/UnifiedSearch/
├── UnifiedSearch.tsx              # Hauptkomponente
├── UnifiedSearchProvider.tsx      # Context für State
├── useUnifiedSearch.ts            # Such-Logik Hook
├── useKeyboardNavigation.ts       # Keyboard Navigation Hook
├── useSearchResults.ts            # Ergebnis-Fetching Hook
├── unifiedSearch.config.ts        # Entity-Konfigurationen
├── unifiedSearch.types.ts         # TypeScript Interfaces
├── UnifiedSearch.stories.tsx      # Storybook Stories
├── index.ts                       # Exports
└── UNIFIED_SEARCH_PLAN.md         # Diese Datei
```

### Grid Integration (Separate Dateien)

```
organisms/UnifiedSearch/
├── grid/
│   ├── useUnifiedSearchForGrid.ts  # Grid-Sync Hook
│   ├── entityColumnMappings.ts     # Spalten-Mappings
│   └── gridPresets.ts              # Vorkonfigurierte Presets
```

---

## Hooks

### 1. useUnifiedSearch

**Hauptlogik-Hook für die Suche**

```typescript
interface UseUnifiedSearchOptions {
  enabledEntities?: EntityType[]
  lockedEntities?: SearchFilter[]
  debounceMs?: number
  minSearchLength?: number
  onSelect?: (filter: SearchFilter) => void
  onFiltersChange?: (filters: SearchFilter[]) => void
}

interface UseUnifiedSearchReturn {
  // State
  searchText: string
  setSearchText: (text: string) => void
  filters: SearchFilter[]
  results: GroupedSearchResults
  isLoading: boolean
  isOpen: boolean

  // Actions
  addFilter: (filter: SearchFilter) => void
  removeFilter: (id: string) => void
  clearFilters: () => void
  openResults: () => void
  closeResults: () => void

  // Refs
  inputRef: RefObject<HTMLInputElement>
}
```

### 2. useKeyboardNavigation

**Keyboard Navigation für Ergebnisse**

```typescript
interface UseKeyboardNavigationOptions {
  results: GroupedSearchResults
  isOpen: boolean
  onSelect: (item: SearchResult) => void
  onClose: () => void
  showFreeText?: boolean
  showTableSearch?: boolean
}

interface UseKeyboardNavigationReturn {
  selectedIndex: number
  handleKeyDown: (e: KeyboardEvent) => void
  resetSelection: () => void
}
```

### 3. useSearchResults

**Async Ergebnis-Fetching mit Debounce**

```typescript
interface UseSearchResultsOptions {
  query: string
  enabledEntities: EntityType[]
  debounceMs?: number
  minLength?: number
}

interface UseSearchResultsReturn {
  results: GroupedSearchResults
  isLoading: boolean
  error: Error | null
}
```

---

## Display Modes

### Mode 1: Inline (Standard)

```tsx
<UnifiedSearch mode='inline' enabledEntities={['customer', 'product', 'supplier']} onSelect={handleSelect} />
```

Zeigt: Volles Input-Feld mit Dropdown darunter

### Mode 2: Popover (Collapsed)

```tsx
<UnifiedSearch mode='popover' enabledEntities={['customer', 'product']} onSelect={handleSelect} />
```

Zeigt: Icon-Button, öffnet Popover mit vollem Search

### Mode 3: Command Dialog (⌘K)

```tsx
<UnifiedSearchCommand
  open={isOpen}
  onOpenChange={setIsOpen}
  enabledEntities={['customer', 'product', 'supplier']}
  onSelect={handleSelect}
/>
```

Zeigt: Zentrierter Dialog (Command-Palette Style)

---

## Presets

Vorkonfigurierte Entity-Kombinationen für häufige Anwendungsfälle:

```typescript
const SEARCH_PRESETS = {
  // Sidebar Quick Search
  sidebar: ['customer', 'product', 'supplier'],

  // Customer-bezogene Suchen
  customer: ['customer', 'adm', 'idm', 'companyGroup'],

  // Produkt-bezogene Suchen
  product: ['product', 'supplier'],

  // Kontakt-Suche
  contact: ['customer', 'adm', 'contact'],

  // Angebote
  offer: ['offer', 'customer', 'adm'],

  // Verträge
  contract: ['contract', 'customer', 'adm'],

  // Verkauf (komplex)
  sales: ['customer', 'product', 'adm', 'idm', 'companyGroup', 'invoice', 'salesOrder', 'deliveryNote'],

  // Bestellungen
  order: ['order', 'supplier'],

  // Nur Lieferanten
  supplier: ['supplier'],

  // Alle Entities
  all: [
    'customer',
    'product',
    'supplier',
    'adm',
    'idm',
    'companyGroup',
    'contact',
    'offer',
    'contract',
    'order',
    'invoice',
    'salesOrder',
    'deliveryNote'
  ]
}
```

---

## Implementierungs-Reihenfolge

### ✅ FERTIG: Molecules (6/6)

1. ✅ SearchChip
2. ✅ SearchResultItem
3. ✅ SearchResultGroup
4. ✅ SearchBar
5. ✅ SearchResults
6. ✅ SearchEmptyState

---

### Phase 1: Types & Config (Foundation) ✅

**Warum zuerst?** Foundation für alle Hooks und Komponenten.

**Dateien:**

```
organisms/UnifiedSearch/
├── config/
│   ├── types.ts           # SearchEntityType, SearchFilter, SearchResult, etc.
│   ├── entityConfigs.ts   # 14 Entity-Konfigurationen
│   └── presets.ts         # 10 Presets (sidebar, customer, etc.)
```

**Kerntypen:**

```typescript
export type SearchEntityType =
  | 'customer'
  | 'product'
  | 'supplier'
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
  | 'freeText'

export interface SearchFilter {
  id: string
  entityType: SearchEntityType
  label: string
  sublabel?: string
  image?: string
  originalData?: unknown
}

export interface SearchResult {
  id: string
  title: string
  subtitle?: string
  description?: string
  image?: string
  entityType: SearchEntityType
}

export type GroupedSearchResults = Partial<Record<SearchEntityType, SearchResult[]>>
```

---

### Phase 2: Hooks (Core Logic) ✅

**Dateien:**

```
organisms/UnifiedSearch/
├── hooks/
│   ├── useSearchResults.ts      # API Fetching mit Debounce
│   ├── useKeyboardNavigation.ts # Arrow/Enter/Escape Handling
│   └── useUnifiedSearch.ts      # Alles zusammen + Filter State
```

**Hook 1: useSearchResults**

- `useDebouncedValue` für Query
- `Promise.allSettled` für parallele API Calls
- `AbortController` für Cancel bei Query-Change
- ADM/IDM: Client-side Filtering von preloaded Data

**Hook 2: useKeyboardNavigation**

- State Machine Pattern (NICHT 159 Zeilen if/else!)
- Index-Berechnung: FreeText(0) → TableSearch(1..N) → Results
- Wrap-around bei Arrow Up/Down

**Hook 3: useUnifiedSearch**

- Kombiniert useSearchResults + useKeyboardNavigation
- Filter State Management
- Controlled/Uncontrolled Mode Support

---

### Phase 3: Organism Komponenten ✅

**Dateien:**

```
organisms/UnifiedSearch/
├── UnifiedSearch.tsx           # Inline Mode (~150 Zeilen)
├── UnifiedSearchPopover.tsx    # Button → Popover (~80 Zeilen)
├── UnifiedSearchCommand.tsx    # ⌘K Dialog Mode (~100 Zeilen)
├── UnifiedSearchProvider.tsx   # Global Context (~80 Zeilen)
└── index.ts
```

---

### Phase 4: Stories ✅

**Datei:** `UnifiedSearch.stories.tsx`

**Stories:**

- Default (Inline Mode)
- All States (initial, no-results, error, no-match)
- With Filters
- With Presets (sidebar, customer, product)
- Popover Mode
- Command Mode (⌘K)
- Interactive Tests (play functions)
- Real-World Examples

---

### Phase 5: Grid Integration (Optional) ⬜

**Dateien:**

```
organisms/UnifiedSearch/
├── grid/
│   ├── useUnifiedSearchForGrid.ts   # Hook für Grid-Sync
│   ├── entityColumnMappings.ts      # Column Mappings pro Entity
│   └── gridPresets.ts               # Grid-spezifische Presets
```

**Wichtig:** Separat von Core, optionale Dependency.

---

### Phase 6: Migration ⬜

1. ⬜ Legacy UnifiedSearch ersetzen
2. ⬜ QuickSearch (Sidebar) migrieren
3. ⬜ Grid-Integrationen migrieren (13+ Grids)

---

## Legacy-Dateien (zu ersetzen)

Nach Fertigstellung werden diese Dateien gelöscht:

```
src/components/shared/unifiedSearch/
├── UnifiedSearch.tsx              → organisms/UnifiedSearch
├── useUnifiedSearch.tsx           → organisms/UnifiedSearch/useUnifiedSearch
├── UnifiedSearchResults.tsx       → molecules/SearchResults
├── unifiedSearch.config.ts        → organisms/UnifiedSearch/config
├── useUnifiedSearchForGrid.tsx    → organisms/UnifiedSearch/grid/
├── entityColumnMappings.ts        → organisms/UnifiedSearch/grid/
├── unifiedSearch.types.ts         → organisms/UnifiedSearch/types
├── gridPresets.ts                 → organisms/UnifiedSearch/grid/
├── UnifiedSearchChip.tsx          → molecules/SearchChip
├── useLockedEntities.tsx          → organisms/UnifiedSearch/
└── index.ts                       → organisms/UnifiedSearch/index
```

---

## Technische Anforderungen

### Alle Molecules müssen:

- React 19 ref-Pattern (kein forwardRef)
- CVA für Variants
- Semantische Farben (bg-primary, text-muted-foreground, etc.)
- Storybook Stories mit play functions
- TypeScript strict

### Performance:

- Debounced Search (300ms default)
- Virtualisierung für lange Listen (optional)
- Memoization für teure Berechnungen
- Preloaded Data für ADM/IDM

### Accessibility:

- ARIA Labels für alle interaktiven Elemente
- Keyboard Navigation (Arrow, Enter, Escape)
- Focus Management
- Screen Reader Support

### Animationen:

- Dropdown: `transition-opacity duration-200`
- Results: `animate-in fade-in-0 zoom-in-95`
- Chips: `animate-in slide-in-from-left-1`

---

## 🎯 UX Best Practices 2025

> Quellen: [Baymard](https://baymard.com/blog/autocomplete-design), [Design Monks](https://www.designmonks.co/blog/search-ux-best-practices)

### Anzahl Vorschläge

- **Desktop:** Max 8-10 Vorschläge pro Gruppe
- **Mobile:** Max 4-8 Vorschläge (weniger Choice Paralysis)
- Implementierung: `maxResultsPerGroup: 5` als Default

### Visuelles Design

- **Suchbegriff hervorheben:** ✅ Bereits via `Highlight` Atom
- **Aktive Zeile:** Background-Shading bei Hover + Keyboard-Navigation
- **Visueller Fokus:** Backdrop-Dimming wenn Dropdown offen (optional)
- **Kein Scrolling in Dropdown:** Natürliche Höhe oder virtualisiert

### Keyboard Navigation

- **Arrow Up/Down:** Navigation durch Ergebnisse ✅
- **Enter:** Auswahl bestätigen ✅
- **Escape:** Dropdown schließen ✅
- **Tab:** Zum nächsten Element (nicht innerhalb Dropdown)
- ✅ Bereits geplant im `useKeyboardNavigation` Hook

### Mobile UX

- **Adequate Spacing:** Min 44px Touch-Target
- **Title Case:** Bessere Lesbarkeit
- **Kein Sticky-Header Konflikt:** Dropdown nicht unter Header

### Performance

- **Debounce:** 300ms ✅ (bereits geplant)
- **Stale-While-Revalidate:** TanStack Query Pattern
- **Cancel on Query Change:** AbortController ✅ (bereits geplant)

---

## 📱 Responsive-Strategie

### Breakpoints (bereits in Molecules)

- Chips: `size` Prop (sm, default, lg)
- SearchBar: `size` Prop
- Labels: Tailwind `hidden lg:inline`

### Was der Organism tut

```tsx
// Responsive Props
<UnifiedSearch
  size='sm' // Kompakt
  showChipsBelow // Chips unter Input (Mobile-freundlich)
  compactLabels // Nur Icons, keine Labels
/>
```

### Sidebar-spezifisch

```tsx
// In Sidebar Component
const { isCollapsed } = useSidebar()

{
  isCollapsed ? <UnifiedSearchPopover preset='sidebar' /> : <UnifiedSearch preset='sidebar' size='sm' />
}
```

### Breakpoint-Tabelle

| Breakpoint      | SearchBar      | Chips          | Labels        | Mode           |
| --------------- | -------------- | -------------- | ------------- | -------------- |
| < 640px (sm)    | size="sm"      | showChipsBelow | compactLabels | Inline/Popover |
| 640-1024px (md) | size="default" | inline         | normal        | Inline         |
| > 1024px (lg)   | size="default" | inline         | full          | Inline         |

---

## ⚠️ Potentielle Probleme & Lösungen

### Problem 1: 14 parallele API Calls

**Legacy-Problem:** Jeder Tastendruck löst bis zu 14 API-Calls gleichzeitig aus.

**Lösung:** `Promise.allSettled` + Priorität + Timeout

```typescript
// Hochfrequente Entities zuerst (customer, product)
// Niedrigfrequente später (deliveryNote, invoice)
const priorityOrder = ['customer', 'product', 'supplier', 'adm', 'idm', ...]

// Promise.allSettled statt Promise.all
// → Ein Fehler bricht nicht alle anderen ab
const results = await Promise.allSettled(
  enabledEntities.map(entity =>
    fetchWithTimeout(entity, query, 5000)
  )
)
```

### Problem 2: Race Conditions bei schnellem Tippen

**Legacy-Problem:** setTimeout(0) Hacks überall.

**Lösung:** AbortController + Request ID

```typescript
const requestIdRef = useRef(0)
const controllerRef = useRef<AbortController>()

const search = async (query: string) => {
  const currentId = ++requestIdRef.current
  controllerRef.current?.abort()
  controllerRef.current = new AbortController()

  const results = await fetchResults(query, controllerRef.current.signal)

  // Nur updaten wenn noch aktuell
  if (currentId === requestIdRef.current) {
    setResults(results)
  }
}
```

### Problem 3: Keyboard Navigation Komplexität

**Legacy-Problem:** 159-Zeilen handleKeyDown mit verschachtelten if/else.

**Lösung:** Flache Index-Berechnung (State Machine Pattern)

```typescript
// Alle Items flach in einem Array
const flatItems = useMemo(
  () =>
    [
      hasFreeText && { type: 'freeText', value: searchText },
      ...tableSearchEntities.map((e) => ({ type: 'tableSearch', entityType: e })),
      ...Object.values(results)
        .flat()
        .map((r) => ({ type: 'result', ...r }))
    ].filter(Boolean),
  [hasFreeText, tableSearchEntities, results, searchText]
)

// Navigation ist dann trivial
const handleArrowDown = () => setIndex((prev) => (prev + 1) % flatItems.length)
const handleArrowUp = () => setIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length)
const handleEnter = () => onSelect(flatItems[selectedIndex])
```

### Problem 4: Controlled vs Uncontrolled Mode

**Legacy-Problem:** Nur controlled mode, komplexe State-Synchronisation.

**Lösung:** Beide Modi unterstützen (wie bei Input)

```typescript
interface UnifiedSearchProps {
  // Uncontrolled
  defaultFilters?: SearchFilter[]

  // Controlled
  filters?: SearchFilter[]
  onFiltersChange?: (filters: SearchFilter[]) => void
}

function useControllableState<T>(controlledValue: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const value = isControlled ? controlledValue : uncontrolledValue

  const setValue = useCallback(
    (newValue: T) => {
      if (!isControlled) setUncontrolledValue(newValue)
      onChange?.(newValue)
    },
    [isControlled, onChange]
  )

  return [value, setValue] as const
}
```

### Problem 5: Grid-Komponente Tight Coupling

**Legacy-Problem:** useUnifiedSearchForGrid hat 401 Zeilen und ist mit UI vermischt.

**Lösung:** Separate Grid-Integration in eigenem Ordner

```
organisms/UnifiedSearch/
├── grid/
│   ├── useUnifiedSearchForGrid.ts   # Nur Grid-Sync Logik
│   ├── entityColumnMappings.ts      # Column Mappings
│   └── gridPresets.ts               # Grid-spezifische Presets
```

- AG Grid ist optionale Dependency
- Core UnifiedSearch kennt Grid nicht
- Grid-Hooks importieren Core-Hooks

---

## Entity-Konfiguration

> **Farben:** Alle Entity-Farben kommen aus `EntityIcon` (`getEntityColorClasses(type)`).
> Die Config enthält KEINE `color`/`bgColor` Properties - diese werden zur Laufzeit abgerufen.

```typescript
interface EntityConfig {
  type: SearchEntityType
  label: string
  labelPlural: string
  // icon, color, bgColor → kommen aus EntityIcon Atom!

  // Search
  searchFn: (query: string) => Promise<SearchResult[]>
  minSearchLength: number
  preloaded?: boolean

  // Display
  getTitle: (item: any) => string
  getSubtitle?: (item: any) => string
  getDescription?: (item: any) => string
  getImage?: (item: any) => string | undefined

  // Navigation
  detailRoute?: (id: string) => string
  tableRoute?: string
  tableColumn?: string
}
```

### Beispiel: Customer Entity

```typescript
import { getEntityIcon, getEntityLabel, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'

const customerConfig: EntityConfig = {
  type: 'customer',
  label: getEntityLabel('customer'), // 'Kunde'
  labelPlural: getEntityPluralLabel('customer'), // 'Kunden'
  // Icon und Farben zur Laufzeit:
  // const Icon = getEntityIcon('customer')       // Building
  // const colors = getEntityColorClasses('customer') // { bg, border, text }

  searchFn: async (query) => {
    const results = await customerService.search(query)
    return results.map((c) => ({
      id: c.id,
      title: c.name,
      subtitle: c.customerNumber,
      description: c.city
    }))
  },
  minSearchLength: 2,

  getTitle: (c) => c.name,
  getSubtitle: (c) => c.customerNumber,
  getDescription: (c) => c.city,

  detailRoute: (id) => `/info/customer/${id}`,
  tableRoute: '/customers',
  tableColumn: 'customerName'
}
```

---

## Entscheidungen

### ✅ Command-Palette Style (⌘K)

Ja, UnifiedSearch unterstützt einen Command-Dialog Mode:

- `⌘K` / `Ctrl+K` öffnet zentrierten Dialog
- Gleiche Funktionalität wie Inline-Mode
- Verwendet Command Atom als Basis

### ✅ Presets für Entity-Kombinationen

Ja, vordefinierte Presets für häufige Anwendungsfälle:

- Vereinfacht die Konfiguration
- Konsistenz über die Anwendung
- Einfach erweiterbar

### ✅ Separate Grid-Integration

Grid-spezifische Logik wird in separatem Ordner gehalten:

- Klare Trennung von Concerns
- Optional importierbar
- Keine Abhängigkeit von AG Grid im Kern

### ✅ Virtualisierung für lange Listen

Optional aktivierbar für Performance:

- Nur rendern was sichtbar ist
- Wichtig bei "All Entities" Preset
- Verwendet @tanstack/react-virtual

---

## Verwendungsbeispiele

### Sidebar (SearchInput Molecule)

```tsx
// molecules/SearchInput/SearchInput.tsx
function SearchInput({ isCollapsed }: SearchInputProps) {
  const [isOpen, setIsOpen] = useState(false)

  // Keyboard Shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  if (isCollapsed) {
    return (
      <Tooltip content='Suche (⌘K)'>
        <Button variant='ghost' size='icon' onClick={() => setIsOpen(true)}>
          <Search className='h-4 w-4' />
        </Button>
      </Tooltip>
    )
  }

  return (
    <>
      <Button variant='outline' className='w-full justify-start' onClick={() => setIsOpen(true)}>
        <Search className='mr-2 h-4 w-4' />
        <span className='text-muted-foreground'>Suchen...</span>
        <Kbd className='ml-auto'>⌘K</Kbd>
      </Button>

      <UnifiedSearchCommand open={isOpen} onOpenChange={setIsOpen} preset='sidebar' />
    </>
  )
}
```

### Kunden-Seite (Inline)

```tsx
function CustomerPage() {
  const [filters, setFilters] = useState<SearchFilter[]>([])

  return (
    <UnifiedSearch
      mode='inline'
      preset='customer'
      filters={filters}
      onFiltersChange={setFilters}
      placeholder='Kunden suchen...'
    />
  )
}
```

### Grid mit Sync

```tsx
function CustomerGrid() {
  const gridRef = useRef<AgGridReact>(null)

  const { filters, setFilters, syncToGrid } = useUnifiedSearchForGrid({
    gridRef,
    preset: 'customer',
  })

  return (
    <>
      <UnifiedSearch
        mode="inline"
        preset="customer"
        filters={filters}
        onFiltersChange={(newFilters) => {
          setFilters(newFilters)
          syncToGrid(newFilters)
        }}
      />
      <AgGridReact ref={gridRef} ... />
    </>
  )
}
```

---

## Abhängigkeiten

### Benötigte Atoms (alle vorhanden ✅)

- Input
- Button
- Badge
- Avatar
- Tooltip
- Kbd
- ScrollArea
- Popover
- Command
- Dialog
- Separator
- Spinner
- **Highlight** ← NEU! Für Suchbegriff-Hervorhebung in Ergebnissen

### 🎉 NEU: Highlight Atom verfügbar!

Das **Highlight Atom** (`atoms/Highlight/`) wurde speziell für UnifiedSearch erstellt:

```tsx
import { Highlight } from '@/components/atomic/atoms/Highlight'

// Verwendung in SearchResultItem:
;<Highlight
  text='Spiral GmbH München'
  query='Spiral'
  variant='default' // oder success, warning, destructive
  bold
/>
```

**Features:**

- Case-insensitive Matching (Standard)
- Multiple Matches werden alle hervorgehoben
- Regex-sichere Suche (Sonderzeichen werden escaped)
- Semantic Color Variants (default, success, warning, destructive, muted, outline)
- Bold Option für wichtige Treffer

### Externe Dependencies

- `@tanstack/react-query` - Data Fetching
- `@tanstack/react-virtual` - Virtualisierung (optional)
- `use-debounce` - Debounced Search
- `lucide-react` - Icons

---

## Metriken & Erfolgskriterien

### Code-Qualität

| Metrik               | Legacy | Ziel         |
| -------------------- | ------ | ------------ |
| Zeilen in Hauptdatei | 698    | < 200        |
| useEffects           | 14+    | 0 (in Hooks) |
| handleKeyDown Zeilen | 159    | < 30         |
| setTimeout(0) Hacks  | 5+     | 0            |

### Funktionalität

- [ ] 0 Importe von `@heroui/react` in UnifiedSearch
- [ ] Alle 14 Entity-Typen funktionsfähig
- [ ] Keyboard Navigation vollständig (Arrow, Enter, Escape, Tab)
- [ ] ⌘K / Ctrl+K global funktioniert
- [ ] Controlled & Uncontrolled Mode
- [ ] Alle 10 Presets funktionieren

### Performance

| Metrik                 | Ziel               |
| ---------------------- | ------------------ |
| Debounce               | 300ms              |
| API Response           | < 100ms pro Entity |
| Bundle Size (Core)     | < 30KB             |
| Bundle Size (mit Grid) | < 50KB             |

### Storybook

- [ ] 100% Coverage aller Varianten
- [ ] Interactive Tests (play functions)
- [ ] Real-World Examples
- [ ] Accessibility Tests

---

## Nächster Schritt

**Phase 1-4 + Atomic Design Audit abgeschlossen!** ✅

### ✅ Abgeschlossene Verbesserungen (2025-12-26)

**Gap 1: SearchResults Integration** ✅

- `renderResultGroups` Funktion implementiert
- `SearchResultGroup` und `SearchResultItem` werden korrekt gerendert
- Flache Index-Berechnung für Keyboard Navigation

**Gap 2: Chips unter Input** ✅

- Chips werden IMMER unter dem Input angezeigt (nicht inline)
- Sauberes, übersichtliches Layout
- `showChipsBelow` Prop entfernt - Chips immer below ist der Standard

**Gap 3: Entity-Indikatoren** ✅

- Entity-Indikatoren jetzt direkt in `SearchBar.tsx` integriert (nicht als separate Komponente)
- Neue Props: `enabledEntities`, `activeFilterTypes`, `compactLabels`
- Icons + Labels zeigen durchsuchbare Entities
- Indikatoren verschwinden wenn Entity als Filter aktiv

**Gap 4: Atomic Design Refactor** ✅

- `SearchFilterChips` als eigenes Molecule extrahiert
- UnifiedSearch verwendet jetzt NUR Molecules (keine direkten HTML-Elemente)
- Entity-Indikator-Logik in SearchBar integriert (kein Inline-Component)

**Gap 5: Play Functions** ✅

- 6 Interactive Tests hinzugefügt
- Keyboard Navigation, Filter Removal, Clear All, Entity Indicators

**Weitere Verbesserungen:**

- `showShortcut` Default jetzt `true` (Shortcut immer sichtbar)
- OS-Erkennung: Windows zeigt `Ctrl+K`, Mac zeigt `⌘K`
- Auto-Compact: Bei mehr als 4 Entity-Indikatoren werden nur Icons angezeigt
- Bug Fix: "Alle entfernen" verwendet jetzt `clearFilters()` statt forEach

**Neue Storybook Stories (Phase 4):**

- `WithMultipleFilters` - Mehrere Filter-Chips
- `WithEntityIndicators` - Entity-Typ Anzeige
- `EntityIndicatorsCompact` - Nur Icons
- `EntityIndicatorsWithFilters` - Dynamisches Ausblenden
- `FiltersWithEntityIndicators` - Kombination Filter + Indikatoren
- `SearchResultsDemo` - Anleitung für Suchergebnisse
- `AllEntityTypesInResults` - Vollständige Entity-Übersicht
- 6 Test-Stories mit Play Functions

### Verbleibende Aufgaben:

1. **Phase 5: Grid Integration** (optional)
   - `grid/useUnifiedSearchForGrid.ts`
   - `grid/entityColumnMappings.ts`
   - `grid/gridPresets.ts`

2. **Phase 6: Legacy Migration**
   - Legacy UnifiedSearch ersetzen
   - QuickSearch (Sidebar) migrieren
   - Grid-Integrationen migrieren (13+ Grids)

### Bekannte offene Punkte:

- [x] Storybook Fehler beheben (TanStack Query Context) - QueryClientProvider hinzugefügt
- [x] Interactive Tests (play functions) für Stories hinzufügen ✅
- [x] Atomic Design Audit durchführen ✅
- [x] Bug "Alle entfernen" beheben ✅
- [ ] Real-World Integration testen
- [ ] SearchEmptyState in SearchResults integrieren (optional)
