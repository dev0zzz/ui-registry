'use client'

import * as React from 'react'
import { Suspense, useMemo, useEffect, useState } from 'react'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { LockOpen, Lock, AlertTriangle } from 'lucide-react'
import type { ParamValue } from 'next/dist/server/request/params'

import { cn } from '@/lib/utils'
import { useAuthContext } from '@/contexts/AuthContext'
import { canReadPermissions, type ResourceType } from '@/models/permissionType'
import { navigation, type NavigationItem } from '@/config/routes'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { AccessDenied } from '@/components/atomic/molecules/AccessDenied'

// ============================================
// Types
// ============================================

type Params = Record<string, ParamValue>

export interface RestrictedContentProps {
  children: React.ReactNode
  /**
   * Override the auto-detected resource from routes.tsx
   * Use this for custom permission checks
   */
  resource?: ResourceType
  /**
   * Custom loading message
   */
  loadingMessage?: string
  /**
   * Custom access denied message
   */
  accessDeniedMessage?: string
  /**
   * Additional className for the wrapper
   */
  className?: string
}

// ============================================
// Helpers
// ============================================

const env = process.env.NEXT_PUBLIC_ENV

/**
 * Normalizes a path by replacing dynamic segments with :id placeholders
 */
function getNormalizedPath(pathname: string, params: Params): string {
  if (Object.keys(params).length === 0) return pathname

  const pathSegments = pathname.split('/')
  const paramPositions = new Map<number, string>()
  let idx = 0

  pathSegments.forEach((segment, index) => {
    const isParamValue = Object.values(params).some((param) => param === segment)
    if (isParamValue || /^\d+$/.test(segment)) {
      paramPositions.set(index, `:id${idx++ > 0 ? idx : ''}`)
    }
  })

  paramPositions.forEach((placeholder, index) => {
    pathSegments[index] = placeholder
  })

  return pathSegments.join('/')
}

/**
 * Finds the navigation settings for a given path
 */
function findPageSettings(pathname: string, normalizedPath: string): NavigationItem | undefined {
  // Check parent routes first
  const parentSettings = navigation.find((nav) => nav.path === pathname || nav.path === normalizedPath)
  if (parentSettings) return parentSettings

  // Check child routes
  return navigation
    .flatMap((nav) => nav.children || [])
    .find((child) => child.path === pathname || child.path === normalizedPath)
}

// ============================================
// Sub-Components
// ============================================

interface StateDisplayProps {
  icon: React.ReactNode
  title: string
  subtitle?: string
  iconColorClass?: string
}

function StateDisplay({
  icon,
  title,
  subtitle,
  iconColorClass = 'text-primary/20'
}: StateDisplayProps): React.JSX.Element {
  return (
    <div className='h-full w-full flex items-center justify-center'>
      <div className='relative text-center'>
        <h1 className='text-2xl font-semibold text-foreground'>{title}</h1>
        {subtitle && <h2 className='text-lg text-muted-foreground mt-2'>{subtitle}</h2>}
        <div className={cn('absolute -top-16 left-1/2 -translate-x-1/2 animate-pulse', iconColorClass)}>{icon}</div>
      </div>
    </div>
  )
}

// ============================================
// Main Component
// ============================================

/**
 * Permission guard component that wraps page content.
 * Automatically checks permissions based on the current route's navigation config.
 *
 * Features:
 * - Auto-detects required permissions from routes.tsx
 * - Shows loading state while permissions are being verified
 * - Redirects test users on production
 * - Shows AccessDenied molecule if no permission
 *
 * @example
 * ```tsx
 * // In a page component:
 * <RestrictedContent>
 *   <YourPageContent />
 * </RestrictedContent>
 *
 * // With custom resource override:
 * <RestrictedContent resource="Product">
 *   <ProductDetails />
 * </RestrictedContent>
 * ```
 */
function RestrictedContent({
  children,
  resource,
  loadingMessage = 'Verifying access. Please wait!',
  accessDeniedMessage = 'Für diesen Inhalt sind Sie nicht berechtigt',
  className
}: RestrictedContentProps): React.JSX.Element {
  const params = useParams()
  const pathname = usePathname()
  const _router = useRouter()
  const { haveAccess, isPendingPermissions, permissionsError } = useAuthContext()

  const [needProductionRedirect, setNeedProductionRedirect] = useState(false)

  // Normalize path for route matching
  const normalizedPath = useMemo(() => getNormalizedPath(pathname, params), [pathname, params])

  // Find page settings from navigation config
  const pageSettings = useMemo(() => findPageSettings(pathname, normalizedPath), [pathname, normalizedPath])

  // Use provided resource or fall back to auto-detected
  const requiredResource = resource || pageSettings?.neededResource

  // Check for test user redirect
  useEffect(() => {
    if (isPendingPermissions) return

    const isTestUser = haveAccess('TestUser', canReadPermissions)
    if (!isTestUser && env === 'test') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- determining redirect need based on async permission check
      setNeedProductionRedirect(true)
    } else {
       
      setNeedProductionRedirect(false)
    }
  }, [isPendingPermissions, haveAccess])

  // Perform redirect after delay
  useEffect(() => {
    if (needProductionRedirect) {
      const timer = setTimeout(() => {
        window.location.replace('https://intranet.spiral.at')
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [needProductionRedirect])

  // Loading state - permissions still being fetched
  if (isPendingPermissions && !permissionsError) {
    return (
      <div className={cn('h-full w-full', className)}>
        <StateDisplay icon={<LockOpen className='size-24' />} title={loadingMessage} iconColorClass='text-success/20' />
      </div>
    )
  }

  // Error state - permissions query failed after retries
  if (permissionsError) {
    return (
      <div className={cn('h-full w-full', className)}>
        <StateDisplay
          icon={<AlertTriangle className='size-24' />}
          title='Berechtigungen konnten nicht geladen werden'
          subtitle='Bitte laden Sie die Seite neu oder versuchen Sie es später erneut'
          iconColorClass='text-destructive/20'
        />
      </div>
    )
  }

  // Production redirect for non-test users on test env
  if (needProductionRedirect) {
    return (
      <div className={cn('h-full w-full', className)}>
        <StateDisplay
          icon={<Lock className='size-24' />}
          title='Diese Seite ist nur für Testbenutzer verfügbar!'
          subtitle='Sie werden in Kürze weitergeleitet'
          iconColorClass='text-destructive/20'
        />
      </div>
    )
  }

  // No settings found - probably a development error
  if (!pageSettings && !resource) {
    return (
      <div className={cn('h-full w-full', className)}>
        <StateDisplay
          icon={<AlertTriangle className='size-24' />}
          title='Seiteneinstellungen nicht gefunden'
          subtitle='Diese Route ist nicht in der Navigation konfiguriert'
          iconColorClass='text-warning/20'
        />
      </div>
    )
  }

  // Permission check failed
  if (requiredResource && !haveAccess(requiredResource, canReadPermissions)) {
    return (
      <Suspense
        fallback={
          <div className='h-full flex items-center justify-center'>
            <SpiralSpinner size='2xl' />
          </div>
        }
      >
        <div className={cn('h-full w-full', className)}>
          <AccessDenied size='fullscreen' title={accessDeniedMessage} showBackButton className='h-full' />
        </div>
      </Suspense>
    )
  }

  // All checks passed - render children
  return <>{children}</>
}

RestrictedContent.displayName = 'RestrictedContent'

export { RestrictedContent }
