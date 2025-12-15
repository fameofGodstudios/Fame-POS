
import React, { useState } from 'react';
import { Tenant, User, StockRequest, RefundRequest, Expense, Attendance } from '../types';
import { MOCK_SALES, MOCK_PRODUCTS, MOCK_STOCK_REQUESTS, MOCK_REFUNDS, MOCK_EXPENSES, MOCK_ATTENDANCE, MOCK_BRANCHES } from '../constants';
import { 
  LayoutDashboard, Package, RefreshCw, FileText, Users, Bell, 
  TrendingUp, AlertTriangle, CheckCircle, XCircle, Plus, 
  DollarSign, ClipboardList, Clock, ArrowUpRight, ArrowDownLeft
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';

interface ManagerDashboardProps {
  tenant: Tenant;
  user: User;
}

type TabType = 'overview' | 'inventory' | 'approvals' | 'finances' | 'staff';

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ tenant, user }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Filter data for this manager's branch (assuming user has branchId, falling back to first branch if not for demo)
  const branchId = user.branchId || MOCK_BRANCHES.find(b => b.tenantId === tenant.id)?.id || '';
  const branchName = MOCK_BRANCHES.find(b => b.id === branchId)?.name || 'Main Branch';

  const branchSales = MOCK_SALES.filter(s => s.tenantId === tenant.id && s.branchId === branchId);
  const totalSalesToday = branchSales.reduce((acc, curr) => acc + curr.total, 0); // Simplified for demo (taking all mock sales)
  
  const pendingStockRequests = MOCK_STOCK_REQUESTS.filter(r => r.branchId === branchId && r.status === 'pending');
  const pendingRefunds = MOCK_REFUNDS.filter(r => r.branchId === branchId && r.status === 'pending');

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Branch Manager</h1>
          <p className="text-sm text-gray-500 flex items-center">
             <StoreIcon className="w-3 h-3 mr-1" />
             {tenant.name} - <span className="font-semibold ml-1">{branchName}</span>
          </p>
        </div>
        <div className="flex items-center space-x-4">
           <div className="relative">
              <Bell className="text-gray-500 hover:text-indigo-600 cursor-pointer" size={20} />
              {(pendingStockRequests.length + pendingRefunds.length) > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
              )}
           </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white border-b border-gray-200 px-6">
        <nav className="flex space-x-6">
          <NavTab id="overview" label="Dashboard" icon={<LayoutDashboard size={18}/>} active={activeTab} onClick={setActiveTab} />
          <NavTab id="inventory" label="Inventory" icon={<Package size={18}/>} active={activeTab} onClick={setActiveTab} />
          <NavTab id="approvals" label="Approvals" icon={<CheckCircle size={18}/>} active={activeTab} onClick={setActiveTab} count={pendingStockRequests.length + pendingRefunds.length} />
          <NavTab id="finances" label="Expenses" icon={<DollarSign size={18}/>} active={activeTab} onClick={setActiveTab} />
          <NavTab id="staff" label="Staff" icon={<Users size={18}/>} active={activeTab} onClick={setActiveTab} />
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
           {activeTab === 'overview' && <OverviewTab tenant={tenant} totalSales={totalSalesToday} pendingCount={pendingStockRequests.length + pendingRefunds.length} />}
           {activeTab === 'inventory' && <InventoryTab tenant={tenant} branchId={branchId} />}
           {activeTab === 'approvals' && <ApprovalsTab tenant={tenant} branchId={branchId} />}
           {activeTab === 'finances' && <ExpensesTab tenant={tenant} branchId={branchId} />}
           {activeTab === 'staff' && <StaffTab tenant={tenant} branchId={branchId} />}
        </div>
      </div>
    </div>
  );
};

// Sub-components for Tabs

