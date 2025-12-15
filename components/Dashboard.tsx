import React, { useState, useEffect } from 'react';
import { Tenant, User, Sale } from '../types';
import { MOCK_SALES, MOCK_PRODUCTS } from '../constants';
import { generateBusinessInsights } from '../services/geminiService';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { BrainCircuit, TrendingUp, DollarSign, Package, Loader2, Clock, AlertTriangle } from 'lucide-react';

interface DashboardProps {
  tenant: Tenant;
  user: User;
}

export const Dashboard: React.FC<DashboardProps> = ({ tenant, user }) => {
  const [insights, setInsights] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Filter sales for this tenant
  const tenantSales = MOCK_SALES.filter(s => s.tenantId === tenant.id);
  const tenantProducts = MOCK_PRODUCTS.filter(p => p.tenantId === tenant.id);

  const totalRevenue = tenantSales.reduce((acc, curr) => acc + curr.total, 0);
  const totalTransactions = tenantSales.length;

  const chartData = [
    { name: 'Mon', sales: 4000 },
    { name: 'Tue', sales: 3000 },
    { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 },
    { name: 'Fri', sales: 1890 },
    { name: 'Sat', sales: 2390 },
    { name: 'Sun', sales: 3490 },
  ];

  const handleGetInsights = async () => {
    setLoadingInsights(true);
    const result = await generateBusinessInsights(tenantSales, tenantProducts, tenant.name);
    setInsights(result);
    setLoadingInsights(false);
  };

  // Billing Banner Logic
  const getBillingAlert = () => {
      if (!tenant.subscription) return null; // Fallback for old mock data
      
      const { status, trialEndsAt } = tenant.subscription;
      
      if (status === 'trial' && trialEndsAt) {
          const daysLeft = Math.ceil((new Date(trialEndsAt).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
          return (
              <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 mb-6 flex items-start">
                  <Clock className="w-5 h-5 text-indigo-500 mr-3 mt-0.5" />
                  <div>
                      <h4 className="text-sm font-bold text-indigo-800">Free Trial Active</h4>
                      <p className="text-sm text-indigo-700">You have {daysLeft} days remaining in your free trial. Upgrade now to keep advanced features.</p>
                  </div>
                  <button className="ml-auto text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700">Upgrade</button>
              </div>
          );
      }
      
      if (status === 'past_due') {
           return (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 flex items-start">
                  <AlertTriangle className="w-5 h-5 text-red-500 mr-3 mt-0.5" />
                  <div>
                      <h4 className="text-sm font-bold text-red-800">Payment Failed</h4>
                      <p className="text-sm text-red-700">Your last payment was unsuccessful. Please update your payment method to avoid suspension.</p>
                  </div>
                  <button className="ml-auto text-xs bg-red-600 text-white px-3 py-1.5 rounded-md hover:bg-red-700">Pay Now</button>
              </div>
          );
      }
      return null;
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Executive Dashboard</h2>
          <p className="text-gray-500">Welcome back, {user.name}</p>
        </div>
        <div className="flex space-x-2">
            <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-semibold uppercase tracking-wide self-center">
                {tenant.subscriptionPlan} Plan
            </span>
        </div>
      </header>

      {/* Billing Alerts */}
      {getBillingAlert()}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`${tenant.currency}${totalRevenue.toFixed(2)}`} 
          icon={<DollarSign className="text-emerald-500" />}
          trend="+12.5%" 
        />
        <StatCard 
          title="Transactions" 
          value={totalTransactions.toString()} 
          icon={<TrendingUp className="text-blue-500" />}
          trend="+5.2%" 
        />
        <StatCard 
          title="Active Products" 
          value={tenantProducts.length.toString()} 
          icon={<Package className="text-purple-500" />}
          trend="Stable" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-6">Revenue Overview</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                    cursor={{fill: '#f3f4f6'}}
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="sales" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <BrainCircuit className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-gray-800">Gemini AI Assistant</h3>
            </div>
            {!insights && (
              <button 
                onClick={handleGetInsights}
                disabled={loadingInsights}
                className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full hover:bg-indigo-100 transition-colors disabled:opacity-50"
              >
                {loadingInsights ? 'Analyzing...' : 'Analyze Data'}
              </button>
            )}
          </div>
          
          <div className="flex-1 bg-gray-50 rounded-lg p-4 border border-dashed border-gray-200 overflow-y-auto">
            {loadingInsights ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                <span className="text-sm">Gemini is crunching numbers...</span>
              </div>
            ) : insights ? (
              <div className="prose prose-sm prose-indigo text-gray-600">
                <div className="whitespace-pre-line leading-relaxed">{insights}</div>
                <button 
                  onClick={() => setInsights('')}
                  className="mt-4 text-xs text-gray-400 underline hover:text-gray-600"
                >
                  Clear & Analyze Again
                </button>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-center text-gray-400 text-sm p-4">
                Click "Analyze Data" to get real-time business intelligence tailored for {tenant.type}.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string, value: string, icon: React.ReactNode, trend: string }> = ({ 
  title, value, icon, trend 
}) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
      </div>
      <div className="p-2 bg-gray-50 rounded-lg">
        {icon}
      </div>
    </div>
    <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
      {trend} from last month
    </span>
  </div>
);
