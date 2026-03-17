# Sidebar Rebuild - Vollständige Analyse

> **Stand:** 2025-12-27
> **Ziel:** Legacy Sidebar durch Atomic Design Sidebar ersetzen

---

## Atomic Design Hierarchie (STRIKT einhalten!)

```
┌─────────────────────────────────────────────────────────────────────┐
│                         SIDEBAR ORGANISM                             │
│                                                                      │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                  ORGANISMS + MOLECULES                       │  │
│   │                                                              │  │
│   │  UnifiedSearch (Organism - WIEDERVERWENDEN!)                 │  │
│   │  ─────────────────────────────────────────                   │  │
│   │  SidebarLogo    ThemeToggle    UserInfo    UserMenu          │  │
│   │  HealthCheck    NotificationBell    SidebarSection           │  │
│   └──────────────────────────────────────────────────────────────┘  │
│                              ↓                                       │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                       ATOMS ONLY                             │  │
│   │                                                              │  │
│   │  Sidebar*  Button  Avatar  Badge  Drawer  Dialog  Tooltip    │  │
│   │  ScrollArea  DropdownMenu  Separator  Popover  ...           │  │
│   └──────────────────────────────────────────────────────────────┘  │
│                              ↓                                       │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                    ui/ (shadcn base)                         │  │
│   │                   ⚠️ NIEMALS DIREKT IMPORTIEREN!             │  │
│   └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘

REGELN:
• Organisms können Organisms + Molecules + Atoms verwenden
• Molecules können NUR Atoms verwenden
• Atoms wrappen ui/ Komponenten
• ui/ wird NIEMALS direkt importiert (außer in Atoms)
```

---

## Inhaltsverzeichnis

