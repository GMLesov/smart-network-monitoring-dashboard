// Accessibility utilities and hooks for the Network Monitoring Dashboard

import React, { useEffect, useRef, useState } from 'react'

// ARIA live region hook for announcing dynamic content
export const useAriaLive = (politeness: 'polite' | 'assertive' = 'polite') => {
  const liveRegionRef = useRef<HTMLDivElement>(null)

  const announce = (message: string) => {
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = message
      // Clear after announcement to allow repeated announcements
      setTimeout(() => {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = ''
        }
      }, 1000)
    }
  }

  const LiveRegion = () => React.createElement('div', {
    ref: liveRegionRef,
    'aria-live': politeness,
    'aria-atomic': 'true',
    className: 'sr-only'
  })

  return { announce, LiveRegion }
}

// Keyboard navigation hook
export const useKeyboardNavigation = (
  items: Array<{ id: string; element: HTMLElement | null }>,
  options: {
    loop?: boolean
    orientation?: 'horizontal' | 'vertical'
    onActivate?: (id: string) => void
  } = {}
) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const { loop = true, orientation = 'vertical', onActivate } = options

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isVertical = orientation === 'vertical'
      const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft'
      const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight'

      switch (event.key) {
        case prevKey:
          event.preventDefault()
          setCurrentIndex(prev => {
            const newIndex = prev === 0 ? (loop ? items.length - 1 : 0) : prev - 1
            items[newIndex]?.element?.focus()
            return newIndex
          })
          break

        case nextKey:
          event.preventDefault()
          setCurrentIndex(prev => {
            const newIndex = prev === items.length - 1 ? (loop ? 0 : items.length - 1) : prev + 1
            items[newIndex]?.element?.focus()
            return newIndex
          })
          break

        case 'Home':
          event.preventDefault()
          setCurrentIndex(0)
          items[0]?.element?.focus()
          break

        case 'End':
          event.preventDefault()
          setCurrentIndex(items.length - 1)
          items[items.length - 1]?.element?.focus()
          break

        case 'Enter':
        case ' ':
          event.preventDefault()
          if (onActivate && items[currentIndex]) {
            onActivate(items[currentIndex].id)
          }
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [items, currentIndex, loop, orientation, onActivate])

  return { currentIndex, setCurrentIndex }
}

// Focus management hook
export const useFocusManagement = () => {
  const focusStackRef = useRef<HTMLElement[]>([])

  const pushFocus = (element: HTMLElement) => {
    focusStackRef.current.push(document.activeElement as HTMLElement)
    element.focus()
  }

  const popFocus = () => {
    const previousElement = focusStackRef.current.pop()
    if (previousElement && previousElement.focus) {
      previousElement.focus()
    }
  }

  const trapFocus = (container: HTMLElement) => {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>

    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return

      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault()
          lastElement.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault()
          firstElement.focus()
        }
      }
    }

    document.addEventListener('keydown', handleTabKey)
    
    // Focus first element
    if (firstElement) firstElement.focus()

    return () => {
      document.removeEventListener('keydown', handleTabKey)
    }
  }

  return { pushFocus, popFocus, trapFocus }
}

// High contrast mode detection
export const useHighContrastMode = () => {
  const [isHighContrast, setIsHighContrast] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: high)')
    setIsHighContrast(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setIsHighContrast(e.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return isHighContrast
}

// Reduced motion detection
export const useReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return prefersReducedMotion
}

// Focus visible utility
export const useFocusVisible = () => {
  const [isFocusVisible, setIsFocusVisible] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        setIsFocusVisible(true)
      }
    }

    const handleMouseDown = () => {
      setIsFocusVisible(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleMouseDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleMouseDown)
    }
  }, [])

  return isFocusVisible
}

// ARIA describedby helper
export const useAriaDescribedBy = (descriptions: string[]) => {
  const descriptionIds = descriptions.map((_, index) => `description-${index}`)
  
  return {
    'aria-describedby': descriptionIds.join(' '),
    descriptionIds
  }
}

// Status announcement for dynamic content changes
export const useStatusAnnouncement = () => {
  const { announce, LiveRegion } = useAriaLive('polite')

  const announceStatus = (status: string, type: 'success' | 'error' | 'info' | 'warning') => {
    const prefix = {
      success: 'Success: ',
      error: 'Error: ',
      info: 'Info: ',
      warning: 'Warning: '
    }[type]

    announce(prefix + status)
  }

  return { announceStatus, LiveRegion }
}

// Accessibility utilities
export const a11yUtils = {
  // Generate unique IDs for ARIA relationships
  generateId: (prefix = 'element') => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  
  // Check if element is focusable
  isFocusable: (element: HTMLElement): boolean => {
    const focusableSelectors = [
      'button',
      'input',
      'select',
      'textarea',
      'a[href]',
      '[tabindex]'
    ]
    
    return focusableSelectors.some(selector => 
      element.matches(selector) && 
      !element.hasAttribute('disabled') &&
      element.tabIndex !== -1
    )
  },
  
  // Get all focusable elements within a container
  getFocusableElements: (container: HTMLElement): HTMLElement[] => {
    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])'
    ]
    
    return Array.from(container.querySelectorAll(focusableSelectors.join(', '))) as HTMLElement[]
  },
  
  // Announce to screen readers
  announce: (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcement = document.createElement('div')
    announcement.setAttribute('aria-live', priority)
    announcement.setAttribute('aria-atomic', 'true')
    announcement.className = 'sr-only'
    announcement.textContent = message
    
    document.body.appendChild(announcement)
    setTimeout(() => document.body.removeChild(announcement), 1000)
  }
}