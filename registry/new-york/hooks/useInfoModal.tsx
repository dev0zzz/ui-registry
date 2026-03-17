import { getLocalStorageItem } from '@/utilities/storage'
import { useCallback, useEffect, useState } from 'react'

interface InfoModalHistory {
  type: string
  user: string
}
const CHANGELOG_NAME = '2025_02_02'

const checkCurrentInfoModal = (user: string): boolean => {
  const infoModalHistory = getLocalStorageItem<InfoModalHistory[]>(CHANGELOG_NAME)
  if (infoModalHistory) {
    const isUserExist = infoModalHistory.find((item) => item.user === user && item.type === CHANGELOG_NAME)
    if (isUserExist) {
      return true
    }
  }
  return false
}

interface IOutput {
  hasUserRead: boolean
  setReadInfoModal: () => void
}

export const useInfoModal = (user: string): IOutput => {
  const [hasUserRead, setHasUserRead] = useState<boolean>(false)

  const setReadInfoModal = useCallback(() => {
    if (hasUserRead) return
    setHasUserRead(true)
    const infoModalHistory = getLocalStorageItem<InfoModalHistory[]>(CHANGELOG_NAME) || []
    const infoModalHistoryItem = {
      type: CHANGELOG_NAME,
      user: user
    }
    infoModalHistory.push(infoModalHistoryItem)
    localStorage.setItem(CHANGELOG_NAME, JSON.stringify(infoModalHistory))
  }, [hasUserRead, user])

  useEffect(() => {
    if (checkCurrentInfoModal(user)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- checking localStorage for modal read status (external system)
      setHasUserRead(true)
    }
  }, [user])

  return { hasUserRead, setReadInfoModal }
}
