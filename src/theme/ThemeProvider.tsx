import { createContext, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import { paletteFor } from './colors'
import type { ColorScheme, Colors } from './colors'
import type { ThemePreference } from '../domain/types'

export interface ThemeContextValue {
  /** Resolved appearance after applying the saved preference. */
  scheme: ColorScheme
  colors: Colors
  preference: ThemePreference
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({
  preference = 'system',
  children,
}: {
  preference?: ThemePreference
  children: ReactNode
}) {
  const systemScheme = useColorScheme()
  const scheme: ColorScheme =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference
  const colors = paletteFor(scheme)

  const value = useMemo(
    () => ({ scheme, colors, preference }),
    [scheme, colors, preference],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}

export function useColors(): Colors {
  return useTheme().colors
}

/**
 * Module-level style factories are stable identities, so each palette's
 * StyleSheet is created once and shared by every instance of the component.
 */
const styleCache = new WeakMap<object, Map<Colors, unknown>>()

/**
 * Resolves a `(colors) => StyleSheet.create({ ... })` factory for the active
 * appearance. Define the factory at module scope so it can be cached:
 *
 *   const createStyles = (colors: Colors) => StyleSheet.create({ row: { ... } })
 *   const styles = useStyles(createStyles)
 */
export function useStyles<T>(factory: (colors: Colors) => T): T {
  const { colors } = useTheme()

  let byPalette = styleCache.get(factory)
  if (!byPalette) {
    byPalette = new Map()
    styleCache.set(factory, byPalette)
  }

  let styles = byPalette.get(colors)
  if (!styles) {
    styles = factory(colors)
    byPalette.set(colors, styles)
  }

  return styles as T
}
