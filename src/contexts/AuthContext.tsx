import React, { createContext, useContext, useReducer, useEffect } from 'react'
import type { AuthState, User, LoginCredentials } from '../types'

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
  updateUser: (user: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthAction = 
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: User }
  | { type: 'AUTH_ERROR'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'UPDATE_USER'; payload: Partial<User> }

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null }
    case 'AUTH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: true,
        user: action.payload,
        error: null
      }
    case 'AUTH_ERROR':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        error: action.payload
      }
    case 'AUTH_LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        error: null
      }
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null
      }
    default:
      return state
  }
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Check for existing session on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    const userData = localStorage.getItem('user_data')
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData)
        dispatch({ type: 'AUTH_SUCCESS', payload: user })
      } catch (error) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('user_data')
      }
    }
  }, [])

  const login = async (credentials: LoginCredentials) => {
    dispatch({ type: 'AUTH_START' })
    
    try {
      // Simulate API call - replace with actual authentication
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock user data based on credentials
      const mockUsers: Record<string, User> = {
        'admin': {
          id: '1',
          username: 'admin',
          email: 'admin@company.com',
          role: 'admin',
          firstName: 'System',
          lastName: 'Administrator',
          lastLogin: new Date().toISOString(),
          permissions: [
            { resource: '*', actions: ['read', 'write', 'delete', 'admin'] }
          ]
        },
        'analyst': {
          id: '2',
          username: 'analyst',
          email: 'analyst@company.com',
          role: 'analyst',
          firstName: 'Network',
          lastName: 'Analyst',
          lastLogin: new Date().toISOString(),
          permissions: [
            { resource: 'devices', actions: ['read', 'write'] },
            { resource: 'alerts', actions: ['read', 'write'] },
            { resource: 'metrics', actions: ['read'] }
          ]
        },
        'viewer': {
          id: '3',
          username: 'viewer',
          email: 'viewer@company.com',
          role: 'viewer',
          firstName: 'Read',
          lastName: 'Only',
          lastLogin: new Date().toISOString(),
          permissions: [
            { resource: 'devices', actions: ['read'] },
            { resource: 'alerts', actions: ['read'] },
            { resource: 'metrics', actions: ['read'] }
          ]
        }
      }

      const user = mockUsers[credentials.username as keyof typeof mockUsers]
      
      if (!user || credentials.password !== 'password123') {
        throw new Error('Invalid credentials')
      }

      // Store authentication data
      localStorage.setItem('auth_token', 'mock_jwt_token')
      localStorage.setItem('user_data', JSON.stringify(user))
      
      dispatch({ type: 'AUTH_SUCCESS', payload: user })
    } catch (error) {
      dispatch({ type: 'AUTH_ERROR', payload: (error as Error).message })
    }
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')
    dispatch({ type: 'AUTH_LOGOUT' })
  }

  const updateUser = (userData: Partial<User>) => {
    if (state.user) {
      const updatedUser = { ...state.user, ...userData }
      localStorage.setItem('user_data', JSON.stringify(updatedUser))
      dispatch({ type: 'UPDATE_USER', payload: userData })
    }
  }

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const usePermissions = () => {
  const { user } = useAuth()
  
  const hasPermission = (resource: string, action: 'read' | 'write' | 'delete' | 'admin') => {
    if (!user) return false
    
    return user.permissions.some(permission => 
      (permission.resource === '*' || permission.resource === resource) &&
      permission.actions.includes(action)
    )
  }

  const canRead = (resource: string) => hasPermission(resource, 'read')
  const canWrite = (resource: string) => hasPermission(resource, 'write')
  const canDelete = (resource: string) => hasPermission(resource, 'delete')
  const canAdmin = (resource: string) => hasPermission(resource, 'admin')

  return { hasPermission, canRead, canWrite, canDelete, canAdmin }
}