import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
  errorId: string
}

class ErrorBoundary extends Component<Props, State> {
  private retryCount = 0
  private maxRetries = 3

  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: ''
    }
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
      errorId: Date.now().toString(36) + Math.random().toString(36).substr(2)
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo
    })

    // Log error to external service
    this.logError(error, errorInfo)
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  private logError(error: Error, errorInfo: ErrorInfo) {
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      errorId: this.state.errorId
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error Boundary caught an error:', errorReport)
    }

    // In production, send to error tracking service
    // Example: Sentry, LogRocket, or custom endpoint
    try {
      // Send to error tracking service
      fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorReport)
      }).catch(console.error)
    } catch (e) {
      console.error('Failed to log error:', e)
    }
  }

  private handleRetry = () => {
    if (this.retryCount < this.maxRetries) {
      this.retryCount++
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        errorId: ''
      })
    }
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleGoHome = () => {
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="min-h-screen bg-noc-bg flex items-center justify-center p-6">
          <div className="max-w-md w-full">
            <div className="card text-center space-y-6">
              <div className="flex justify-center">
                <div className="p-3 bg-status-error/20 rounded-full">
                  <AlertTriangle className="h-12 w-12 text-status-error" />
                </div>
              </div>
              
              <div>
                <h1 className="text-2xl font-bold text-noc-text mb-2">
                  Something went wrong
                </h1>
                <p className="text-noc-text-muted">
                  We encountered an unexpected error. Our team has been notified.
                </p>
              </div>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="text-left bg-noc-bg p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-noc-text mb-2">Error Details:</h3>
                  <pre className="text-xs text-status-error overflow-auto max-h-32">
                    {this.state.error.message}
                  </pre>
                  {this.state.errorInfo && (
                    <details className="mt-2">
                      <summary className="text-xs text-noc-text-muted cursor-pointer">
                        Component Stack
                      </summary>
                      <pre className="text-xs text-noc-text-muted mt-1 overflow-auto max-h-20">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </details>
                  )}
                </div>
              )}

              <div className="space-y-3">
                {this.retryCount < this.maxRetries && (
                  <button
                    onClick={this.handleRetry}
                    className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-noc-accent hover:bg-noc-accent/90 text-white rounded-lg transition-colors"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Try Again ({this.maxRetries - this.retryCount} attempts left)</span>
                  </button>
                )}
                
                <button
                  onClick={this.handleReload}
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-noc-surface hover:bg-noc-surface/80 text-noc-text border border-noc-border rounded-lg transition-colors"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Reload Page</span>
                </button>
                
                <button
                  onClick={this.handleGoHome}
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-noc-surface hover:bg-noc-surface/80 text-noc-text border border-noc-border rounded-lg transition-colors"
                >
                  <Home className="h-4 w-4" />
                  <span>Go to Dashboard</span>
                </button>
              </div>

              <div className="text-xs text-noc-text-muted">
                <p>Error ID: {this.state.errorId}</p>
                <p>If this problem persists, please contact support.</p>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary

// Higher-order component for easier usage
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode,
  onError?: (error: Error, errorInfo: ErrorInfo) => void
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={fallback} onError={onError}>
      <Component {...props} />
    </ErrorBoundary>
  )
  
  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`
  return WrappedComponent
}

// Async error boundary for handling async errors
export const useAsyncError = () => {
  const [, setError] = React.useState()
  
  return React.useCallback((error: Error) => {
    setError(() => {
      throw error
    })
  }, [])
}