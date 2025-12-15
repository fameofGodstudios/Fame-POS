

import React, { useState, useEffect } from 'react';
import { User, Tenant, TenantType } from '../types';
import { SAMPLE_TENANTS, MOCK_ADMIN_LOGS, MOCK_SUBSCRIPTION_PLANS, MOCK_INVOICES, DEFAULT_CMS_CONTENT } from '../constants';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  Users, Server, DollarSign, Activity, AlertTriangle, Shield, Settings, 
  CreditCard, FileText, Search, MoreVertical, CheckCircle, XCircle,
  TrendingUp, Database, Bell, Lock, X, Plus, Save, Loader2, Building2,
  Edit2, Trash2, Ban, PlayCircle, MoreHorizontal, CheckSquare, Globe,
  Image as ImageIcon, Upload, Video, Download, RefreshCw
} from 'lucide-react';

interface SuperAdminProps {
  user: User;
}

type AdminTab = 'dashboard' | 'tenants' | 'plans' | 'billing' | 'settings' | 'security' | 'logs' | 'marketing';

// --- Mock API Helper for "Real Environment" Feel ---
const mockApiCall = async (endpoint: string, payload: any): Promise<{ success: boolean, message: string }> => {
  return new Promise((resolve) => {
    console.log(`[API REQUEST] POST ${endpoint}`, payload);
    setTimeout(() => {
      resolve({ success: true, message: 'Operation completed successfully.' });
    }, 800 + Math.random() * 500); // Random latency between 800ms and 1.3s
  });
};

export const SuperAdminPortal: React.FC<SuperAdminProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Administration</h1>
          <p className="text-sm text-gray-500">System Control Center</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-medium text-indigo-700">System Operational</span>
          </div>
          <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer transition-colors">
            <Bell size={16} />
          </div>
        </div>
      </div>

      {/* Internal Navigation */}
      <div className="bg-white border-b border-gray-200 px-8 sticky top-[73px] z-10 shadow-sm">
        <nav className="flex space-x-8 overflow-x-auto scrollbar-hide">
          <TabButton id="dashboard" label="Overview" icon={<Activity size={18}/>} active={activeTab} onClick={setActiveTab} />
          <TabButton id="tenants" label="Tenants" icon={<Users size={18}/>} active={activeTab} onClick={setActiveTab} />
          <TabButton id="plans" label="Plans" icon={<Database size={18}/>} active={activeTab} onClick={setActiveTab} />
          <TabButton id="billing" label="Billing" icon={<CreditCard size={18}/>} active={activeTab} onClick={setActiveTab} />
          <TabButton id="marketing" label="Marketing CMS" icon={<Globe size={18}/>} active={activeTab} onClick={setActiveTab} />
          <TabButton id="logs" label="Logs" icon={<FileText size={18}/>} active={activeTab} onClick={setActiveTab} />
          <TabButton id="security" label="Security" icon={<Shield size={18}/>} active={activeTab} onClick={setActiveTab} />
          <TabButton id="settings" label="Settings" icon={<Settings size={18}/>} active={activeTab} onClick={setActiveTab} />
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto animate-in fade-in duration-300">
          {activeTab === 'dashboard' && <AdminDashboard />}
          {activeTab === 'tenants' && <TenantManagement />}
          {activeTab === 'plans' && <PlansManagement />}
          {activeTab === 'billing' && <BillingOverview />}
          {activeTab === 'marketing' && <MarketingCMS />}
          {activeTab === 'logs' && <SystemLogs />}
          {activeTab === 'security' && <SecurityCenter />}
          {activeTab === 'settings' && <GlobalSettings />}
        </div>
      </div>
    </div>
  );
};

