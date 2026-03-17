/**
 * Sidebar Organism
 *
 * Complete application sidebar with navigation, search, and user controls.
 */

// ============================================
// Main Component
// ============================================

export { AppSidebar, appSidebarVariants } from './AppSidebar'
export type { AppSidebarProps } from './AppSidebar'

// ============================================
// Sub-Components
// ============================================

export { SidebarSearch } from './SidebarSearch'
export type { SidebarSearchProps } from './SidebarSearch'

export { SidebarNavigation } from './SidebarNavigation'
export type { SidebarNavigationProps } from './SidebarNavigation'

// ============================================
// Sidebar Primitives (shadcn wrapper)
// ============================================

export {
  useSidebar,
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarRail,
  SidebarInset,
  SidebarInput,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  type SidebarInsetProps
} from './SidebarPrimitives'
