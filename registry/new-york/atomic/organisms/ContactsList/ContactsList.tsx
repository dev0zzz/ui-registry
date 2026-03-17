'use client'

import { useMemo, useState, useEffect, useCallback } from 'react'
import type { JSX } from 'react'
import { ChevronsLeft, ChevronsRight, SlidersHorizontal, ArrowUp, ArrowDown } from 'lucide-react'
import { useDebounce } from 'use-debounce'

import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import { Switch } from '@/components/atomic/atoms/Switch'
import { Label } from '@/components/atomic/atoms/Label'
import { Select } from '@/components/atomic/atoms/Select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from '@/components/atomic/atoms/Command'
import { cn } from '@/lib/utils'
import type { SpiAnsprechpartner, SpiAnsprechpartnerShortDto } from '@/api/dtos/spiAnsprechPerson'

import { ContactListItem } from './components/ContactListItem'
import { AddContactButton, type CreateContactResult } from './components/AddContactButton'

// ============================================
// Types
// ============================================

export type Filter = 'Einkauf' | 'Verkauf' | 'Buchhaltung' | 'Logistik' | 'Lager' | 'Sonstiges'
export type SortBy = 'Name' | 'Nachname' | 'Änderung'

const SORT_OPTIONS: SortBy[] = ['Name', 'Nachname', 'Änderung']

/** Query parameters for contacts fetching */
export interface ContactsQueryParams {
  searchText: string
  selectedFilter: string
  selectedSortBy: SortBy
  sortDirection: 'asc' | 'desc'
  showOnlyFavorites: boolean
}

/** Props for ContactsList (strictly presentational - no internal state) */
export interface ContactsListProps {
  /** Customer ID (for add contact) */
  customerId: string
  /** Contacts data (required - fetching at page level) */
  contacts: SpiAnsprechpartnerShortDto[]
  /** Loading state */
  isLoading?: boolean
  /** Callback when query params change (parent should refetch) */
  onQueryParamsChange?: (params: ContactsQueryParams) => void
  /** Callback when favorite is toggled (parent handles mutation) */
  onFavoriteToggle?: (contactId: string) => void
  /** Whether a favorite toggle is in progress */
  favoriteTogglePending?: boolean
  /** Callback to create a new contact - parent handles the actual API call */
  onCreate?: (contact: SpiAnsprechpartner) => Promise<CreateContactResult>
  /** Callback after successful contact creation */
  onCreateSuccess?: () => void
  /** Additional class name */
  className?: string
  /** Selected contact ID (required - parent manages state) */
  selectedContactId: number | null
  /** Callback when contact is selected (required - parent handles URL updates) */
  onContactSelect: (contactId: number) => void
}

// ============================================
// Component
// ============================================

/**
 * ContactsList - List of contacts for a customer
 *
 * Displays a collapsible sidebar with customer contacts.
 * Features favorites section, search, filtering, and sorting.
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 * Use `onQueryParamsChange` callback to know when to refetch with new params.
 *
 * @example
 * ```tsx
 * <ContactsList
 *   customerId="123456"
 *   contacts={contacts}
 *   isLoading={isLoading}
 *   onQueryParamsChange={handleQueryParamsChange}
 * />
 * ```
 */