const TabButton: React.FC<{ id: AdminTab, label: string, icon: React.ReactNode, active: AdminTab, onClick: (t: AdminTab) => void }> = ({ 
  id, label, icon, active, onClick 
}) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center space-x-2 py-4 px-1 border-b-2 transition-all font-medium text-sm whitespace-nowrap ${
      active === id 
        ? 'border-indigo-600 text-indigo-600' 
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

// --- Sub-Components ---

const SystemLogs = () => {
    const handleExportCSV = () => {
        // 1. Define Headers
        const headers = ['Log ID,Time,Severity,Action,User,Details'];
        
        // 2. Map Data to CSV Rows
        const rows = MOCK_ADMIN_LOGS.map(log => {
            // Escape quotes to prevent CSV breakage
            const cleanAction = log.action.replace(/"/g, '""');
            const cleanUser = log.user.replace(/"/g, '""');
            const cleanDetails = log.details.replace(/"/g, '""');
            
            return `${log.id},"${log.time}",${log.severity},"${cleanAction}","${cleanUser}","${cleanDetails}"`;
        });

        // 3. Combine
        const csvContent = [headers, ...rows].join('\n');

        // 4. Create Blob and Download Link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `system_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">System Audit Logs</h2>
                <div className="flex gap-2">
                     <button 
                        onClick={handleExportCSV}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium bg-white hover:bg-gray-50 text-gray-700 shadow-sm transition-colors"
                     >
                        <Download size={16} />
                        Export CSV
                     </button>
                </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                 <table className="min-w-full divide-y divide-gray-200 text-sm">
                     <thead className="bg-gray-50">
                         <tr>
                             <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Time</th>
                             <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Severity</th>
                             <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Action</th>
                             <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">User</th>
                             <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Details</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-200">
                         {MOCK_ADMIN_LOGS.map(log => (
                             <tr key={log.id} className="hover:bg-gray-50">
                                 <td className="px-6 py-4 text-gray-500">{log.time}</td>
                                 <td className="px-6 py-4">
                                     <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                         log.severity === 'error' ? 'bg-red-100 text-red-700' :
                                         log.severity === 'warning' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                                     }`}>
                                         {log.severity}
                                     </span>
                                 </td>
                                 <td className="px-6 py-4 font-mono text-gray-700">{log.action}</td>
                                 <td className="px-6 py-4 text-gray-600">{log.user}</td>
                                 <td className="px-6 py-4 text-gray-500 truncate max-w-xs">{log.details}</td>
                             </tr>
                         ))}
                     </tbody>
                 </table>
            </div>
        </div>
    );
};

const SecurityCenter = () => {
    // Interactive State
    const [config, setConfig] = useState({
        twoFactor: true,
        sessionTimeout: true,
        ipWhitelist: false
    });
    
    // Loading State for individual toggles
    const [loading, setLoading] = useState<{[key: string]: boolean}>({});
    const [toast, setToast] = useState('');

    const handleToggle = async (key: keyof typeof config, label: string) => {
        setLoading(prev => ({ ...prev, [key]: true }));
        const newValue = !config[key];

        try {
            // Simulate Backend Call
            await mockApiCall('/api/admin/security/update', { setting: key, value: newValue });
            
            setConfig(prev => ({ ...prev, [key]: newValue }));
            setToast(`${label} ${newValue ? 'Enabled' : 'Disabled'} Successfully`);
            setTimeout(() => setToast(''), 3000);
        } catch (e) {
            setToast('Failed to update settings');
        } finally {
            setLoading(prev => ({ ...prev, [key]: false }));
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Security Center</h2>
            
            {toast && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center animate-in fade-in slide-in-from-top-2">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center"><Shield className="mr-2 text-green-600"/> Security Status</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-100">
                            <span className="text-green-800 font-medium">System Integrity</span>
                            <CheckCircle size={20} className="text-green-600" />
                        </div>
                        <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-100">
                            <span className="text-green-800 font-medium">Database Encryption</span>
                            <CheckCircle size={20} className="text-green-600" />
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <span className="text-gray-700 font-medium">Last Security Audit</span>
                            <span className="text-sm text-gray-500">2 days ago</span>
                        </div>
                    </div>
                </div>
                
                 <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center"><Lock className="mr-2 text-indigo-600"/> Access Controls</h3>
                    <div className="space-y-4">
                         {/* 2FA Toggle */}
                         <div className="flex items-center justify-between">
                             <span className="text-sm text-gray-600">Two-Factor Auth Enforcement</span>
                             <button 
                                onClick={() => handleToggle('twoFactor', '2FA Enforcement')}
                                disabled={loading.twoFactor}
                                className={`w-11 h-6 rounded-full relative transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${config.twoFactor ? 'bg-indigo-600' : 'bg-gray-200'}`}
                             >
                                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out ${config.twoFactor ? 'translate-x-5' : 'translate-x-0'}`}>
                                    {loading.twoFactor && <Loader2 className="w-full h-full p-0.5 animate-spin text-indigo-600" />}
                                </span>
                             </button>
                         </div>

                         {/* Session Timeout Toggle */}
                         <div className="flex items-center justify-between">
                             <span className="text-sm text-gray-600">Admin Session Timeout (15m)</span>
                             <button 
                                onClick={() => handleToggle('sessionTimeout', 'Session Timeout')}
                                disabled={loading.sessionTimeout}
                                className={`w-11 h-6 rounded-full relative transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${config.sessionTimeout ? 'bg-indigo-600' : 'bg-gray-200'}`}
                             >
                                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out ${config.sessionTimeout ? 'translate-x-5' : 'translate-x-0'}`}>
                                    {loading.sessionTimeout && <Loader2 className="w-full h-full p-0.5 animate-spin text-indigo-600" />}
                                </span>
                             </button>
                         </div>

                         {/* IP Whitelist Toggle */}
                         <div className="flex items-center justify-between">
                             <span className="text-sm text-gray-600">IP Whitelisting (Admin Only)</span>
                             <button 
                                onClick={() => handleToggle('ipWhitelist', 'IP Whitelisting')}
                                disabled={loading.ipWhitelist}
                                className={`w-11 h-6 rounded-full relative transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${config.ipWhitelist ? 'bg-indigo-600' : 'bg-gray-200'}`}
                             >
                                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 ease-in-out ${config.ipWhitelist ? 'translate-x-5' : 'translate-x-0'}`}>
                                     {loading.ipWhitelist && <Loader2 className="w-full h-full p-0.5 animate-spin text-indigo-600" />}
                                </span>
                             </button>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const GlobalSettings = () => {
    const [settings, setSettings] = useState({
        platformName: 'Fame POS',
        supportEmail: 'support@famepos.com',
        maintenanceMode: false
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isTogglingMode, setIsTogglingMode] = useState(false);
    const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await mockApiCall('/api/admin/settings', settings);
            setMessage({ type: 'success', text: 'Platform settings saved successfully.' });
        } catch (e) {
            setMessage({ type: 'error', text: 'Failed to save settings.' });
        } finally {
            setIsSaving(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const toggleMaintenanceMode = async () => {
        if (!window.confirm(settings.maintenanceMode 
            ? "Are you sure you want to disable maintenance mode? Tenants will regain access." 
            : "WARNING: Enabling maintenance mode will prevent tenants from logging in. Continue?")) {
            return;
        }

        setIsTogglingMode(true);
        try {
            const newValue = !settings.maintenanceMode;
            await mockApiCall('/api/admin/maintenance', { enabled: newValue });
            setSettings(prev => ({ ...prev, maintenanceMode: newValue }));
            setMessage({ type: newValue ? 'error' : 'success', text: `Maintenance Mode ${newValue ? 'ENABLED' : 'DISABLED'}` });
        } catch (e) {
            setMessage({ type: 'error', text: 'Failed to toggle maintenance mode.' });
        } finally {
            setIsTogglingMode(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Platform Settings</h2>
            
            {message && (
                <div className={`border px-4 py-3 rounded-lg flex items-center animate-in fade-in slide-in-from-top-2 ${
                    message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                    {message.type === 'success' ? <CheckCircle className="w-5 h-5 mr-2"/> : <AlertTriangle className="w-5 h-5 mr-2"/>}
                    {message.text}
                </div>
            )}

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="space-y-6 max-w-2xl">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Platform Name</label>
                        <input 
                            type="text" 
                            value={settings.platformName}
                            onChange={(e) => setSettings({...settings, platformName: e.target.value})}
                            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Global Support Email</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><Settings size={16}/></span>
                            <input 
                                type="email" 
                                value={settings.supportEmail}
                                onChange={(e) => setSettings({...settings, supportEmail: e.target.value})}
                                className="w-full pl-9 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Maintenance Mode</label>
                        <div className={`p-4 border rounded-lg flex items-start transition-colors ${settings.maintenanceMode ? 'bg-red-100 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                            <AlertTriangle className={`${settings.maintenanceMode ? 'text-red-600' : 'text-gray-400'} mr-3 flex-shrink-0`} />
                            <div className="flex-1">
                                 <h4 className={`font-bold text-sm ${settings.maintenanceMode ? 'text-red-800' : 'text-gray-700'}`}>
                                     {settings.maintenanceMode ? 'System is in Maintenance Mode' : 'Danger Zone'}
                                 </h4>
                                 <p className={`text-xs mt-1 mb-3 ${settings.maintenanceMode ? 'text-red-700' : 'text-gray-500'}`}>
                                     {settings.maintenanceMode 
                                        ? 'All tenant access is currently suspended. Only Super Admins can log in.' 
                                        : 'Activating maintenance mode will prevent all tenants from accessing their dashboards instantly.'}
                                 </p>
                                 <button 
                                    onClick={toggleMaintenanceMode}
                                    disabled={isTogglingMode}
                                    className={`px-3 py-1.5 rounded text-xs font-bold border shadow-sm transition-all flex items-center ${
                                        settings.maintenanceMode 
                                        ? 'bg-white text-red-600 border-red-200 hover:bg-red-50' 
                                        : 'bg-white text-red-600 border-gray-300 hover:bg-red-50 hover:border-red-200'
                                    }`}
                                 >
                                    {isTogglingMode && <Loader2 className="animate-spin mr-2 h-3 w-3" />}
                                    {settings.maintenanceMode ? 'Disable Maintenance Mode' : 'Enable Maintenance Mode'}
                                 </button>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                        <button 
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm flex items-center disabled:opacity-70"
                        >
                            {isSaving ? <Loader2 className="animate-spin mr-2 h-4 w-4"/> : <Save className="mr-2 h-4 w-4"/>}
                            Save Configuration
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ... MarketingCMS, AdminDashboard, TenantManagement, PlansManagement, BillingOverview components remain unchanged ...
// They are re-included below to ensure the file is complete as requested for "Full Content" return.

const MarketingCMS = () => {
  const [content, setContent] = useState(DEFAULT_CMS_CONTENT);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('fame_cms_content');
    if (saved) {
      setContent({...DEFAULT_CMS_CONTENT, ...JSON.parse(saved)});
    }
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      localStorage.setItem('fame_cms_content', JSON.stringify(content));
      setIsSaving(false);
      setSaveMessage('Website content updated successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    }, 1000);
  };

  const updateHero = (field: string, value: string) => {
    setContent({ ...content, hero: { ...content.hero, [field]: value } });
  };

  const updateTestimonial = (index: number, field: string, value: string) => {
    const newTestimonials = [...content.testimonials];
    newTestimonials[index] = { ...newTestimonials[index], [field]: value };
    setContent({ ...content, testimonials: newTestimonials });
  };

  const addTestimonial = () => {
    setContent({
        ...content,
        testimonials: [...content.testimonials, { quote: "New testimonial...", author: "Name", role: "Role" }]
    });
  };

  const removeTestimonial = (index: number) => {
    const newTestimonials = content.testimonials.filter((_, i) => i !== index);
    setContent({ ...content, testimonials: newTestimonials });
  };

  const updateFeature = (index: number, field: string, value: string) => {
    const newFeatures = [...content.features];
    newFeatures[index] = { ...newFeatures[index], [field]: value };
    setContent({ ...content, features: newFeatures });
  };

  const updatePricing = (index: number, field: string, value: string | string[]) => {
    const newPricing = [...content.pricing];
    (newPricing[index] as any)[field] = value;
    setContent({ ...content, pricing: newPricing });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64String = reader.result as string;
              setContent({
                  ...content,
                  whyUs: { ...content.whyUs, imageUrl: base64String }
              });
          };
          reader.readAsDataURL(file);
      }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-center sticky top-0 bg-gray-50 py-4 z-20">
        <div>
           <h2 className="text-xl font-bold text-gray-900">Marketing Website CMS</h2>
           <p className="text-gray-500 text-sm">Update the content on the public landing page</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium flex items-center shadow-sm disabled:opacity-70 transition-all hover:-translate-y-0.5"
        >
          {isSaving ? <Loader2 className="animate-spin mr-2 h-4 w-4"/> : <Save className="mr-2 h-4 w-4"/>}
          Save Changes
        </button>
      </div>

      {saveMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center animate-in fade-in slide-in-from-top-2">
          <CheckCircle className="w-5 h-5 mr-2" />
          {saveMessage}
        </div>
      )}

      {/* Hero Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Hero Section</h3>
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Headline</label>
            <input 
              type="text" 
              className="w-full border border-gray-300 rounded-lg p-2.5" 
              value={content.hero.headline}
              onChange={(e) => updateHero('headline', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subheadline</label>
            <textarea 
              rows={3}
              className="w-full border border-gray-300 rounded-lg p-2.5" 
              value={content.hero.subheadline}
              onChange={(e) => updateHero('subheadline', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Badge Text</label>
                <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-lg p-2.5" 
                  value={content.hero.badge}
                  onChange={(e) => updateHero('badge', e.target.value)}
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Primary CTA</label>
                <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-lg p-2.5" 
                  value={content.hero.ctaPrimary}
                  onChange={(e) => updateHero('ctaPrimary', e.target.value)}
                />
             </div>
          </div>
          
          {/* Video Link */}
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
              <div className="flex items-center mb-2">
                  <Video className="w-4 h-4 mr-2 text-indigo-600" />
                  <label className="block text-sm font-bold text-indigo-800">Watch Demo Button Link</label>
              </div>
              <input 
                  type="url" 
                  placeholder="https://youtube.com/..."
                  className="w-full border border-indigo-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500" 
                  value={content.hero.demoVideoLink || ''}
                  onChange={(e) => updateHero('demoVideoLink', e.target.value)}
              />
              <p className="text-xs text-indigo-500 mt-1">Enter a YouTube or Vimeo URL. The button on the landing page will link to this address.</p>
          </div>
        </div>
      </div>

      {/* Why Us Section (Image Upload) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">"Why Us" Image</h3>
          <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Shop Owner Photo</label>
                  <p className="text-xs text-gray-500 mb-4">Upload a high-quality photo of a shop owner using Fame POS. This appears in the feature highlight section.</p>
                  
                  <div className="flex items-center space-x-4">
                      <label className="cursor-pointer bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center shadow-sm transition-colors">
                          <Upload className="w-4 h-4 mr-2"/>
                          Upload New Photo
                          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                      </label>
                      <span className="text-xs text-gray-400">Max size 2MB (Auto-compressed)</span>
                  </div>
              </div>
              <div className="w-full md:w-64 h-40 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden relative group">
                  <img 
                      src={content.whyUs?.imageUrl || "https://via.placeholder.com/400x300"} 
                      alt="Preview" 
                      className="w-full h-full object-cover" 
                  />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-xs font-medium flex items-center"><ImageIcon className="w-4 h-4 mr-1"/> Preview</span>
                  </div>
              </div>
          </div>
      </div>

      {/* Features Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Features Grid</h3>
        <div className="space-y-6">
          {content.features.map((feature, idx) => (
             <div key={idx} className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title</label>
                      <input 
                        type="text" 
                        className="w-full border border-gray-300 rounded p-2 text-sm" 
                        value={feature.title}
                        onChange={(e) => updateFeature(idx, 'title', e.target.value)}
                      />
                   </div>
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Icon Name (Lucide)</label>
                      <input 
                        type="text" 
                        className="w-full border border-gray-300 rounded p-2 text-sm" 
                        value={feature.icon}
                        onChange={(e) => updateFeature(idx, 'icon', e.target.value)}
                      />
                   </div>
                   <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                      <input 
                        type="text" 
                        className="w-full border border-gray-300 rounded p-2 text-sm" 
                        value={feature.desc}
                        onChange={(e) => updateFeature(idx, 'desc', e.target.value)}
                      />
                   </div>
                </div>
             </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h3 className="font-bold text-gray-900">Testimonials</h3>
            <button 
                onClick={addTestimonial}
                className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-100 font-bold flex items-center"
            >
                <Plus size={14} className="mr-1"/> Add New
            </button>
        </div>
        <div className="space-y-6">
          {content.testimonials.map((testi, idx) => (
             <div key={idx} className="bg-gray-50 p-4 rounded-lg border border-gray-100 relative group">
                <button 
                    onClick={() => removeTestimonial(idx)}
                    className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove Testimonial"
                >
                    <Trash2 size={16} />
                </button>
                <div className="grid grid-cols-1 gap-4">
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Quote</label>
                      <textarea 
                        rows={2}
                        className="w-full border border-gray-300 rounded p-2 text-sm" 
                        value={testi.quote}
                        onChange={(e) => updateTestimonial(idx, 'quote', e.target.value)}
                      />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Author</label>
                          <input 
                            type="text" 
                            className="w-full border border-gray-300 rounded p-2 text-sm" 
                            value={testi.author}
                            onChange={(e) => updateTestimonial(idx, 'author', e.target.value)}
                          />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Role</label>
                          <input 
                            type="text" 
                            className="w-full border border-gray-300 rounded p-2 text-sm" 
                            value={testi.role}
                            onChange={(e) => updateTestimonial(idx, 'role', e.target.value)}
                          />
                      </div>
                   </div>
                </div>
             </div>
          ))}
        </div>
      </div>

       {/* Pricing */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Pricing Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.pricing.map((plan, idx) => (
             <div key={idx} className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="space-y-4">
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Plan Name</label>
                      <input 
                        type="text" 
                        className="w-full border border-gray-300 rounded p-2 text-sm font-bold" 
                        value={plan.title}
                        onChange={(e) => updatePricing(idx, 'title', e.target.value)}
                      />
                   </div>
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Price Display</label>
                      <input 
                        type="text" 
                        className="w-full border border-gray-300 rounded p-2 text-sm" 
                        value={plan.price}
                        onChange={(e) => updatePricing(idx, 'price', e.target.value)}
                      />
                   </div>
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Features (comma separated)</label>
                      <textarea 
                        rows={4}
                        className="w-full border border-gray-300 rounded p-2 text-sm" 
                        value={plan.features.join(', ')}
                        onChange={(e) => updatePricing(idx, 'features', e.target.value.split(',').map(s => s.trim()))}
                      />
                   </div>
                </div>
             </div>
          ))}
        </div>
      </div>

    </div>
  );
};

const AdminDashboard = () => {
  const data = [
    { name: 'Jan', revenue: 14000000, tenants: 120 },
    { name: 'Feb', revenue: 19250000, tenants: 135 },
    { name: 'Mar', revenue: 27300000, tenants: 160 },
    { name: 'Apr', revenue: 32200000, tenants: 178 },
    { name: 'May', revenue: 40250000, tenants: 194 },
    { name: 'Jun', revenue: 49000000, tenants: 210 },
  ];

  const pieData = [
    { name: 'Hardware', value: 45, color: '#4f46e5' },
    { name: 'Retail', value: 30, color: '#10b981' },
    { name: 'Supermarket', value: 25, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Tenants" value="210" change="+12 this month" icon={<Users className="text-blue-600"/>} color="bg-blue-50" />
        <StatCard title="Monthly Revenue" value="USh 49.8M" change="+18.2%" icon={<DollarSign className="text-green-600"/>} color="bg-green-50" />
        <StatCard title="Avg Server Load" value="24%" change="Normal" icon={<Server className="text-purple-600"/>} color="bg-purple-50" />
        <StatCard title="Active Users" value="842" change="+54 this week" icon={<Activity className="text-orange-600"/>} color="bg-orange-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="font-bold text-gray-800 mb-4">Platform Growth (MRR)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChartComponent data={data} />
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="font-bold text-gray-800 mb-4">Tenant Distribution</h3>
          <div className="h-64 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center space-x-4 text-xs text-gray-500 mt-2">
              {pieData.map(p => (
                <div key={p.name} className="flex items-center">
                  <span className="w-2 h-2 rounded-full mr-1" style={{backgroundColor: p.color}}></span>
                  {p.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AreaChartComponent = ({ data }: { data: any[] }) => (
    <AreaChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
            </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
        <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} formatter={(value: number) => `USh ${(value/1000000).toFixed(1)}M`} />
        <Area type="monotone" dataKey="revenue" stroke="#4f46e5" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={3} activeDot={{r: 6}} />
    </AreaChart>
);

const TenantManagement = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [tenants, setTenants] = useState(() => SAMPLE_TENANTS.map(t => ({...t, status: t.id === 'tenant_003' ? 'Suspended' : 'Active', joined: '2023-09-15', owner: 'John Doe' })));
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingTenantId, setEditingTenantId] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        type: 'Hardware Store',
        plan: 'Basic',
        ownerEmail: ''
    });

    const openCreateModal = () => {
        setEditingTenantId(null);
        setFormData({ name: '', type: 'Hardware Store', plan: 'Basic', ownerEmail: '' });
        setIsModalOpen(true);
    };

    const openEditModal = (tenant: any) => {
        setEditingTenantId(tenant.id);
        setFormData({
            name: tenant.name,
            type: tenant.type,
            plan: tenant.subscriptionPlan,
            ownerEmail: tenant.owner
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        await new Promise(resolve => setTimeout(resolve, 800));

        if (editingTenantId) {
            setTenants(tenants.map(t => t.id === editingTenantId ? {
                ...t,
                name: formData.name,
                type: formData.type as any,
                subscriptionPlan: formData.plan as any,
                owner: formData.ownerEmail
            } : t));
        } else {
            const newTenant: any = {
                id: `tenant_${crypto.randomUUID()}`,
                name: formData.name,
                type: formData.type,
                subscriptionPlan: formData.plan,
                status: 'Active',
                owner: formData.ownerEmail,
                currency: 'UGX',
                subscription: {
                    status: 'trial',
                    planId: formData.plan.toLowerCase()
                }
            };
            setTenants([newTenant, ...tenants]);
        }
        
        setIsSubmitting(false);
        setIsModalOpen(false);
    };

    const toggleStatus = (id: string) => {
        setTenants(tenants.map(t => {
            if (t.id === id) {
                const newStatus = t.status === 'Active' ? 'Suspended' : 'Active';
                return { ...t, status: newStatus };
            }
            return t;
        }));
    };

    const deleteTenant = (id: string) => {
        if (window.confirm("Are you sure you want to delete this tenant? This action cannot be undone.")) {
            setTenants(tenants.filter(t => t.id !== id));
        }
    };

    const filteredTenants = tenants.filter(t => 
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.owner.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 relative">
            <div className="flex justify-between items-center">
                <div className="relative w-96">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                        type="text" 
                        placeholder="Search tenants by name or owner..." 
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-shadow"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button 
                    onClick={openCreateModal}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-md shadow-indigo-200 flex items-center hover:translate-y-[-1px]"
                >
                    <Plus size={18} className="mr-2" />
                    Add New Tenant
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenant Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Owner</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200 text-sm">
                        {filteredTenants.map(tenant => (
                            <tr key={tenant.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="h-9 w-9 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold mr-3 text-xs shadow-sm">
                                            {tenant.name.substring(0,2).toUpperCase()}
                                        </div>
                                        <div className="font-medium text-gray-900">{tenant.name}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{tenant.type}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full text-xs font-medium border border-gray-200">
                                        {tenant.subscriptionPlan}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {tenant.status === 'Active' ? (
                                        <span className="flex items-center text-green-700 text-xs font-medium bg-green-50 px-2.5 py-1 rounded-full w-fit border border-green-100">
                                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></div> Active
                                        </span>
                                    ) : (
                                        <span className="flex items-center text-red-700 text-xs font-medium bg-red-50 px-2.5 py-1 rounded-full w-fit border border-red-100">
                                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></div> Suspended
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{tenant.owner}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex items-center justify-end space-x-3">
                                        <button 
                                            onClick={() => openEditModal(tenant)}
                                            className="text-gray-400 hover:text-indigo-600 transition-colors"
                                            title="Edit Tenant"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button 
                                            onClick={() => deleteTenant(tenant.id)}
                                            className="text-gray-400 hover:text-red-600 transition-colors"
                                            title="Delete Tenant"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                        <button 
                                            onClick={() => toggleStatus(tenant.id)}
                                            className={`text-gray-400 transition-colors ${tenant.status === 'Active' ? 'hover:text-orange-500' : 'hover:text-green-500'}`}
                                            title={tenant.status === 'Active' ? "Suspend Tenant" : "Activate Tenant"}
                                        >
                                            <Ban size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-900">{editingTenantId ? 'Edit Tenant' : 'Add New Tenant'}</h3>
                            <button onClick={() => setIsModalOpen(false)}><X size={20} className="text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                                <input 
                                    type="text" 
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Business Type</label>
                                <select 
                                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                                    value={formData.type}
                                    onChange={e => setFormData({...formData, type: e.target.value})}
                                >
                                    <option>Hardware Store</option>
                                    <option>Supermarket</option>
                                    <option>Fashion Retail</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subscription Plan</label>
                                <select 
                                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                                    value={formData.plan}
                                    onChange={e => setFormData({...formData, plan: e.target.value})}
                                >
                                    <option>Basic</option>
                                    <option>Pro</option>
                                    <option>Enterprise</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Owner Email</label>
                                <input 
                                    type="email" 
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
                                    value={formData.ownerEmail}
                                    onChange={e => setFormData({...formData, ownerEmail: e.target.value})}
                                />
                            </div>
                            
                            <div className="pt-4 flex justify-end space-x-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
                                <button 
                                    type="submit" 
                                    disabled={isSubmitting}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center"
                                >
                                    {isSubmitting && <Loader2 className="animate-spin mr-2 h-4 w-4" />}
                                    {editingTenantId ? 'Save Changes' : 'Create Tenant'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const PlansManagement = () => {
    const [plans, setPlans] = useState(MOCK_SUBSCRIPTION_PLANS);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPlan, setCurrentPlan] = useState<any>(null);

    const handleDelete = (id: string) => {
        if(window.confirm('Are you sure you want to delete this plan?')) {
            setPlans(plans.filter(p => p.id !== id));
        }
    };

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        
        const newPlanData = {
            name: formData.get('name') as string,
            price: Number(formData.get('price')),
            features: (formData.get('features') as string).split('\n').filter(f => f.trim() !== ''),
        };

        if (currentPlan) {
            setPlans(plans.map(p => p.id === currentPlan.id ? { ...p, ...newPlanData } : p));
        } else {
            setPlans([...plans, { 
                id: `plan-${Date.now()}`, 
                tenants: 0, 
                ...newPlanData 
            }]);
        }
        setIsModalOpen(false);
        setCurrentPlan(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                 <h2 className="text-xl font-bold text-gray-900">Subscription Plans</h2>
                 <button 
                    onClick={() => { setCurrentPlan(null); setIsModalOpen(true); }}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center shadow-sm"
                 >
                     <Plus size={16} className="mr-2"/> New Plan
                 </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map(plan => (
                    <div key={plan.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-lg text-gray-900">{plan.name}</h3>
                            <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-bold">USh {plan.price.toLocaleString()}/mo</span>
                        </div>
                        <div className="text-3xl font-bold mb-6">{plan.tenants} <span className="text-sm font-normal text-gray-500">Active Tenants</span></div>
                        <ul className="space-y-2 mb-6 flex-1">
                            {plan.features.map((f: string, i: number) => (
                                <li key={i} className="flex items-start text-sm text-gray-600">
                                    <CheckCircle size={14} className="text-green-500 mr-2 mt-0.5 flex-shrink-0" /> 
                                    <span>{f}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex gap-2 mt-auto">
                             <button 
                                onClick={() => { setCurrentPlan(plan); setIsModalOpen(true); }}
                                className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                             >
                                Edit
                             </button>
                             <button 
                                onClick={() => handleDelete(plan.id)}
                                className="p-2 border border-gray-300 text-gray-500 rounded-lg hover:text-red-600 hover:border-red-200 transition-colors"
                             >
                                <Trash2 size={16}/>
                             </button>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6 animate-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">{currentPlan ? 'Edit Plan' : 'Create New Plan'}</h3>
                            <button onClick={() => setIsModalOpen(false)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
                        </div>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Plan Name</label>
                                <input name="name" type="text" defaultValue={currentPlan?.name} required className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g. Enterprise" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Price (USh)</label>
                                <input name="price" type="number" defaultValue={currentPlan?.price} required className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="0" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Features (One per line)</label>
                                <textarea name="features" rows={5} defaultValue={currentPlan?.features.join('\n')} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="Feature 1&#10;Feature 2&#10;Feature 3"></textarea>
                            </div>
                            
                            <div className="pt-4 flex justify-end space-x-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                                    {currentPlan ? 'Save Changes' : 'Create Plan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const BillingOverview = () => (
    <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">Billing & Invoices</h2>
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
             <table className="min-w-full divide-y divide-gray-200 text-sm">
                 <thead className="bg-gray-50">
                     <tr>
                         <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Invoice ID</th>
                         <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Tenant</th>
                         <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Amount</th>
                         <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Date</th>
                         <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Status</th>
                         <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Action</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-200">
                     {MOCK_INVOICES.map(inv => (
                         <tr key={inv.id} className="hover:bg-gray-50">
                             <td className="px-6 py-4 font-mono text-gray-600">{inv.id}</td>
                             <td className="px-6 py-4 font-medium text-gray-900">{inv.tenant}</td>
                             <td className="px-6 py-4">USh {inv.amount.toLocaleString()}</td>
                             <td className="px-6 py-4 text-gray-500">{inv.date}</td>
                             <td className="px-6 py-4">
                                 <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${inv.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                     {inv.status}
                                 </span>
                             </td>
                             <td className="px-6 py-4 text-right">
                                 <button className="text-indigo-600 hover:underline">Download PDF</button>
                             </td>
                         </tr>
                     ))}
                 </tbody>
             </table>
        </div>
    </div>
);

const StatCard = ({ title, value, change, icon, color }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
      <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full mt-2 inline-block">
        {change}
      </span>
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      {icon}
    </div>
  </div>
);

