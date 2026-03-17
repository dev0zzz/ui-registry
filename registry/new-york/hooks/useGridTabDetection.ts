/**
 * Hook that determines if the active tab is a grid tab.
 * Used across DetailContent pages to control Hero section visibility.
 */
export function useGridTabDetection(activeTab: string, gridTabIds: string[]): boolean {
  return gridTabIds.includes(activeTab)
}
