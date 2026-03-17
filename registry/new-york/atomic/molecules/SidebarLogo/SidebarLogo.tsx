'use client'

import type { JSX } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/atomic/atoms/Badge'

const sidebarLogoVariants = cva('flex items-center transition-all duration-200', {
  variants: {
    size: {
      sm: 'gap-1',
      default: 'gap-2',
      lg: 'gap-3'
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

export type Environment = 'PRODUCTION' | 'STAGING' | 'DEV' | null

export interface SidebarLogoProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof sidebarLogoVariants> {
  /** Ref to the wrapper element (React 19: ref as prop) */
  ref?: React.Ref<HTMLDivElement>
  /** Whether the sidebar is collapsed */
  collapsed?: boolean
  /** Current environment (shows badge for DEV/STAGING) */
  environment?: Environment
  /** Link destination when clicking the logo */
  href?: string
  /** Disable hover animation on collapsed logo */
  disableAnimation?: boolean
}

function SidebarLogo({
  className,
  size,
  collapsed = false,
  environment = null,
  href = '/dashboard',
  disableAnimation = false,
  ref,
  ...props
}: SidebarLogoProps): JSX.Element {
  const showEnvironmentBadge = environment === 'DEV' || environment === 'STAGING'
  const badgeVariant = environment === 'DEV' ? 'warning' : 'secondary'

  function getShortEnvLabel(): string {
    if (environment === 'DEV') return 'D'
    if (environment === 'STAGING') return 'S'
    return ''
  }

  function renderContent(): JSX.Element {
    if (showEnvironmentBadge && collapsed) {
      return (
        <Badge variant={badgeVariant} size='sm' className='font-semibold h-7 w-7 p-0 flex items-center justify-center'>
          {getShortEnvLabel()}
        </Badge>
      )
    }

    if (showEnvironmentBadge) {
      return (
        <Badge variant={badgeVariant} size='sm' className='font-semibold'>
          {environment}
        </Badge>
      )
    }

    if (collapsed) {
      return (
        <svg
          width='28'
          height='28'
          viewBox='0 0 42 42'
          fill='none'
          xmlns='http://www.w3.org/2000/svg'
          aria-label='Spiral Logo'
          className={cn('text-spiral-brand cursor-pointer', !disableAnimation && 'hover:animate-spin')}
        >
          <path
            d='M14.9005 17.1686C12.8834 20.1675 14.734 24.4013 17.3972 26.1948C21.4117 28.8997 26.9242 28.1255 30.1749 23.2939C33.2494 18.7269 30.7722 12.4154 26.5619 9.57325C21.4508 6.1333 14.078 6.92713 9.70127 13.4052C5.52038 19.6187 7.54718 27.3905 13.5982 31.4772C21.1277 36.5637 30.2043 35.0446 35.5895 27.0474C41.1803 18.7563 37.4792 8.79902 30.4001 4.0164C22.665 -1.20723 10.9448 0.106025 4.43355 9.75946C-1.91122 19.1777 0.8793 30.899 9.90689 36.9949C20.4913 44.1394 33.7683 41.5423 41.0041 30.8108L38.3604 28.8409C32.0548 38.2102 20.8927 40.4054 11.7574 34.241C4.21814 29.1545 1.80947 19.4031 7.0772 11.5921C12.5016 3.51658 22.0579 2.46793 28.481 6.79973C34.1208 10.6121 37.2736 18.6583 32.9458 25.0874C28.6279 31.4968 21.539 32.8199 15.4586 28.7233C10.9056 25.646 9.25087 19.8343 12.3547 15.2379C15.6544 10.3377 20.8634 9.79866 24.6624 12.3664C27.5019 14.2873 29.5091 18.4231 27.2179 21.8336C24.3099 26.1458 18.4939 24.4601 17.7693 20.5105C17.2797 17.786 20.7557 16.6296 21.2159 19.1875C21.6858 21.814 25.3674 20.981 24.8778 18.3055C24.0358 13.758 18.161 12.3272 14.9005 17.1686Z'
            fill='currentColor'
          />
        </svg>
      )
    }

    return (
      <svg
        width='80'
        height='22'
        viewBox='0 0 170 42'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
        aria-label='Spiral Logo'
        className='text-spiral-brand cursor-pointer'
      >
        <path
          d='M57.4366 32.3948C62.3426 32.3948 65.7837 29.7772 65.7837 25.3816V25.3125C65.7837 21.4206 63.2471 19.6427 58.3018 18.4376C53.789 17.3609 52.7272 16.5608 52.7272 14.7433V14.6742C52.7272 13.1332 54.1331 11.8887 56.5321 11.8887C58.6655 11.8887 60.7695 12.7283 62.8833 14.3087L65.0856 11.1873C62.7162 9.27106 60.0125 8.2339 56.6009 8.2339C51.9603 8.2339 48.6175 11.0194 48.6175 15.0495V15.1187C48.6175 19.4451 51.4196 20.9268 56.4043 22.1318C60.7499 23.1394 61.6839 24.0481 61.6839 25.7273V25.7965C61.6839 27.5448 60.0813 28.7499 57.5447 28.7499C54.6739 28.7499 52.4027 27.6436 50.1611 25.6977L47.6934 28.6511C50.4856 31.1601 53.8677 32.3948 57.4366 32.3948ZM70.2964 32.0589H74.4061V24.5124H79.0467C84.1886 24.5124 88.3966 21.7565 88.3966 16.4917V16.4225C88.3966 11.6911 84.985 8.56974 79.5088 8.56974H70.2964V32.0589ZM74.4061 20.7885V12.3331H79.1843C82.2616 12.3331 84.228 13.7753 84.228 16.5312V16.6003C84.228 19.05 82.2911 20.7983 79.1843 20.7983H74.4061V20.7885ZM92.5161 32.0589H96.6258V8.56974H92.5161V32.0589ZM102.2 32.0589H106.31V23.8703H111.452L117.194 32.0589H122.07L115.758 23.169C118.993 22.2306 121.303 19.9093 121.303 16.057V15.9879C121.303 13.9432 120.605 12.1949 119.366 10.9206C117.862 9.44886 115.562 8.56974 112.622 8.56974H102.2V32.0589ZM106.31 20.2156V12.3331H112.288C115.326 12.3331 117.135 13.7062 117.135 16.225V16.2941C117.135 18.6746 115.267 20.2254 112.327 20.2254H106.31V20.2156ZM124.007 32.0589H128.215L130.624 26.3891H141.684L144.054 32.0589H148.4L138.106 8.40182H134.301L124.007 32.0589ZM132.128 22.7344L136.139 13.3407L140.18 22.7344H132.128ZM152.067 32.0589H168.466V28.2955H156.176V8.56974H152.067V32.0589Z'
          fill='currentColor'
        />
        <path
          d='M15.4263 17.0489C13.401 20.0714 15.2592 24.3386 17.9334 26.1462C21.9644 28.8725 27.4996 28.0921 30.7638 23.2224C33.8509 18.6194 31.3635 12.2582 27.1359 9.39363C22.0037 5.92656 14.6004 6.72665 10.2057 13.2558C6.00752 19.5183 8.04268 27.3513 14.1187 31.4703C21.6793 36.5968 30.7932 35.0658 36.2007 27.0056C41.8146 18.649 38.0982 8.6133 30.9899 3.79298C23.2228 -1.47184 11.4543 -0.148229 4.9162 9.58131C-1.45474 19.0738 1.34729 30.8875 10.4121 37.0315C21.0402 44.2323 34.372 41.6147 41.6376 30.7986L38.9831 28.8132C32.6514 38.2563 21.4433 40.4689 12.2703 34.2558C4.69991 29.1293 2.28131 19.301 7.57076 11.4284C13.0175 3.28921 22.6133 2.2323 29.0629 6.59824C34.7259 10.4407 37.8917 18.5503 33.5461 25.03C29.2103 31.4901 22.0922 32.8236 15.9867 28.6947C11.415 25.5931 9.7534 19.7356 12.8701 15.1029C16.1833 10.1641 21.4138 9.62082 25.2285 12.2088C28.0797 14.1448 30.0952 18.3132 27.7946 21.7506C24.8746 26.0968 19.0345 24.3979 18.307 20.4172C17.8154 17.6712 21.3057 16.5056 21.7677 19.0837C22.2397 21.7309 25.9364 20.8913 25.4448 18.1947C24.5993 13.6114 18.7003 12.1693 15.4263 17.0489Z'
          fill='currentColor'
        />
      </svg>
    )
  }

  const logoContent = (
    <div className={cn(sidebarLogoVariants({ size, className }), collapsed && 'justify-center')} ref={ref} {...props}>
      {renderContent()}
    </div>
  )

  if (href) {
    return (
      <Link href={href} prefetch={false} className='cursor-pointer'>
        {logoContent}
      </Link>
    )
  }

  return logoContent
}

SidebarLogo.displayName = 'SidebarLogo'

export { SidebarLogo, sidebarLogoVariants }