export function ContactsList({
  customerId,
  contacts,
  isLoading: _isLoading = false,
  onQueryParamsChange,
  onFavoriteToggle,
  favoriteTogglePending,
  onCreate,
  onCreateSuccess,
  className,
  selectedContactId,
  onContactSelect
}: ContactsListProps): JSX.Element {
  // UI State (purely visual, no URL sync)
  const [showList, setShowList] = useState(true)
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false)
  const [windowWidth, setWindowWidth] = useState<number>()
  const [debouncedWindowWidth] = useDebounce(windowWidth, 100)

  // Search & Filter State
  const [searchText, setSearchText] = useState('')
  const [debouncedSearchText] = useDebounce(searchText, 500)
  const [selectedSortBy, setSelectedSortBy] = useState<SortBy>('Änderung')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState<string>('Alle')

  // Computed values
  const filterValue = selectedFilter
  const sortByValue = selectedSortBy
  const selectedValue = selectedContactId?.toString() ?? ''

  // Notify parent of query param changes (for WithData pattern)
  useEffect(() => {
    onQueryParamsChange?.({
      searchText: debouncedSearchText,
      selectedFilter: filterValue,
      selectedSortBy: sortByValue,
      sortDirection,
      showOnlyFavorites
    })
  }, [debouncedSearchText, filterValue, sortByValue, sortDirection, showOnlyFavorites, onQueryParamsChange])

  // Favorites
  const favorites = useMemo(() => contacts?.filter((contact) => contact.anspIsFavorite) ?? [], [contacts])

  // Functions for filter dropdown
  const functions = useMemo(() => {
    const funcs = new Set<string>()
    contacts?.forEach((contact) => {
      if (contact.anspFunktion) {
        funcs.add(contact.anspFunktion)
      }
    })
    return ['Alle', ...Array.from(funcs)]
  }, [contacts])

  // Handle contact selection - simply call parent callback
  const handleChangeActiveContact = useCallback(
    (contactId: number) => {
      onContactSelect(contactId)
    },
    [onContactSelect]
  )

  // Responsive collapse
  useEffect(() => {
    const handleResize = (): void => {
      setWindowWidth(window.innerWidth)
    }
    window.addEventListener('resize', handleResize)
    handleResize()
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (debouncedWindowWidth && debouncedWindowWidth < 1024) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing UI state with window resize (external browser event)
      setShowList(false)
    } else {
      setShowList(true)
    }
  }, [debouncedWindowWidth])

  // Non-favorite contacts
  const nonFavoriteContacts = useMemo(
    () => contacts?.filter((contact) => !favorites.some((fav) => fav.anspId === contact.anspId)) ?? [],
    [contacts, favorites]
  )

  return (
    <>
      <div
        className={cn(
          'flex flex-col shrink-0 h-full min-h-0 overflow-hidden border-r border-border',
          showList ? 'w-72' : 'w-12',
          className
        )}
      >
        {/* Header */}
        <div className={cn('flex flex-col shrink-0 p-3', !showList && 'items-center')}>
          {showList ? (
            <>
              <div className='flex justify-between items-center mb-3'>
                <h2 className='heading-2'>Ansprechpartner</h2>
                <Button variant='ghost' size='icon' onClick={() => setShowList(false)} aria-label='Liste einklappen'>
                  <ChevronsLeft className='h-4 w-4' />
                </Button>
              </div>
              <div className='flex gap-2'>
                <Input
                  placeholder='Kontakt suchen...'
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  isClearable
                  onClear={() => setSearchText('')}
                  inputSize='sm'
                  className='flex-1'
                />
                <Button
                  variant='outline'
                  size='icon'
                  className='shrink-0'
                  onClick={() => setIsFilterModalOpen(true)}
                  aria-label='Filter öffnen'
                >
                  <SlidersHorizontal className='h-4 w-4' />
                </Button>
                {onCreate && (
                  <AddContactButton customerId={customerId} onCreate={onCreate} onSuccess={onCreateSuccess} size='sm' />
                )}
              </div>
            </>
          ) : (
            <div className='flex flex-col gap-2 items-center'>
              <Button variant='ghost' size='icon' onClick={() => setShowList(true)} aria-label='Liste ausklappen'>
                <ChevronsRight className='h-4 w-4' />
              </Button>
              {onCreate && (
                <AddContactButton customerId={customerId} onCreate={onCreate} onSuccess={onCreateSuccess} size='sm' />
              )}
            </div>
          )}
        </div>

        {/* Contact List */}
        {showList && (
          <ScrollArea className='flex-1 min-h-0'>
            <Command className='bg-transparent'>
              <CommandList className='pb-4 max-h-none overflow-visible'>
                {/* Favorites Section */}
                {favorites.length > 0 && (
                  <CommandGroup
                    heading='Favoriten'
                    className='[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:text-muted-foreground'
                  >
                    {favorites.map((contact) => (
                      <CommandItem
                        key={contact.anspId}
                        value={`${contact.anspVorname} ${contact.anspNachname}`}
                        onSelect={() => handleChangeActiveContact(contact.anspId)}
                        className='px-1 py-0 aria-selected:bg-transparent data-[selected=true]:bg-transparent'
                      >
                        <ContactListItem
                          contact={contact}
                          isSelected={selectedValue === contact.anspId.toString()}
                          onFavoriteToggle={onFavoriteToggle}
                          favoriteTogglePending={favoriteTogglePending}
                        />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {/* All Contacts Section */}
                <CommandGroup
                  heading={favorites.length > 0 ? 'Alle Kontakte' : undefined}
                  className='[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:text-muted-foreground'
                >
                  {nonFavoriteContacts.length > 0 ? (
                    nonFavoriteContacts.map((contact) => (
                      <CommandItem
                        key={contact.anspId}
                        value={`${contact.anspVorname} ${contact.anspNachname}`}
                        onSelect={() => handleChangeActiveContact(contact.anspId)}
                        className='px-1 py-0 aria-selected:bg-transparent data-[selected=true]:bg-transparent'
                      >
                        <ContactListItem
                          contact={contact}
                          isSelected={selectedValue === contact.anspId.toString()}
                          onFavoriteToggle={onFavoriteToggle}
                          favoriteTogglePending={favoriteTogglePending}
                        />
                      </CommandItem>
                    ))
                  ) : (
                    <CommandEmpty className='px-3 py-2'>
                      <span className='text-sm text-muted-foreground'>
                        {searchText ? 'Kein Kontakt gefunden' : 'Noch kein Kontakt vorhanden'}
                      </span>
                    </CommandEmpty>
                  )}
                </CommandGroup>
              </CommandList>
            </Command>

            {/* Gradient overlay at bottom */}
            <div className='sticky bottom-0 h-8 bg-gradient-to-t from-card to-transparent pointer-events-none' />
          </ScrollArea>
        )}
      </div>

      {/* Filter Modal */}
      <Dialog open={isFilterModalOpen} onOpenChange={setIsFilterModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Erweiterte Kontakt Filter</DialogTitle>
          </DialogHeader>

          <div className='flex flex-col gap-4 py-4'>
            {/* Search */}
            <div className='flex flex-col gap-2'>
              <Label>Kontaktsuche</Label>
              <Input
                placeholder='Suchen...'
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                isClearable
                onClear={() => setSearchText('')}
              />
            </div>

            {/* Function Filter */}
            <div className='flex flex-col gap-2'>
              <Label>Funktion</Label>
              <Select
                placeholder='Wählen Sie eine Funktion'
                options={functions.map((f) => ({ value: f, label: f }))}
                value={filterValue}
                onValueChange={(val) => setSelectedFilter(val)}
              />
            </div>

            {/* Sort */}
            <div className='flex flex-col gap-2'>
              <Label>Sortierung</Label>
              <div className='flex gap-2'>
                <Select
                  placeholder='Sortieren nach'
                  options={SORT_OPTIONS.map((s) => ({ value: s, label: s }))}
                  value={sortByValue}
                  onValueChange={(val) => setSelectedSortBy(val as SortBy)}
                  className='flex-1'
                />
                <Button
                  variant='outline'
                  size='icon'
                  onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
                  aria-label={sortDirection === 'asc' ? 'Absteigend sortieren' : 'Aufsteigend sortieren'}
                >
                  {sortDirection === 'asc' ? <ArrowUp className='h-4 w-4' /> : <ArrowDown className='h-4 w-4' />}
                </Button>
              </div>
            </div>

            {/* Favorites only */}
            <div className='flex items-center gap-2'>
              <Switch id='favorites-only' checked={showOnlyFavorites} onCheckedChange={setShowOnlyFavorites} />
              <Label htmlFor='favorites-only'>Nur Favoriten anzeigen</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setIsFilterModalOpen(false)}>
              Schließen
            </Button>
            <Button onClick={() => setIsFilterModalOpen(false)}>Anwenden</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