const OverviewTab = ({ tenant, totalSales, pendingCount }: { tenant: Tenant, totalSales: number, pendingCount: number }) => {
  const chartData = [
    { name: '8am', sales: 400 }, { name: '10am', sales: 1200 }, { name: '12pm', sales: 3000 }, 
    { name: '2pm', sales: 2500 }, { name: '4pm', sales: 1800 }, { name: '6pm', sales: 2200 }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <StatCard title="Today's Sales" value={`${tenant.currency}${totalSales.toFixed(2)}`} icon={<TrendingUp className="text-emerald-500" />} color="bg-emerald-50" change="+8% vs yesterday" />
         <StatCard title="Pending Actions" value={pendingCount.toString()} icon={<ClipboardList className="text-orange-500" />} color="bg-orange-50" change="Needs attention" />
         <StatCard title="Staff Present" value="4/5" icon={<Users className="text-blue-500" />} color="bg-blue-50" change="1 Late" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="font-bold text-gray-800 mb-4">Hourly Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip />
                <Area type="monotone" dataKey="sales" stroke="#4f46e5" fill="#e0e7ff" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h3 className="font-bold text-gray-800 mb-4">Quick Actions</h3>
           <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200">
                 <span className="flex items-center text-gray-700 font-medium"><Plus className="w-4 h-4 mr-2 text-indigo-600" /> New Expense</span>
                 <ArrowUpRight className="w-4 h-4 text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200">
                 <span className="flex items-center text-gray-700 font-medium"><RefreshCw className="w-4 h-4 mr-2 text-indigo-600" /> Request Stock</span>
                 <ArrowUpRight className="w-4 h-4 text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200">
                 <span className="flex items-center text-gray-700 font-medium"><FileText className="w-4 h-4 mr-2 text-indigo-600" /> View EOD Report</span>
                 <ArrowUpRight className="w-4 h-4 text-gray-400" />
              </button>
           </div>
        </div>
      </div>
    </div>
  )
}