1. [Executive Summary](#executive-summary)
2. [Legacy Sidebar Analyse](#legacy-sidebar-analyse)
3. [Verfügbare Atomic Komponenten](#verfügbare-atomic-komponenten)
4. [Mapping Legacy → Atomic](#mapping-legacy--atomic)
5. [Noch zu erstellende Molecules](#noch-zu-erstellende-molecules)
6. [Implementierungsplan](#implementierungsplan)
7. [Technische Entscheidungen](#technische-entscheidungen)

---

## Executive Summary

### Was existiert bereits

| Kategorie                           | Anzahl             | Status                       |
| ----------------------------------- | ------------------ | ---------------------------- |
| **Sidebar Atom** (`atoms/Sidebar/`) | 23 Komponenten     | ✅ Wrapped ui/sidebar.tsx    |
| **Andere Atoms**                    | 48+                | ✅ Alle benötigten vorhanden |
| **Search Molecules**                | 7                  | ✅ Alle fertig               |
| **UnifiedSearch Organism**          | 5 Dateien          | ✅ Fertig                    |
| **Sidebar Molecules**               | 1 (SidebarSection) | ⚠️ Mehr benötigt             |

### ⚠️ WICHTIG: Atomic Design Regel

```
┌─────────────────────────────────────────────────────────────┐
│  NIEMALS ui/ Komponenten direkt importieren!                │
│                                                             │
│  ❌ FALSCH: import { Sidebar } from '@/components/ui/sidebar'│
│  ✅ RICHTIG: import { Sidebar } from '@/components/atomic/atoms/Sidebar' │
│                                                             │
│  Hierarchie: Organism → Molecules → Atoms → ui/             │
└─────────────────────────────────────────────────────────────┘
```

### Molecules Status (Stand: 2025-12-27)

| Molecule         | Status    | Atomic Design Check     |
| ---------------- | --------- | ----------------------- |
| SidebarLogo      | ✅ Fertig | ✅ React 19, CVA, Atoms |
| ThemeToggle      | ✅ Fertig | ✅ React 19, CVA, Atoms |
| HealthCheck      | ✅ Fertig | ✅ React 19, CVA, Atoms |
| NotificationBell | ✅ Fertig | ✅ React 19, CVA, Atoms |
| UserInfo         | ✅ Fertig | ✅ React 19, CVA, Atoms |
| UserMenu         | ✅ Fertig | ✅ React 19, CVA, Atoms |
| UserSwitch       | ✅ Fertig | ✅ React 19, CVA, Atoms |

**Alle Molecules fertig!** Bereit für Phase 4: Sidebar Organism

---

## Legacy Sidebar Analyse

### Dateistruktur

```
src/components/layout/
├── Sidebar.tsx                     # 413 Zeilen - Hauptkomponente
├── SidebarMenuItem.tsx             # 44 Zeilen - Einfacher Menüpunkt
├── SidebarDropdownItem.tsx         # 87 Zeilen - Menüpunkt mit Children
├── SidebarIconMenuItem.tsx         # 83 Zeilen - Icon-basierter Menüpunkt
├── SidebarIconDropdownItem.tsx     # 182 Zeilen - Icon + Dropdown
├── SidebarNestedItem.tsx           # 64 Zeilen - Veraltete Komponente
├── SidebarToggle.tsx               # 59 Zeilen - Collapse/Expand Button
├── SidebarDropdownMenu.tsx         # 108 Zeilen - Portal-basiertes Dropdown
├── ThemeSwitcher.tsx               # 48 Zeilen - Dark/Light Toggle
└── sidebar/
    ├── QuickSearch.tsx             # 52 Zeilen - UnifiedSearch Wrapper
    ├── HealthCheck.tsx             # 109 Zeilen - System-Status
    ├── DropdownBase.tsx            # ? - User Dropdown (ohne Switch)
    └── DropdownWithUserSwitch.tsx  # ? - User Dropdown (mit Switch)
```

### Legacy Sidebar.tsx Aufbau

```
┌─────────────────────────────────────┐
│ MOBILE OVERLAY (< xl)               │
│ └── Backdrop (onClick → close)      │
├─────────────────────────────────────┤
│ ASIDE (fixed left)                  │
│                                     │
│ ┌─ Logo Section ─────────────────┐  │
│ │ - Environment Badge (DEV/STAGING)│  │
│ │ - Logo (collapsed/expanded)     │  │
│ └─────────────────────────────────┘  │
│                                     │
│ ┌─ QuickSearch ──────────────────┐  │
│ │ - UnifiedSearch (popoverMode)   │  │
│ └─────────────────────────────────┘  │
│                                     │
│ ┌─ Navigation (scrollable) ──────┐  │
│ │ - Gefiltert nach Permissions    │  │
│ │ - SidebarIconMenuItem           │  │
│ │ - SidebarIconDropdownItem       │  │
│ └─────────────────────────────────┘  │
│                                     │
│ ┌─ Footer (collapsed mode) ──────┐  │
│ │ - Kundenmodus Toggle (Eye)      │  │
│ │ - ThemeSwitcher                 │  │
│ │ - Avatar mit Badge              │  │
│ └─────────────────────────────────┘  │
│                                     │
│ ┌─ Footer (expanded mode) ───────┐  │
│ │ - Avatar + Name + Email         │  │
│ │ - HealthCheck                   │  │
│ │ - Kundenmodus Toggle            │  │
│ │ - ThemeSwitcher                 │  │
│ └─────────────────────────────────┘  │
└─────────────────────────────────────┘

+ Modal (User Switch)
+ Drawer (Notifications)
```

### Legacy Dependencies (zu ersetzen)

```typescript
// HeroUI Komponenten in Legacy
import {
  Avatar, // → atoms/Avatar
  Badge, // → atoms/Badge
  Dropdown, // → SidebarMenuButton + shadcn DropdownMenu
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Modal, // → atoms/Dialog (AlertDialog)
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Spinner, // → atoms/Button (isLoading)
  useDisclosure, // → useState
  Drawer, // → atoms/Drawer oder Sheet
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  Listbox, // → Native ul/li oder ScrollArea
  ListboxItem,
  ListboxSection,
  Link,
  Button, // → atoms/Button
  Tooltip, // → atoms/Tooltip (in SidebarMenuButton integriert)
  Chip // → atoms/Badge
} from '@heroui/react'
```

---

## Verfügbare Atomic Komponenten

### Sidebar Atom (`atoms/Sidebar/`) - 23 Komponenten

> **Import:** `import { ... } from '@/components/atomic/atoms/Sidebar'`
>
> ⚠️ **NIEMALS** `@/components/ui/sidebar` direkt importieren!

| Komponente             | Funktion                   | Für Sidebar verwenden     |
| ---------------------- | -------------------------- | ------------------------- |
| `SidebarProvider`      | Context für Collapse State | ✅ Root-Level             |
| `Sidebar`              | Haupt-Container            | ✅ Ersetzt `<aside>`      |
| `SidebarHeader`        | Header-Bereich             | ✅ Logo + Toggle          |
| `SidebarContent`       | Scrollbarer Bereich        | ✅ Navigation             |
| `SidebarFooter`        | Footer-Bereich             | ✅ User + Buttons         |
| `SidebarGroup`         | Gruppierung                | ✅ Ersetzt Sections       |
| `SidebarGroupLabel`    | Gruppen-Überschrift        | Optional                  |
| `SidebarMenu`          | Menü-Container (`<ul>`)    | ✅ Navigation Items       |
| `SidebarMenuItem`      | Menü-Wrapper (`<li>`)      | ✅ Jeder Menüpunkt        |
| `SidebarMenuButton`    | Klickbarer Button          | ✅ Mit isActive + tooltip |
| `SidebarMenuSub`       | Untermenü                  | ✅ Dropdown Children      |
| `SidebarMenuSubItem`   | Untermenü-Item             | ✅ Dropdown Children      |
| `SidebarMenuSubButton` | Untermenü-Button           | ✅ Mit isActive           |
| `SidebarMenuBadge`     | Badge im Menü              | ✅ Notification Count     |
| `SidebarTrigger`       | Toggle-Button              | ✅ Collapse/Expand        |
| `SidebarRail`          | Resize-Rail                | Optional                  |
| `SidebarInput`         | Such-Input                 | ✅ QuickSearch            |
| `SidebarSeparator`     | Trennlinie                 | ✅ Zwischen Sections      |
| `useSidebar()`         | Context Hook               | ✅ Sidebar State          |
| `SidebarInset`         | Content neben Sidebar      | ✅ Main Content           |

### Atoms (Verfügbar)

| Atom                     | Für Sidebar        | Datei                |
| ------------------------ | ------------------ | -------------------- |
| `Button`                 | Icons, Actions     | ✅ atoms/Button      |
| `Avatar`                 | User-Bild          | ✅ atoms/Avatar      |
| `Badge`                  | Counts, Status     | ✅ atoms/Badge       |
| `Tooltip`                | Collapsed Hints    | In SidebarMenuButton |
| `Separator`              | Trennlinien        | ✅ atoms/Separator   |
| `ScrollArea`             | Scrollbare Listen  | ✅ atoms/ScrollArea  |
| `Sheet`                  | Mobile Sidebar     | ✅ atoms/Sheet       |
| `Drawer`                 | Notifications      | ✅ atoms/Drawer      |
| `Dialog` / `AlertDialog` | Modal Dialoge      | ✅ atoms/AlertDialog |
| `Accordion`              | Collapsible Groups | Optional             |
| `Popover`                | Popups             | ✅ atoms/Popover     |
| `Switch`                 | Toggle             | Optional             |
| `Tabs`                   | Tab Navigation     | Optional             |
| `Command`                | Command Palette    | Optional             |

### Molecules (Vorhanden)

| Molecule            | Status | Verwendung                         |
| ------------------- | ------ | ---------------------------------- |
| `SidebarSection`    | ✅     | Container mit Separator/ScrollArea |
| `SearchBar`         | ✅     | UnifiedSearch Input                |
| `SearchChip`        | ✅     | Filter-Chips                       |
| `SearchResultItem`  | ✅     | Suchergebnisse                     |
| `SearchResultGroup` | ✅     | Gruppierte Ergebnisse              |
| `SearchResults`     | ✅     | Dropdown mit Ergebnissen           |
| `SearchFilterChips` | ✅     | Filter-Chips Container             |
| `SearchEmptyState`  | ✅     | Keine Ergebnisse                   |

### Organisms (Vorhanden)

| Organism               | Status | Verwendung        |
| ---------------------- | ------ | ----------------- |
| `UnifiedSearch`        | ✅     | Inline Mode       |
| `UnifiedSearchPopover` | ✅     | Collapsed Sidebar |
| `UnifiedSearchCommand` | ✅     | ⌘K Dialog         |

### ⚠️ WICHTIG: UnifiedSearch Organism WIEDERVERWENDEN

```
┌─────────────────────────────────────────────────────────────┐
│  UnifiedSearch Organism ist FERTIG und soll verwendet werden! │
│                                                             │
│  ❌ FALSCH: Neue Search-Komponente für Sidebar bauen        │
│  ✅ RICHTIG: UnifiedSearch / UnifiedSearchPopover verwenden │
│                                                             │
│  Falls Features fehlen → als Props/Varianten hinzufügen!    │
└─────────────────────────────────────────────────────────────┘
```

**Sidebar Search Integration:**

```tsx
// Im Sidebar Organism
import { useSidebar } from '@/components/atomic/atoms/Sidebar'
import { UnifiedSearch, UnifiedSearchPopover } from '@/components/atomic/organisms/UnifiedSearch'

function SidebarSearch() {
  const { state } = useSidebar()
  const isCollapsed = state === 'collapsed'

  // Collapsed → Popover Mode (Icon-Button)
  // Expanded → Inline Mode (Volles Input)
  return isCollapsed ? <UnifiedSearchPopover preset='sidebar' /> : <UnifiedSearch preset='sidebar' size='sm' />
}
```

**Fehlende Features → Im Organism ergänzen (NICHT neu bauen):**

- Neue Props in `UnifiedSearch.tsx`
- Neue Presets in `config/presets.ts`
- Neue Varianten für spezielle Sidebar-Anforderungen

---

## Mapping Legacy → Atomic

### Komponenten-Mapping

| Legacy Komponente         | Atomic Ersatz                                                   | Änderungen             |
| ------------------------- | --------------------------------------------------------------- | ---------------------- |
| `Sidebar.tsx` → `<aside>` | `<Sidebar>` + `SidebarProvider`                                 | Komplett neu           |
| `SidebarMenuItem`         | `SidebarMenuItem` + `SidebarMenuButton`                         | shadcn Komponenten     |
| `SidebarDropdownItem`     | ~~Nicht mehr nötig~~                                            | Veraltet               |
| `SidebarIconMenuItem`     | `SidebarMenuButton` (mit isActive, tooltip)                     | Vereinfacht            |
| `SidebarIconDropdownItem` | `SidebarMenuItem` + `SidebarMenuSub`                            | Collapsible Children   |
| `SidebarDropdownMenu`     | ~~Entfällt~~                                                    | Portal-Logik in shadcn |
| `SidebarNestedItem`       | ~~Entfällt~~                                                    | Veraltet               |
| `SidebarToggle`           | `SidebarTrigger`                                                | shadcn Komponente      |
| `QuickSearch`             | `UnifiedSearchPopover` (collapsed) / `UnifiedSearch` (expanded) | ✅ Bereits fertig      |
| `HealthCheck`             | **Neues Molecule** `HealthCheck`                                | Atoms verwenden        |
| `ThemeSwitcher`           | **Neues Molecule** `ThemeToggle`                                | Atoms verwenden        |
| HeroUI Avatar             | `atoms/Avatar`                                                  | shadcn Wrapper         |
| HeroUI Modal              | `atoms/AlertDialog`                                             | shadcn Wrapper         |
| HeroUI Drawer             | `atoms/Drawer`                                                  | shadcn Wrapper         |

### Context-Mapping

| Legacy Context             | Atomic Ersatz           | Details           |
| -------------------------- | ----------------------- | ----------------- |
| `SidebarContext` (eigener) | `useSidebar()` (shadcn) | Direkt verwenden  |
| `isMenuOpen`               | `state === 'expanded'`  | Boolean → String  |
| `handleToggleMenu`         | `toggleSidebar()`       | Identisch         |
| `closeMobileMenu`          | `setOpenMobile(false)`  | Mobile-spezifisch |

---

## Noch zu erstellende Molecules

### 1. SidebarLogo (Priorität: Hoch)

```
molecules/SidebarLogo/
├── SidebarLogo.tsx
├── SidebarLogo.stories.tsx
└── index.ts
```

**Props:**

```typescript
interface SidebarLogoProps {
  collapsed?: boolean
}
```

**Atoms verwendet:**

- `next/image`
- `atoms/Badge` (für DEV/STAGING)

**Features:**

- Collapsed: Nur Icon-Logo (28x28)
- Expanded: Volles Logo mit Text
- Environment Badge (nur DEV/STAGING)
- Dark Mode Support (verschiedene SVGs)

---

### 2. ThemeToggle (Priorität: Hoch)

```
molecules/ThemeToggle/
├── ThemeToggle.tsx
├── ThemeToggle.stories.tsx
└── index.ts
```

**Props:**

```typescript
interface ThemeToggleProps {
  collapsed?: boolean
}
```

**Atoms verwendet:**

- `atoms/Button`
- `atoms/Tooltip`
- Lucide Icons (Sun, Moon)

**Features:**

- Zeigt Sun (light) oder Moon (dark)
- next-themes Integration
- Tooltip im collapsed Mode

---

### 3. UserInfo (Priorität: Hoch)

```
molecules/UserInfo/
├── UserInfo.tsx
├── UserInfo.stories.tsx
└── index.ts
```

**Props:**

```typescript
interface UserInfoProps {
  user: {
    id: string
    name: string
    email: string
    avatar?: string
    initials: string
  }
  collapsed?: boolean
  notificationCount?: number
  isAlternateIdentity?: boolean
}
```

**Atoms verwendet:**

- `atoms/Avatar`
- `atoms/Badge`

**Features:**

- Collapsed: Nur Avatar mit Badge
- Expanded: Avatar + Name + Email
- Notification Badge
- Ring für Alternate Identity

---

### 4. UserMenu (Priorität: Hoch)

```
molecules/UserMenu/
├── UserMenu.tsx
├── UserMenu.stories.tsx
└── index.ts
```

**Props:**

```typescript
interface UserMenuProps {
  user: UserInfoProps['user']
  notificationCount?: number
  showUserSwitch?: boolean
  onLogout: () => void
  onNotificationsClick?: () => void
  onUserSwitchClick?: () => void
}
```

**Atoms verwendet:**

- `UserInfo` (Molecule)
- `atoms/Popover` oder DropdownMenu
- `atoms/Button`
- `atoms/Separator`

**Features:**

- Avatar als Trigger
- Dropdown mit Aktionen
- Gruppierte Menüpunkte

---

### 5. HealthCheck (Priorität: Mittel)

```
molecules/HealthCheck/
├── HealthCheck.tsx
├── HealthCheck.stories.tsx
└── index.ts
```

**Props:**

```typescript
interface HealthCheckProps {
  collapsed?: boolean
}
```

**Atoms verwendet:**

- `atoms/Button`
- `atoms/Badge`
- `atoms/Dialog`
- Lucide Icons

**Features:**

- Farbiger Status-Indikator
- Click öffnet Detail-Dialog
- TanStack Query für Polling

---

### 6. NotificationBell (Priorität: Mittel)

```
molecules/NotificationBell/
├── NotificationBell.tsx
├── NotificationBell.stories.tsx
└── index.ts
```

**Props:**

```typescript
interface NotificationBellProps {
  collapsed?: boolean
}
```

**Atoms verwendet:**

- `atoms/Button`
- `atoms/Badge`
- `atoms/Drawer`
- `atoms/ScrollArea`
- `atoms/Avatar`
- `atoms/Separator`

**Features:**

- Badge mit Unread Count
- Drawer mit gruppierten Notifications
- SignalR Real-time Updates

---

### 7. UserSwitch (Priorität: Niedrig)

```
molecules/UserSwitch/
├── UserSwitch.tsx
├── UserSwitch.stories.tsx
└── index.ts
```

**Props:**

```typescript
interface UserSwitchProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onUserSelect: (userId: string) => void
}
```

**Atoms verwendet:**

- `atoms/Dialog`
- `atoms/Command` oder Search
- `atoms/Avatar`
- `atoms/Button`

**Features:**

- Dialog mit Benutzersuche
- Autocomplete für User
- Aktueller User markiert

---

## Implementierungsplan

### Phase 1: Grundlegende Molecules (Tag 1) ✅ ABGESCHLOSSEN

1. ✅ `SidebarLogo` erstellen
2. ✅ `ThemeToggle` erstellen
3. ✅ `UserInfo` erstellen

### Phase 2: User-Interaktion Molecules (Tag 1-2) ✅ ABGESCHLOSSEN

4. ✅ `UserMenu` erstellen
5. ✅ `HealthCheck` erstellen

### Phase 3: Komplexe Molecules (Tag 2) ✅ ABGESCHLOSSEN

6. ✅ `NotificationBell` erstellen
7. ✅ `UserSwitch` erstellen

### Phase 4: Sidebar Organism (Tag 2-3) ✅ ABGESCHLOSSEN

8. ✅ `Sidebar` Organism erstellen
   - ✅ AppSidebar.tsx (Hauptkomponente)
   - ✅ SidebarNavigation.tsx (Navigation mit Permission-Checks)
   - ✅ SidebarSearch.tsx (UnifiedSearch Integration)
   - ✅ index.ts (Exports)
   - ✅ AppSidebar.stories.tsx (Storybook)

### Phase 5: Stories & Tests (Tag 3)

9. ✅ Storybook Stories für alle Molecules (mit Play Functions)
10. ⬜ Sidebar Organism Stories
11. ⬜ Responsive Tests

### Phase 6: Migration (Tag 4)

12. ⬜ Legacy SidebarContext → shadcn useSidebar
13. ⬜ Sidebar.tsx ersetzen
14. ⬜ Legacy Dateien löschen

---

## Technische Entscheidungen

### ✅ shadcn Sidebar als Basis

Die shadcn Sidebar (`ui/sidebar.tsx`) bietet:

- Collapsible State Management (expanded/collapsed)
- Mobile Sheet Overlay (automatisch)
- Tooltip-Integration (für collapsed Menüitems)
- Keyboard Shortcut (⌘B)
- CSS Variablen für Breiten

### ✅ Context Migration

```typescript
// ALT (Legacy SidebarContext)
const { isMenuOpen, handleToggleMenu, closeMobileMenu } = useSidebar()

// NEU (shadcn useSidebar)
const { state, open, isMobile, openMobile, toggleSidebar } = useSidebar()

// Mapping
isMenuOpen === (state === 'expanded')
handleToggleMenu === toggleSidebar
closeMobileMenu === () => setOpenMobile(false)
```

### ✅ Permission-Checks im Organism

```tsx
// Im Sidebar Organism
const { haveAccess } = useAuthContext()

const visibleRoutes = navigation.filter(
  (route) => !route.hidden && haveAccess(route.neededResource, canReadPermissions)
)

// Molecules erhalten nur gefilterte Daten
{
  visibleRoutes.map((route) => (
    <SidebarMenuItem key={route.path}>
      <SidebarMenuButton asChild isActive={isActive}>
        <Link href={route.path}>...</Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  ))
}
```

### ✅ Responsive Breakpoints

```typescript
// shadcn useIsMobile Hook
const MOBILE_BREAKPOINT = 768 // md

// Legacy verwendet xl (1280px)
// → Beide Systeme können koexistieren
// → Sidebar auf md-xl zeigt collapsed state
// → Sidebar auf < md zeigt Sheet
```

### ✅ Keine HeroUI Komponenten in Molecules

Alle HeroUI Importe werden durch Atoms ersetzt:

- `@heroui/react` Avatar → `atoms/Avatar`
- `@heroui/react` Modal → `atoms/Dialog`
- `@heroui/react` Drawer → `atoms/Drawer`
- `@heroui/react` Tooltip → In `SidebarMenuButton` integriert

---

## Quick Reference

### Verfügbare Hooks

```typescript
// shadcn
import { useSidebar } from '@/components/ui/sidebar'

// Atomic
import { useUnifiedSearch } from '@/components/atomic/organisms/UnifiedSearch'

// Legacy (wird ersetzt)
import { useSidebar } from '@/contexts/SidebarContext'
import { useAuthContext } from '@/contexts/AuthContext'
```

### Import Paths (Neu) - Atomic Design konform

```typescript
// ============================================
// ⚠️ NIEMALS direkt aus ui/ importieren!
// ============================================

// Sidebar Atom (wrapped ui/sidebar.tsx)
import {
  Sidebar,
  SidebarProvider,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarTrigger,
  SidebarSeparator,
  useSidebar
} from '@/components/atomic/atoms/Sidebar'

// Andere Atoms
import { Button } from '@/components/atomic/atoms/Button'
import { Avatar } from '@/components/atomic/atoms/Avatar'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { Drawer } from '@/components/atomic/atoms/Drawer'
import { Dialog } from '@/components/atomic/atoms/Dialog'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { DropdownMenu } from '@/components/atomic/atoms/DropdownMenu'

// Molecules (verwenden NUR Atoms) - ALLE FERTIG!
import { SidebarSection } from '@/components/atomic/molecules/SidebarSection'
import { SearchBar } from '@/components/atomic/molecules/SearchBar'
import { SidebarLogo } from '@/components/atomic/molecules/SidebarLogo'
import { ThemeToggle } from '@/components/atomic/molecules/ThemeToggle'
import { UserInfo } from '@/components/atomic/molecules/UserInfo'
import { UserMenu } from '@/components/atomic/molecules/UserMenu'
import { HealthCheck } from '@/components/atomic/molecules/HealthCheck'
import { NotificationBell } from '@/components/atomic/molecules/NotificationBell'
import { UserSwitch } from '@/components/atomic/molecules/UserSwitch'

// Organisms (verwenden NUR Molecules + Atoms)
import { UnifiedSearch } from '@/components/atomic/organisms/UnifiedSearch'
```

### ❌ FALSCHE Imports (NIEMALS verwenden)

```typescript
// FALSCH - niemals ui/ direkt importieren!
import { Sidebar } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Avatar } from '@heroui/react'
```

---

---

## Best Practices 2025 Audit

### Vergleich: Legacy Sidebar vs. Plan vs. Best Practices

| Kriterium                  | Legacy Sidebar         | Aktueller Plan               | Best Practice 2025            | Status            |
| -------------------------- | ---------------------- | ---------------------------- | ----------------------------- | ----------------- |
| **Component Library**      | HeroUI direkt          | Atoms wrappen shadcn         | shadcn + Atomic Design        | ✅ Plan korrekt   |
| **State Management**       | Eigener SidebarContext | shadcn useSidebar()          | Provider-Consumer Pattern     | ✅ Plan korrekt   |
| **State Persistence**      | localStorage           | Cookie (shadcn default)      | Cookie (SSR-kompatibel)       | ✅ Plan korrekt   |
| **Keyboard Shortcuts**     | ❌ Keine               | ⚠️ Nicht erwähnt             | ⌘B / Ctrl+B                   | ⚠️ Ergänzen       |
| **Mobile Handling**        | Eigene Overlay-Logik   | shadcn Sheet                 | Sheet + Overlay               | ✅ Plan korrekt   |
| **Tooltips (collapsed)**   | ❌ Keine               | SidebarMenuButton integriert | Automatische Tooltips         | ✅ Plan korrekt   |
| **Collapsible Mode**       | slide (translate-x)    | icon (Breite)                | icon-Mode empfohlen           | ✅ Plan korrekt   |
| **Accessibility**          | Basis ARIA             | ⚠️ Nicht erwähnt             | Vollständige ARIA-Labels      | ⚠️ Ergänzen       |
| **Animation**              | CSS transition         | shadcn default               | Hardware-accelerated          | ✅ shadcn handled |
| **Responsive Breakpoints** | xl (1280px)            | md (768px)                   | md (768px) mobile-first       | ✅ Plan korrekt   |
| **Context-Aware Menus**    | ❌ Statisch            | ⚠️ Nicht erwähnt             | Dynamisch basierend auf Route | ⚠️ Optional       |
| **Search Integration**     | QuickSearch wrapper    | UnifiedSearch Organism       | Integrierte Suche             | ✅ Plan korrekt   |

### ✅ Was der Plan RICHTIG macht

1. **Atomic Design Hierarchie**
   - Organism → Molecules → Atoms → ui/
   - Keine direkten ui/ Imports in Molecules/Organisms

2. **shadcn Sidebar als Basis**
   - Cookie-basierte State Persistence (SSR-kompatibel)
   - Keyboard Shortcut (⌘B) bereits integriert
   - Tooltip-Integration für collapsed mode
   - Sheet für Mobile automatisch

3. **UnifiedSearch wiederverwenden**
   - Nicht neu bauen, sondern Organism nutzen
   - Presets für Sidebar-Kontext

4. **Component Composition**
   - Kleine, fokussierte Molecules
   - Klare Verantwortlichkeiten

### ⚠️ Was im Plan ERGÄNZT werden sollte

#### 1. Keyboard Shortcuts dokumentieren

```tsx
// shadcn Sidebar hat bereits ⌘B / Ctrl+B eingebaut!
// In ui/sidebar.tsx:
const SIDEBAR_KEYBOARD_SHORTCUT = 'b'

// Zusätzliche Shortcuts für Sidebar Organism:
// ⌘K → UnifiedSearchCommand öffnen (bereits in UnifiedSearch)
// Escape → Sidebar schließen (Mobile)
```

**Empfehlung:** Im Plan dokumentieren, dass Keyboard Shortcuts out-of-the-box funktionieren.

#### 2. Accessibility (A11y) Checkliste

```tsx
// Bereits in shadcn/Sidebar:
<nav aria-label="Hauptnavigation">
<SidebarMenuButton aria-current={isActive ? 'page' : undefined}>

// Zusätzlich im Organism sicherstellen:
- aria-label für alle Icon-Only Buttons
- aria-expanded für Collapsible Groups
- role="navigation" für Hauptnavigation
- Skip-to-content Link (optional)
```

#### 3. Collapsible Mode Entscheidung

```typescript
// shadcn bietet 3 Modi:
type CollapsibleMode = 'offcanvas' | 'icon' | 'none'

// Empfehlung für SpiralIntranet:
collapsible = 'icon' // ← Desktop: Sidebar collapsed zu Icons
// ← Mobile: Sheet (automatisch)

// NICHT offcanvas - das ist für Sidebars die komplett verschwinden
```

#### 4. Animation Patterns

```css
/* shadcn verwendet bereits optimierte Transitions */
--sidebar-transition: width 0.2s ease-in-out;

/* Legacy verwendet translate-x (weniger smooth) */
/* Plan: shadcn default beibehalten ✅ */
```

### 🔴 Legacy Sidebar Probleme (zur Vermeidung)

| Problem             | Legacy Code                 | Lösung im neuen Plan           |
| ------------------- | --------------------------- | ------------------------------ |
| HeroUI Dependencies | 15+ HeroUI Imports          | Nur Atoms verwenden            |
| Duplizierter Code   | Collapsed/Expanded getrennt | Ein Code, `useSidebar().state` |
| Keine Tooltips      | Collapsed Icons ohne Hint   | SidebarMenuButton tooltip      |
| Eigener Context     | SidebarContext.tsx          | shadcn useSidebar()            |
| CSS Klassen-Chaos   | Viele bedingte Klassen      | shadcn data-attributes         |
| Keine Keyboard Nav  | Nur Maus                    | ⌘B eingebaut                   |

### 📋 Erweiterte Checkliste für Sidebar Organism

```markdown
## Sidebar Organism Checkliste

### Struktur

- [ ] SidebarProvider als Root
- [ ] Sidebar mit collapsible="icon"
- [ ] SidebarHeader für Logo + Toggle
- [ ] SidebarContent für Navigation (scrollable)
- [ ] SidebarFooter für User/Actions (sticky)

### Features

- [ ] useSidebar() für State
- [ ] Keyboard Shortcut (⌘B) - bereits in shadcn
- [ ] Mobile Sheet - bereits in shadcn
- [ ] State Persistence (Cookie) - bereits in shadcn
- [ ] Tooltips (collapsed) - bereits in SidebarMenuButton

### Accessibility

- [ ] aria-label auf Sidebar
- [ ] aria-current="page" auf aktiven Link
- [ ] aria-expanded auf Collapsibles
- [ ] Fokus-Management für Keyboard

### Integration

- [ ] UnifiedSearch / UnifiedSearchPopover
- [ ] Navigation aus routes.tsx
- [ ] Permission-Checks mit haveAccess()
- [ ] Theme Toggle
- [ ] User Menu

### Responsive

- [ ] Mobile: Sheet (< md)
- [ ] Tablet: Collapsed (md - lg)
- [ ] Desktop: Expanded (> lg) oder User-Preference
```

### 🎯 Finale Empfehlungen

1. **Collapsible Mode:** `icon` verwenden (nicht `offcanvas`)
2. **Breakpoints:** md (768px) für Mobile-Umschaltung
3. **State:** Cookie-Persistence von shadcn nutzen
4. **Keyboard:** Nichts extra tun, shadcn hat ⌘B
5. **Animation:** shadcn Defaults beibehalten
6. **ARIA:** Basis von shadcn ausreichend, nur aria-label ergänzen

---

## Nächster Schritt

**Status:** Alle Molecules sind fertig! ✅

**Nächster Schritt: Sidebar Organism erstellen**

```bash
# Sidebar Organism Dateien
src/components/atomic/organisms/Sidebar/
├── Sidebar.tsx              # Hauptkomponente
├── Sidebar.stories.tsx      # Stories
├── SidebarNavigation.tsx    # Navigation mit Permission-Checks
├── SidebarSearch.tsx        # UnifiedSearch Integration
└── index.ts                 # Exports
```

**Sidebar Organism Struktur:**

```tsx
<SidebarProvider>
  <Sidebar collapsible='icon'>
    <SidebarHeader>
      <SidebarLogo />
      <SidebarTrigger />
    </SidebarHeader>

    <SidebarContent>
      <SidebarSearch /> {/* UnifiedSearch / UnifiedSearchPopover */}
      <SidebarNavigation /> {/* routes.tsx + Permission-Checks */}
    </SidebarContent>

    <SidebarFooter>
      <HealthCheck />
      <NotificationBell />
      <ThemeToggle />
      <UserMenu />
    </SidebarFooter>
  </Sidebar>
</SidebarProvider>
```

---

## Quellen

- [shadcn/ui Sidebar Documentation](https://ui.shadcn.com/docs/components/sidebar)
- [Best Sidebar Menu Design Examples 2025](https://www.navbar.gallery/blog/best-side-bar-navigation-menu-design-examples)
- [UX Practices for Sidebar Menu 2025](https://uiuxdesigntrends.com/best-ux-practices-for-sidebar-menu-in-2025/)
- [Dashboard UI Design Guide 2025](https://www.designstudiouiux.com/blog/dashboard-ui-design-guide/)
