import React from 'react'

// Skip link component for main navigation
export const SkipLink = ({ targetId, children }: { targetId: string; children: React.ReactNode }) => (
  <a
    href={`#${targetId}`}
    className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-noc-accent focus:text-white focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-noc-accent"
    onFocus={(e) => (e.target as HTMLElement).scrollIntoView()}
  >
    {children}
  </a>
)

// Screen reader only text component
export const ScreenReaderOnly = ({ children }: { children: React.ReactNode }) => (
  <span className="sr-only">{children}</span>
)