const InventoryTab = ({ tenant, branchId }: { tenant: Tenant, branchId: string }) => {
  const products = MOCK_PRODUCTS.filter(p => p.tenantId === tenant.id);
  const lowStock = products.filter(p => p.stock <= (p.minStockLevel || 5));

  return (
    <div className="space-y-6">
      {lowStock.length > 0 && (
         <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl flex items-start">
            <AlertTriangle className="text-orange-500 w-5 h-5 mr-3 mt-0.5" />
            <div>
               <h4 className="font-bold text-orange-800 text-sm">Low Stock Alert</h4>
               <p className="text-orange-700 text-sm mt-1">There are {lowStock.length} items below minimum stock level. Please request replenishment.</p>
            </div>
         </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
         <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <h3 className="font-bold text-gray-800">Branch Inventory</h3>
            <button className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded hover:bg-indigo-700">Request Stock</button>
         </div>
         <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
               <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
               {products.map(p => (
                  <tr key={p.id}>
                     <td className="px-6 py-4 font-medium text-gray-900">{p.name}</td>
                     <td className="px-6 py-4 text-gray-500">{p.stock}</td>
                     <td className="px-6 py-4">
                        {p.stock <= (p.minStockLevel || 5) 
                           ? <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded text-xs font-bold">Low</span>
                           : <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded text-xs font-bold">Good</span>
                        }
                     </td>
                     <td className="px-6 py-4 text-right">
                        <button className="text-indigo-600 hover:text-indigo-800 text-xs font-medium">Request</button>
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
    </div>
  )
}

const ApprovalsTab = ({ tenant, branchId }: { tenant: Tenant, branchId: string }) => {
  const stockRequests = MOCK_STOCK_REQUESTS.filter(r => r.branchId === branchId);
  const refundRequests = MOCK_REFUNDS.filter(r => r.branchId === branchId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
       {/* Refund Requests */}
       <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
             <h3 className="font-bold text-gray-800">Refund / Void Requests</h3>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[500px]">
             {refundRequests.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No pending refunds</div>}
             {refundRequests.map(req => (
                <div key={req.id} className="p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                   <div className="flex justify-between items-start mb-2">
                      <div>
                         <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                            {req.status}
                         </span>
                         <h4 className="font-bold text-gray-900 mt-1">Refund {tenant.currency}{req.amount.toFixed(2)}</h4>
                      </div>
                      <span className="text-xs text-gray-500">{req.date}</span>
                   </div>
                   <p className="text-sm text-gray-600 mb-2">Reason: "{req.reason}"</p>
                   <p className="text-xs text-gray-400 mb-3">Requested by: {req.requestedBy}</p>
                   
                   {req.status === 'pending' && (
                      <div className="flex space-x-2">
                         <button className="flex-1 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded text-xs font-bold">Approve</button>
                         <button className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 py-1.5 rounded text-xs font-bold">Deny</button>
                      </div>
                   )}
                </div>
             ))}
          </div>
       </div>

       {/* Stock Requests */}
       <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
             <h3 className="font-bold text-gray-800">Internal Stock Requests</h3>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[500px]">
             {stockRequests.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No pending stock requests</div>}
             {stockRequests.map(req => (
                <div key={req.id} className="p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                   <div className="flex justify-between items-start mb-2">
                      <div>
                         <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                            {req.status}
                         </span>
                         <h4 className="font-bold text-gray-900 mt-1">{req.quantity}x {req.productName}</h4>
                      </div>
                      <span className="text-xs text-gray-500">{req.date}</span>
                   </div>
                   <p className="text-xs text-gray-400 mb-3">Requested by: {req.requestedBy}</p>
                   
                   {req.status === 'pending' && (
                      <div className="flex space-x-2">
                         <button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 rounded text-xs font-bold">Approve Transfer</button>
                         <button className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 py-1.5 rounded text-xs font-bold">Reject</button>
                      </div>
                   )}
                </div>
             ))}
          </div>
       </div>
    </div>
  )
}

const ExpensesTab = ({ tenant, branchId }: { tenant: Tenant, branchId: string }) => {
  const expenses = MOCK_EXPENSES.filter(e => e.branchId === branchId);

  return (
     <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h3 className="font-bold text-gray-800 mb-4">Record New Expense</h3>
           <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-2">
                 <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                 <input type="text" className="w-full border border-gray-300 rounded-lg p-2 text-sm" placeholder="e.g. Office Supplies" />
              </div>
              <div>
                 <label className="block text-xs font-medium text-gray-700 mb-1">Amount</label>
                 <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500 text-xs">{tenant.currency}</span>
                    <input type="number" className="w-full border border-gray-300 rounded-lg pl-6 p-2 text-sm" placeholder="0.00" />
                 </div>
              </div>
              <div>
                 <button className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Add Expense</button>
              </div>
           </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
           <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-bold text-gray-800">Expense History</h3>
           </div>
           <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                 <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Logged By</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                 </tr>
              </thead>
              <tbody>
                 {expenses.map(exp => (
                    <tr key={exp.id}>
                       <td className="px-6 py-4 text-gray-500">{exp.date}</td>
                       <td className="px-6 py-4 font-medium text-gray-900">{exp.description}</td>
                       <td className="px-6 py-4 text-gray-500">{exp.category}</td>
                       <td className="px-6 py-4 text-gray-500">{exp.recordedBy}</td>
                       <td className="px-6 py-4 text-right font-bold text-gray-900">{tenant.currency}{exp.amount.toFixed(2)}</td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
     </div>
  )
}

const StaffTab = ({ tenant, branchId }: { tenant: Tenant, branchId: string }) => {
  const attendance = MOCK_ATTENDANCE.filter(a => a.branchId === branchId);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
       <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Staff Attendance</h3>
          <input type="date" className="border border-gray-300 rounded-lg px-2 py-1 text-xs" />
       </div>
       <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
             <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Staff Member</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
             </tr>
          </thead>
          <tbody>
             {attendance.map(rec => (
                <tr key={rec.id}>
                   <td className="px-6 py-4 font-medium text-gray-900">{rec.userName}</td>
                   <td className="px-6 py-4 text-gray-500">{rec.date}</td>
                   <td className="px-6 py-4 text-gray-900">{rec.checkIn}</td>
                   <td className="px-6 py-4 text-gray-500">{rec.checkOut || '--:--'}</td>
                   <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${
                         rec.status === 'present' ? 'bg-green-100 text-green-700' : 
                         rec.status === 'late' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>
                         {rec.status}
                      </span>
                   </td>
                </tr>
             ))}
          </tbody>
       </table>
    </div>
  )
}


const NavTab = ({ id, label, icon, active, onClick, count }: any) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center space-x-2 py-4 px-1 border-b-2 transition-colors font-medium text-sm whitespace-nowrap ${
      active === id 
        ? 'border-indigo-600 text-indigo-600' 
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    }`}
  >
    {icon}
    <span>{label}</span>
    {count > 0 && <span className="ml-1 bg-red-100 text-red-600 text-xs px-1.5 py-0.5 rounded-full font-bold">{count}</span>}
  </button>
);

const StatCard = ({ title, value, icon, color, change }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
      <span className="text-xs text-gray-400 mt-1 block">{change}</span>
    </div>
    <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
  </div>
);

const StoreIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>
)
