
import React, { useState } from 'react';
import { Tenant, User, Product, Sale } from '../types';
import { MOCK_SALES, MOCK_PRODUCTS, MOCK_EXPENSES, MOCK_BRANCHES, SAMPLE_USERS } from '../constants';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, DollarSign, CreditCard, ShoppingBag, Users, Printer, Download, Filter, Calendar, Layers, Activity 
} from 'lucide-react';

interface AnalyticsProps {
  tenant: Tenant;
}

type ReportTab = 'dashboard' | 'sales' | 'profit_loss' | 'inventory' | 'staff';

export const AnalyticsModule: React.FC<AnalyticsProps> = ({ tenant }) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('dashboard');
  const [dateRange, setDateRange] = useState('30days');
  const [selectedBranch, setSelectedBranch] = useState('all');

  // --- DATA PREPARATION ---
  
  // Filter Data based on Tenant
  const allSales = MOCK_SALES.filter(s => s.tenantId === tenant.id);
  const products = MOCK_PRODUCTS.filter(p => p.tenantId === tenant.id);
  const expenses = MOCK_EXPENSES.filter(e => e.tenantId === tenant.id);
  
  // Calculate Totals
  const totalRevenue = allSales.reduce((sum, s) => sum + s.total, 0);
  
  // Estimate COGS (Cost of Goods Sold)
  // In a real app, this comes from line items. Here we simulate using a weighted average margin from products.
  const avgMargin = products.reduce((acc, p) => acc + ((p.price - (p.cost || 0)) / p.price), 0) / (products.length || 1);
  const estimatedCOGS = totalRevenue * (1 - avgMargin);
  const grossProfit = totalRevenue - estimatedCOGS;
  
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - totalExpenses;
  const tax = netProfit * 0.15; // Simulated 15% Tax

  // --- CHARTS DATA ---
  
  // Sales Trend (Simulated daily distribution)
  const salesTrendData = [
      { name: 'Mon', revenue: totalRevenue * 0.12, profit: grossProfit * 0.12 },
      { name: 'Tue', revenue: totalRevenue * 0.15, profit: grossProfit * 0.15 },
      { name: 'Wed', revenue: totalRevenue * 0.10, profit: grossProfit * 0.10 },
      { name: 'Thu', revenue: totalRevenue * 0.18, profit: grossProfit * 0.18 },
      { name: 'Fri', revenue: totalRevenue * 0.25, profit: grossProfit * 0.25 },
      { name: 'Sat', revenue: totalRevenue * 0.15, profit: grossProfit * 0.15 },
      { name: 'Sun', revenue: totalRevenue * 0.05, profit: grossProfit * 0.05 },
  ];

  const categoryData = products.reduce((acc: any[], curr) => {
      const existing = acc.find(a => a.name === curr.category);
      if (existing) { existing.value += 1; } 
      else { acc.push({ name: curr.category, value: 1 }); }
      return acc;
  }, []);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm no-print">
         <div className="flex space-x-2 overflow-x-auto w-full md:w-auto">
             <TabButton id="dashboard" label="Executive Dashboard" icon={<Activity size={16}/>} active={activeTab} onClick={setActiveTab} />
             <TabButton id="sales" label="Sales Analysis" icon={<TrendingUp size={16}/>} active={activeTab} onClick={setActiveTab} />
             <TabButton id="profit_loss" label="Profit & Loss" icon={<DollarSign size={16}/>} active={activeTab} onClick={setActiveTab} />
             <TabButton id="inventory" label="Inventory" icon={<Layers size={16}/>} active={activeTab} onClick={setActiveTab} />
             <TabButton id="staff" label="Staff Perf." icon={<Users size={16}/>} active={activeTab} onClick={setActiveTab} />
         </div>
         
         <div className="flex space-x-3 w-full md:w-auto">
             <select 
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 focus:ring-2 focus:ring-indigo-500"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
             >
                 <option value="7days">Last 7 Days</option>
                 <option value="30days">Last 30 Days</option>
                 <option value="thisMonth">This Month</option>
                 <option value="lastQuarter">Last Quarter</option>
             </select>
             
             <button onClick={handlePrint} className="flex items-center space-x-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-100 transition-colors">
                 <Printer size={16} /> <span className="hidden sm:inline">Print Report</span>
             </button>
             
             <button className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                 <Download size={16} /> <span className="hidden sm:inline">Export</span>
             </button>
         </div>
      </div>

      <div id="analytics-print-area">
          {/* Executive Dashboard View */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <KPI value={totalRevenue} label="Total Revenue" currency={tenant.currency} color="text-indigo-600" bg="bg-indigo-50" />
                    <KPI value={grossProfit} label="Gross Profit" currency={tenant.currency} color="text-emerald-600" bg="bg-emerald-50" />
                    <KPI value={totalExpenses} label="Expenses" currency={tenant.currency} color="text-red-600" bg="bg-red-50" />
                    <KPI value={netProfit} label="Net Profit" currency={tenant.currency} color="text-blue-600" bg="bg-blue-50" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-6">Revenue & Profit Trend</h3>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={salesTrendData}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                                    <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                                    <Area type="monotone" dataKey="revenue" stroke="#4f46e5" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} name="Revenue" />
                                    <Area type="monotone" dataKey="profit" stroke="#10b981" fillOpacity={1} fill="url(#colorProf)" strokeWidth={2} name="Profit" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-6">Sales by Category</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie 
                                        data={categoryData} 
                                        cx="50%" 
                                        cy="50%" 
                                        innerRadius={60} 
                                        outerRadius={80} 
                                        paddingAngle={5} 
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex flex-wrap justify-center gap-2 mt-4">
                            {categoryData.map((entry: any, index: number) => (
                                <div key={entry.name} className="flex items-center text-xs text-gray-500">
                                    <span className="w-2 h-2 rounded-full mr-1" style={{backgroundColor: COLORS[index % COLORS.length]}}></span>
                                    {entry.name}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
          )}

          {/* Profit & Loss View */}
          {activeTab === 'profit_loss' && (
              <div className="space-y-6">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                      <div className="p-6 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                          <div>
                              <h2 className="text-xl font-bold text-gray-900">Profit & Loss Statement</h2>
                              <p className="text-sm text-gray-500">Period: Last 30 Days</p>
                          </div>
                          <div className="text-right">
                              <p className="text-sm text-gray-500">Net Profit</p>
                              <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {tenant.currency}{netProfit.toFixed(2)}
                              </p>
                          </div>
                      </div>
                      <div className="p-8">
                          <table className="w-full text-sm">
                              <tbody>
                                  {/* Revenue Section */}
                                  <tr className="border-b border-gray-100">
                                      <td className="py-3 font-bold text-gray-800">Total Revenue</td>
                                      <td className="py-3 text-right font-bold text-gray-800">{tenant.currency}{totalRevenue.toFixed(2)}</td>
                                  </tr>
                                  
                                  {/* COGS Section */}
                                  <tr className="border-b border-gray-100">
                                      <td className="py-3 pl-4 text-gray-600">Cost of Goods Sold (COGS)</td>
                                      <td className="py-3 text-right text-red-500">({tenant.currency}{estimatedCOGS.toFixed(2)})</td>
                                  </tr>
                                  
                                  {/* Gross Profit */}
                                  <tr className="bg-gray-50 border-b border-gray-200">
                                      <td className="py-3 font-bold text-gray-900 pl-2">Gross Profit</td>
                                      <td className="py-3 text-right font-bold text-gray-900">{tenant.currency}{grossProfit.toFixed(2)}</td>
                                  </tr>

                                  {/* Expenses Section */}
                                  <tr><td colSpan={2} className="py-3 font-bold text-gray-800 pt-6">Operating Expenses</td></tr>
                                  {expenses.map(exp => (
                                      <tr key={exp.id} className="border-b border-gray-50">
                                          <td className="py-2 pl-4 text-gray-600">{exp.category} - {exp.description}</td>
                                          <td className="py-2 text-right text-red-500">({tenant.currency}{exp.amount.toFixed(2)})</td>
                                      </tr>
                                  ))}
                                  <tr className="border-b border-gray-200">
                                      <td className="py-3 pl-4 font-medium text-gray-700">Total Expenses</td>
                                      <td className="py-3 text-right font-medium text-red-600">({tenant.currency}{totalExpenses.toFixed(2)})</td>
                                  </tr>

                                  {/* Taxes */}
                                  <tr className="border-b border-gray-200">
                                      <td className="py-3 font-bold text-gray-800">Tax Estimation (15%)</td>
                                      <td className="py-3 text-right text-red-500">({tenant.currency}{tax.toFixed(2)})</td>
                                  </tr>

                                  {/* Final Net */}
                                  <tr className="bg-indigo-50">
                                      <td className="py-4 font-bold text-indigo-900 pl-4 text-lg">Net Profit / (Loss)</td>
                                      <td className={`py-4 text-right font-bold text-lg pr-4 ${netProfit >= 0 ? 'text-indigo-900' : 'text-red-700'}`}>
                                          {tenant.currency}{(netProfit - tax).toFixed(2)}
                                      </td>
                                  </tr>
                              </tbody>
                          </table>
                      </div>
                  </div>
              </div>
          )}

          {/* Sales Analysis */}
          {activeTab === 'sales' && (
              <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                          <h3 className="font-bold text-gray-800 mb-6">Sales by Payment Method</h3>
                          <div className="h-64">
                              <ResponsiveContainer width="100%" height="100%">
                                  <BarChart data={[
                                      {name: 'Cash', value: allSales.filter(s => s.paymentMethod === 'Cash').reduce((a,b) => a+b.total, 0)},
                                      {name: 'Card', value: allSales.filter(s => s.paymentMethod === 'Card').reduce((a,b) => a+b.total, 0)},
                                      {name: 'Digital', value: allSales.filter(s => s.paymentMethod === 'Digital').reduce((a,b) => a+b.total, 0)},
                                  ]}>
                                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                      <YAxis axisLine={false} tickLine={false} />
                                      <Tooltip cursor={{fill: '#f3f4f6'}} />
                                      <Bar dataKey="value" fill="#6366f1" radius={[4,4,0,0]} barSize={50} />
                                  </BarChart>
                              </ResponsiveContainer>
                          </div>
                      </div>

                      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                          <h3 className="font-bold text-gray-800 mb-6">Branch Performance</h3>
                           <div className="h-64">
                              <ResponsiveContainer width="100%" height="100%">
                                  <BarChart layout="vertical" data={MOCK_BRANCHES.filter(b => b.tenantId === tenant.id).map(b => ({
                                      name: b.name,
                                      sales: allSales.filter(s => s.branchId === b.id).reduce((a,c) => a+c.total, 0) || Math.random() * 5000 // Fallback random for demo if no branch sales match
                                  }))}>
                                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                                      <XAxis type="number" axisLine={false} tickLine={false} />
                                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} />
                                      <Tooltip cursor={{fill: '#f3f4f6'}} />
                                      <Bar dataKey="sales" fill="#10b981" radius={[0,4,4,0]} barSize={30} />
                                  </BarChart>
                              </ResponsiveContainer>
                          </div>
                      </div>
                  </div>
              </div>
          )}
          
          {/* Inventory Intelligence */}
          {activeTab === 'inventory' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-6 border-b border-gray-200 bg-gray-50">
                      <h3 className="font-bold text-gray-800">Top Selling Products (By Margin)</h3>
                  </div>
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Product</th>
                              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Category</th>
                              <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Unit Price</th>
                              <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Unit Cost</th>
                              <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Margin %</th>
                              <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Sold (Est)</th>
                              <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Total Profit</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                          {products.map(p => {
                              const cost = p.cost || p.price * 0.7;
                              const margin = ((p.price - cost) / p.price) * 100;
                              const sold = Math.floor(Math.random() * 50) + 5; // Simulated Sales Count
                              const profit = (p.price - cost) * sold;
                              
                              return (
                                  <tr key={p.id} className="hover:bg-gray-50">
                                      <td className="px-6 py-4 font-medium text-gray-900">{p.name}</td>
                                      <td className="px-6 py-4 text-gray-500">{p.category}</td>
                                      <td className="px-6 py-4 text-right">{tenant.currency}{p.price.toFixed(2)}</td>
                                      <td className="px-6 py-4 text-right text-gray-500">{tenant.currency}{cost.toFixed(2)}</td>
                                      <td className="px-6 py-4 text-right">
                                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${margin > 30 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                              {margin.toFixed(1)}%
                                          </span>
                                      </td>
                                      <td className="px-6 py-4 text-right">{sold}</td>
                                      <td className="px-6 py-4 text-right font-bold text-indigo-600">{tenant.currency}{profit.toFixed(2)}</td>
                                  </tr>
                              );
                          })}
                      </tbody>
                  </table>
              </div>
          )}

          {/* Staff Performance */}
          {activeTab === 'staff' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {SAMPLE_USERS.filter(u => u.tenantId === tenant.id && u.role === 'Cashier').map(cashier => (
                      <div key={cashier.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center space-x-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center font-bold text-2xl text-gray-500">
                              {cashier.name.charAt(0)}
                          </div>
                          <div className="flex-1">
                              <h4 className="font-bold text-gray-900">{cashier.name}</h4>
                              <p className="text-sm text-gray-500">{cashier.email}</p>
                              <div className="mt-4 flex justify-between text-sm">
                                  <div className="text-center">
                                      <p className="text-gray-500 text-xs uppercase">Sales</p>
                                      <p className="font-bold text-indigo-600">{tenant.currency}{Math.floor(Math.random() * 2000 + 500).toFixed(2)}</p>
                                  </div>
                                  <div className="text-center">
                                      <p className="text-gray-500 text-xs uppercase">Trans.</p>
                                      <p className="font-bold text-gray-900">{Math.floor(Math.random() * 50 + 10)}</p>
                                  </div>
                                  <div className="text-center">
                                      <p className="text-gray-500 text-xs uppercase">Items/Sale</p>
                                      <p className="font-bold text-gray-900">3.5</p>
                                  </div>
                              </div>
                          </div>
                      </div>
                  ))}
                  {SAMPLE_USERS.filter(u => u.tenantId === tenant.id && u.role === 'Cashier').length === 0 && (
                      <div className="col-span-2 text-center py-12 text-gray-400">No cashier data available.</div>
                  )}
              </div>
          )}
      </div>
    </div>
  );
};

// --- Sub Components ---

const KPI = ({ value, label, currency, color, bg }: any) => (
    <div className={`p-6 rounded-xl border border-gray-100 shadow-sm ${bg} flex flex-col justify-between h-32`}>
        <div className="flex justify-between items-start">
            <h4 className={`font-medium text-sm ${color} opacity-80 uppercase`}>{label}</h4>
        </div>
        <div className="text-3xl font-bold text-gray-900">
            {currency}{value.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
        </div>
    </div>
);

const TabButton = ({ id, label, icon, active, onClick }: any) => (
    <button 
        onClick={() => onClick(id)}
        className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
            active === id 
            ? 'bg-white text-indigo-600 shadow-md ring-1 ring-black/5' 
            : 'text-gray-500 hover:bg-gray-100'
        }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);
