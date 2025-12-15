
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Settings, 
  Users, 
  LogOut, 
  Store,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { PosTerminal } from './components/PosTerminal';
import { SystemArchitecture } from './components/SystemArchitecture';
import { UserProfile } from './components/UserProfile';
import { SuperAdminPortal } from './components/SuperAdminPortal';
import { TenantAdminPortal } from './components/TenantAdminPortal';
import { ManagerDashboard } from './components/ManagerDashboard'; // Import Manager Dashboard
import { MarketingSite } from './components/MarketingSite';
import { OnboardingFlow } from './components/OnboardingFlow';
import { LoginScreen } from './components/LoginScreen';
import { UserRole, Tenant, User } from './types';
import { SAMPLE_TENANTS, SAMPLE_USERS } from './constants';

// Simple State-based Router
type View = 'dashboard' | 'pos' | 'architecture' | 'settings' | 'profile' | 'staff' | 'super-admin';
type PublicView = 'landing' | 'login' | 'register';

const App: React.FC = () => {
  // Mock Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [publicView, setPublicView] = useState<PublicView>('landing');

  // Initialize with no user to show landing page first
  useEffect(() => {
    // Optional: Check local storage for session
  }, []);

  const handleLogin = (user: User, tenant: Tenant) => {
    setCurrentUser(user);
    setCurrentTenant(tenant);
    // Redirect logic
    if (user.role === UserRole.SUPER_ADMIN) {
        setCurrentView('super-admin');
    } else if (user.role === UserRole.CASHIER) {
        setCurrentView('pos');
    } else {
        setCurrentView('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentTenant(null);
    setCurrentView('dashboard');
    setPublicView('landing'); // Go back to landing page
  };

  const handleUpdateUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  // New Registration Handler
  const handleRegistrationComplete = (user: User, tenant: Tenant) => {
    setCurrentUser(user);
    setCurrentTenant(tenant);
    setCurrentView('dashboard'); // Go straight to dashboard
  };

  // Public Routes (No User)
  if (!currentUser || !currentTenant) {
    if (publicView === 'landing') {
        return <MarketingSite 
            onLoginClick={() => setPublicView('login')} 
            onRegisterClick={() => setPublicView('register')} 
            currentView="landing"
        />;
    }
    if (publicView === 'register') {
        // Use the new Onboarding Flow instead of MarketingSite's register view
        return <OnboardingFlow 
            onComplete={handleRegistrationComplete}
            onBack={() => setPublicView('landing')}
        />;
    }
    // Updated to use the new LoginScreen component
    return <LoginScreen onLogin={handleLogin} onBack={() => setPublicView('landing')} />;
  }

  // Navigation Configuration
  const navItems = [
    {
      label: 'Platform Admin',
      icon: <ShieldCheck size={20} />,
      view: 'super-admin' as View,
      roles: [UserRole.SUPER_ADMIN]
    },
    {
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} />,
      view: 'dashboard' as View,
      roles: [UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.MANAGER]
    },
    {
      label: 'POS Terminal',
      icon: <ShoppingCart size={20} />,
      view: 'pos' as View,
      roles: [UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.CASHIER]
    },
    {
      label: 'Architecture & Docs',
      icon: <Layers size={20} />,
      view: 'architecture' as View,
      roles: [UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN]
    },
    {
      label: 'Staff & Roles',
      icon: <Users size={20} />,
      view: 'staff' as View,
      roles: [UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.MANAGER]
    },
    {
      label: 'Settings',
      icon: <Settings size={20} />,
      view: 'profile' as View,
      roles: [UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.CASHIER]
    }
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-100">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-20">
        <div className="p-6 flex items-center space-x-3 border-b border-slate-800">
          <div className="bg-indigo-500 p-2 rounded-lg">
            <Store className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Fame POS</h1>
            <p className="text-xs text-slate-400">
              {currentUser.role === UserRole.SUPER_ADMIN ? 'System Control' : currentTenant.name}
            </p>
          </div>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            // Filter items based on user role
            if (!item.roles.includes(currentUser.role)) return null;

            return (
              <NavItem 
                key={item.label}
                icon={item.icon} 
                label={item.label} 
                active={currentView === item.view} 
                onClick={() => setCurrentView(item.view)} 
              />
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center space-x-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-bold">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400 truncate">{currentUser.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 py-2 rounded-md transition-colors text-sm"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative bg-gray-50">
        <div className="h-full w-full overflow-y-auto scrollbar-hide">
          {currentView === 'super-admin' && <SuperAdminPortal user={currentUser} />}
          
          {/* Conditional Dashboard Rendering based on Role */}
          {currentView === 'dashboard' && (
             currentUser.role === UserRole.TENANT_ADMIN 
               ? <TenantAdminPortal tenant={currentTenant} user={currentUser} />
               : currentUser.role === UserRole.MANAGER 
                 ? <ManagerDashboard tenant={currentTenant} user={currentUser} /> // Use new Manager Dashboard
                 : <Dashboard tenant={currentTenant} user={currentUser} />
          )}

          {currentView === 'pos' && <PosTerminal tenant={currentTenant} user={currentUser} />}
          {currentView === 'architecture' && <SystemArchitecture />}
          {currentView === 'profile' && <UserProfile user={currentUser} onUpdate={handleUpdateUser} />}
          {currentView === 'staff' && (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <Users className="w-16 h-16 mb-4 opacity-20" />
              <h3 className="text-xl font-semibold text-gray-600">Staff Management</h3>
              <p className="text-sm">Please use the Dashboard to manage users.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void }> = ({ 
  icon, label, active, onClick 
}) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-md transition-all duration-200 ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium text-sm">{label}</span>
  </button>
);

export default App;
