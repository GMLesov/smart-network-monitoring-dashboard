import { useState } from 'react'
import { LogOut, User, Settings, Bell, ChevronDown } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { cn } from '../../utils'

interface HeaderProps {
  lastUpdated: string
}

const Header = ({ lastUpdated }: HeaderProps) => {
  const { user, logout } = useAuth()
  const [showUserMenu, setShowUserMenu] = useState(false)

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-500/20 text-red-400'
      case 'analyst':
        return 'bg-blue-500/20 text-blue-400'
      case 'viewer':
        return 'bg-green-500/20 text-green-400'
      default:
        return 'bg-noc-text-muted/20 text-noc-text-muted'
    }
  }

  return (
    <header className="mb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-noc-text mb-2">
            Network Monitoring Dashboard
          </h1>
          <div className="flex items-center space-x-4">
            <p className="text-noc-text-muted">
              Last updated: {lastUpdated}
            </p>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-status-online rounded-full animate-pulse"></div>
              <span className="text-noc-text-muted text-sm">Live</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <button className="p-2 hover:bg-noc-surface rounded-lg transition-colors relative">
            <Bell className="h-5 w-5 text-noc-text-muted" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-status-error rounded-full"></div>
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 p-2 hover:bg-noc-surface rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-noc-accent rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium text-noc-text">
                    {user?.firstName} {user?.lastName}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={cn(
                      "text-xs px-2 py-0.5 rounded-full font-medium",
                      getRoleColor(user?.role || '')
                    )}>
                      {user?.role?.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronDown className={cn(
                "h-4 w-4 text-noc-text-muted transition-transform duration-200",
                showUserMenu && "rotate-180"
              )} />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-noc-surface border border-noc-border rounded-lg shadow-lg z-50">
                <div className="p-4 border-b border-noc-border">
                  <div className="text-sm font-medium text-noc-text">
                    {user?.firstName} {user?.lastName}
                  </div>
                  <div className="text-xs text-noc-text-muted">{user?.email}</div>
                  <div className="text-xs text-noc-text-muted mt-1">
                    Last login: {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'N/A'}
                  </div>
                </div>

                <div className="p-2">
                  <button className="w-full flex items-center space-x-3 p-2 hover:bg-noc-bg rounded-lg transition-colors text-left">
                    <User className="h-4 w-4 text-noc-text-muted" />
                    <span className="text-sm text-noc-text">Profile Settings</span>
                  </button>
                  
                  <button className="w-full flex items-center space-x-3 p-2 hover:bg-noc-bg rounded-lg transition-colors text-left">
                    <Settings className="h-4 w-4 text-noc-text-muted" />
                    <span className="text-sm text-noc-text">Preferences</span>
                  </button>

                  <div className="border-t border-noc-border my-2"></div>

                  <button
                    onClick={logout}
                    className="w-full flex items-center space-x-3 p-2 hover:bg-status-error/10 rounded-lg transition-colors text-left group"
                  >
                    <LogOut className="h-4 w-4 text-noc-text-muted group-hover:text-status-error" />
                    <span className="text-sm text-noc-text group-hover:text-status-error">Sign Out</span>
                  </button>
                </div>

                <div className="p-3 bg-noc-bg/50 rounded-b-lg">
                  <div className="text-xs text-noc-text-muted">
                    <div className="font-medium mb-1">Permissions:</div>
                    {user?.permissions.map((permission, index) => (
                      <div key={index} className="flex justify-between">
                        <span>{permission.resource}</span>
                        <span className="text-noc-accent">{permission.actions.join(', ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Close dropdown when clicking outside */}
      {showUserMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </header>
  )
}

export default Header