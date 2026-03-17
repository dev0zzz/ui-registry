'use client'

import { useMemo, useState, type JSX } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Check, UserCog, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/atomic/atoms/Avatar'
import { Badge } from '@/components/atomic/atoms/Badge'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/atomic/atoms/Command'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { Spinner } from '@/components/atomic/atoms/Spinner'

const userSwitchVariants = cva('', {
  variants: {
    size: {
      sm: '',
      default: '',
      lg: ''
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

export interface SwitchableUser {
  id: string
  name: string
  email: string
  avatarUrl?: string
  initials: string
  department?: string
  rs2Ids?: string[]
}

export interface UserSwitchProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'size'>,
    VariantProps<typeof userSwitchVariants> {
  ref?: React.Ref<HTMLDivElement>
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  users: SwitchableUser[]
  currentUserId?: string
  onUserSelect: (userId: string) => void
  isLoading?: boolean
  searchPlaceholder?: string
  emptyMessage?: string
  title?: string
  description?: string
}

function UserSwitch({
  className,
  size = 'default',
  isOpen,
  onOpenChange,
  users,
  currentUserId,
  onUserSelect,
  isLoading = false,
  searchPlaceholder = 'Benutzer suchen...',
  emptyMessage = 'Kein Benutzer gefunden.',
  title = 'Benutzer wechseln',
  description = 'Wählen Sie einen Benutzer aus, um dessen Identität anzunehmen.',
  ref,
  ...props
}: UserSwitchProps): JSX.Element {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users
    const query = searchQuery.toLowerCase()
    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.department?.toLowerCase().includes(query) ||
        user.rs2Ids?.some((id) => id.toLowerCase().includes(query))
    )
  }, [users, searchQuery])

  function handleUserSelect(userId: string): void {
    onUserSelect(userId)
    onOpenChange(false)
    setSearchQuery('')
  }

  return (
    <div ref={ref} className={cn(userSwitchVariants({ size, className }))} {...props}>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className='sm:max-w-md p-0'>
          <DialogHeader className='px-4 pt-4 pb-2'>
            <DialogTitle className='flex items-center gap-2'>
              <UserCog className='h-5 w-5' />
              {title}
            </DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          <Command className='border-0' shouldFilter={false}>
            <div className='px-3'>
              <CommandInput placeholder={searchPlaceholder} value={searchQuery} onValueChange={setSearchQuery} />
            </div>
            <CommandList className='max-h-[300px]'>
              {isLoading ? (
                <div className='flex items-center justify-center py-8'>
                  <Spinner size='lg' variant='primary' />
                </div>
              ) : (
                <>
                  <CommandEmpty className='py-6 text-center'>
                    <Users className='mx-auto h-8 w-8 text-muted-foreground opacity-50 mb-2' />
                    <p className='text-sm text-muted-foreground'>{emptyMessage}</p>
                  </CommandEmpty>
                  <CommandGroup>
                    {filteredUsers.map((user) => {
                      const isCurrentUser = user.id === currentUserId

                      return (
                        <CommandItem
                          key={user.id}
                          value={user.id}
                          onSelect={() => handleUserSelect(user.id)}
                          className={cn('flex items-center gap-3 px-3 py-2', isCurrentUser && 'bg-accent')}
                        >
                          <Avatar className='h-8 w-8 flex-shrink-0'>
                            <AvatarImage src={user.avatarUrl} alt={user.name} />
                            <AvatarFallback className='bg-primary text-primary-foreground text-xs'>
                              {user.initials}
                            </AvatarFallback>
                          </Avatar>

                          <div className='flex-1 min-w-0'>
                            <div className='flex items-center gap-2'>
                              <p className='text-sm font-medium truncate'>{user.name}</p>
                              {isCurrentUser && (
                                <Badge variant='secondary' size='sm'>
                                  Aktuell
                                </Badge>
                              )}
                            </div>
                            <p className='text-xs text-muted-foreground truncate'>{user.email}</p>
                            {user.department && (
                              <p className='text-xs text-muted-foreground truncate'>
                                {user.department}
                                {user.rs2Ids && user.rs2Ids.length > 0 && <> / {user.rs2Ids.join(', ')}</>}
                              </p>
                            )}
                          </div>

                          {isCurrentUser && <Check className='h-4 w-4 text-primary flex-shrink-0' />}
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </div>
  )
}

UserSwitch.displayName = 'UserSwitch'

export { UserSwitch, userSwitchVariants }
