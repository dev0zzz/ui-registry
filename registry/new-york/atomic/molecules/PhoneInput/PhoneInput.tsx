'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import type { JSX } from 'react'

import { Input } from '@/components/atomic/atoms/Input'
import {
  SelectRoot,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/atomic/atoms/Select'
import { Label } from '@/components/atomic/atoms/Label'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface CountryInfo {
  id: string
  country: string
  code: string
  icon: string
}

const DEFAULT_COUNTRIES: CountryInfo[] = [
  { id: 'AT', country: 'Austria', code: '43', icon: 'https://flagcdn.com/at.svg' },
  { id: 'DE', country: 'Germany', code: '49', icon: 'https://flagcdn.com/de.svg' },
  { id: 'CH', country: 'Switzerland', code: '41', icon: 'https://flagcdn.com/ch.svg' },
  { id: 'US', country: 'United States', code: '1', icon: 'https://flagcdn.com/us.svg' },
  { id: 'GB', country: 'United Kingdom', code: '44', icon: 'https://flagcdn.com/gb.svg' },
  { id: 'FR', country: 'France', code: '33', icon: 'https://flagcdn.com/fr.svg' },
  { id: 'IT', country: 'Italy', code: '39', icon: 'https://flagcdn.com/it.svg' },
  { id: 'ES', country: 'Spain', code: '34', icon: 'https://flagcdn.com/es.svg' },
  { id: 'NL', country: 'Netherlands', code: '31', icon: 'https://flagcdn.com/nl.svg' },
  { id: 'PL', country: 'Poland', code: '48', icon: 'https://flagcdn.com/pl.svg' },
  { id: 'CZ', country: 'Czech Republic', code: '420', icon: 'https://flagcdn.com/cz.svg' },
  { id: 'HU', country: 'Hungary', code: '36', icon: 'https://flagcdn.com/hu.svg' },
]

// ============================================
// Variants
// ============================================

const phoneInputVariants = cva('flex flex-col', {
  variants: {
    size: {
      sm: 'gap-1',
      default: 'gap-2',
      lg: 'gap-2',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

const inputContainerVariants = cva('flex', {
  variants: {
    size: {
      sm: 'gap-1',
      default: 'gap-2',
      lg: 'gap-3',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface PhoneInputProps extends VariantProps<typeof phoneInputVariants> {
  label?: string
  value?: string
  countryCode?: string
  defaultCountryCode?: string
  onChange?: (value: string) => void
  onCountryCodeChange?: (code: string) => void
  error?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
  countries?: CountryInfo[]
  name?: string
  countryCodeName?: string
}

// ============================================
// Helper Components
// ============================================

function CountryFlag({ country, className }: { country: CountryInfo; className?: string }) {
  return (
    <img
      src={country.icon}
      alt={country.country}
      className={cn('h-4 w-4 rounded-sm object-cover', className)}
    />
  )
}

// ============================================
// Component
// ============================================

export function PhoneInput({
  label,
  value,
  countryCode,
  defaultCountryCode = '43',
  onChange,
  onCountryCodeChange,
  error,
  placeholder,
  required,
  disabled,
  size = 'default',
  className,
  countries = DEFAULT_COUNTRIES,
  name,
  countryCodeName,
}: PhoneInputProps): JSX.Element {
  const [internalValue, setInternalValue] = React.useState('')
  const [internalCountryCode, setInternalCountryCode] = React.useState(defaultCountryCode)

  const isControlled = value !== undefined
  const isCountryCodeControlled = countryCode !== undefined

  const currentValue = isControlled ? value : internalValue
  const currentCountryCode = isCountryCodeControlled ? countryCode : internalCountryCode

  const selectedCountry = countries.find((c) => c.code === currentCountryCode) || countries[0]

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>): void {
    const newValue = e.target.value
    if (!isControlled) {
      setInternalValue(newValue)
    }
    onChange?.(newValue)
  }

  function handleCountryCodeChange(newCode: string): void {
    if (!isCountryCodeControlled) {
      setInternalCountryCode(newCode)
    }
    onCountryCodeChange?.(newCode)
  }

  function handleClear(): void {
    if (!isControlled) {
      setInternalValue('')
    }
    onChange?.('')
  }

  const inputSize = size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'default'

  return (
    <div className={cn(phoneInputVariants({ size }), className)}>
      {label && (
        <Label size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'default'}>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}

      <div className={inputContainerVariants({ size })}>
        <SelectRoot
          value={currentCountryCode}
          onValueChange={handleCountryCodeChange}
          disabled={disabled}
          name={countryCodeName}
        >
          <SelectTrigger
            className={cn(
              'w-[90px] shrink-0',
              size === 'sm' && 'h-8',
              size === 'lg' && 'h-11',
              error && 'border-destructive'
            )}
            aria-label="Country code"
          >
            <SelectValue>
              <div className="flex items-center gap-2">
                <CountryFlag country={selectedCountry} />
                <span>+{selectedCountry.code}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={`${country.id}-${country.code}`} value={country.code}>
                <div className="flex items-center gap-2">
                  <CountryFlag country={country} />
                  <span className="flex-1 truncate">{country.country}</span>
                  <span className="text-muted-foreground">+{country.code}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </SelectRoot>

        <Input
          type="tel"
          value={currentValue}
          onChange={handlePhoneChange}
          placeholder={placeholder}
          disabled={disabled}
          inputSize={inputSize}
          variant={error ? 'error' : 'default'}
          isClearable
          onClear={handleClear}
          name={name}
          autoComplete="tel"
          className="flex-1"
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
