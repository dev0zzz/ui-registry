import { useCallback, useEffect, useRef, useState } from 'react'
import * as signalR from '@microsoft/signalr'
import { toast } from 'react-toastify'
import { UserDtoV2 } from '@/api/dtos'

export const usePermissionSignalR = (
  user?: UserDtoV2,
  alternateUser?: UserDtoV2
): {
  isPermissionUpdated: boolean
} => {
  const [isPermissionUpdated, setIsPermissionUpdated] = useState<boolean>(false)
  const setAndResetPermissionUpdated = useCallback(() => {
    setIsPermissionUpdated(true)
    setTimeout(() => {
      setIsPermissionUpdated(false)
    }, 1000) // Reset after 1 second
  }, [])
  const userId = user?.id
  const alternateUserId = alternateUser?.id

  // Use ref for alternateUser to avoid reconnecting SignalR when name fields change
  const alternateUserRef = useRef(alternateUser)
  useEffect(() => {
    alternateUserRef.current = alternateUser
  }, [alternateUser])

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(process.env.NEXT_PUBLIC_API_URL + '/permissionsHub')
      .withAutomaticReconnect()
      .build()

    connection
      .start()
      .then(async () => {
        // Listen for permission updates
        connection.on('isPermissionUpdated', () => {
          setAndResetPermissionUpdated()
        })

        // Listen for user-specific permission updates
        connection.on('UserisPermissionUpdated', async (targetUserId: string) => {
          if (!userId) return
          if (alternateUserId == targetUserId) {
            toast.success(
              'Benutzerberechtigungen aktualisiert für ' +
                alternateUserRef.current?.personalData?.firstName +
                ' ' +
                alternateUserRef.current?.personalData?.lastName
            )
            setAndResetPermissionUpdated()
          }
          if (userId == targetUserId) {
            toast.success('Benutzerberechtigungen aktualisiert')
            setAndResetPermissionUpdated()
          }
        })
        connection.on('PermissionTierUpdated', async (userIds: string[]) => {
          if (!userId) return
          if (alternateUserId && userIds.includes(alternateUserId)) {
            toast.success(
              'Abteilungsberechtigungen aktualisiert für ' +
                alternateUserRef.current?.personalData?.firstName +
                ' ' +
                alternateUserRef.current?.personalData?.lastName
            )
            setAndResetPermissionUpdated()
          }
          if (userIds.includes(userId)) {
            toast.success('Abteilungsberechtigungen aktualisiert')
            setAndResetPermissionUpdated()
          }
        })
      })
      .catch((err) => {
        // Ignore negotiation errors during startup/restart - will auto-reconnect
        if (err?.message?.includes('negotiation') || err?.message?.includes('stopped during')) {
          return // Silent - normal during backend restart
        }
        console.error('SignalR Connection Error: ', err)
      })

    return (): void => {
      connection.stop()
    }
  }, [userId, alternateUserId, setAndResetPermissionUpdated])
  return { isPermissionUpdated }
}
