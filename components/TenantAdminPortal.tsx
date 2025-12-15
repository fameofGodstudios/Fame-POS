
import React, { useState, useEffect } from 'react';
import { Tenant, User, Product, Branch, Supplier, Notification, StockTransfer, UserRole, PurchaseOrder, ProductVariant, InventoryLevel } from '../types';
import { MOCK_PRODUCTS, MOCK_SALES, MOCK_BRANCHES, SAMPLE_USERS, MOCK_SUPPLIERS, MOCK_NOTIFICATIONS, MOCK_INVENTORY_LEVELS, MOCK_TRANSFERS, MOCK_PURCHASE_ORDERS, MOCK_VARIANTS } from '../constants';
import { AnalyticsModule } from './AnalyticsModule'; 
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  LayoutDashboard, Package, Users, FileText, Settings, Bell, 
  TrendingUp, AlertTriangle, Plus, Search, MapPin, Truck, 
  Download, Printer, DollarSign, Trash2, Edit2, Shield, X, 
  Clipboard, ArrowRightLeft, ShoppingCart, Layers, CheckCircle,
  Save, Receipt, Mail, Phone, Globe, ChevronRight, Box, UserCheck, Calendar,
  FileSpreadsheet, Upload, Eye, CheckSquare, XCircle, Scan, Tag, Scale, ChevronDown, ChevronUp, File
} from 'lucide-react';

interface TenantAdminProps {
  tenant: Tenant;
  user: User;
}

type TabType = 'overview' | 'products' | 'team' | 'reports' | 'settings' | 'notifications';
type InventoryTab = 'catalog' | 'stock' | 'transfers' | 'purchasing' | 'suppliers';

export const TenantAdminPortal: React.FC<TenantAdminProps> = ({ tenant, user }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{tenant.name}</h1>
          <p className="text-sm text-gray-500">Admin Console</p>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setActiveTab('notifications')}
            className={`relative p-2 rounded-full hover:bg-gray-100 transition-colors ${activeTab === 'notifications' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500'}`}
          >
            <Bell size={20} />
            {MOCK_NOTIFICATIONS.filter(n => !n.read && n.tenantId === tenant.id).length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            )}
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6 overflow-x-auto">
        <nav className="flex space-x-6 min-w-max">
          <NavTab id="overview" label="Overview" icon={<LayoutDashboard size={18}/>} active={activeTab} onClick={setActiveTab} />
          <NavTab id="products" label="Products & Inventory" icon={<Package size={18}/>} active={activeTab} onClick={setActiveTab} />
          <NavTab id="team" label="Team & Branches" icon={<Users size={18}/>} active={activeTab} onClick={setActiveTab} />
          <NavTab id="reports" label="Analytics & Reports" icon={<FileText size={18}/>} active={activeTab} onClick={setActiveTab} />
          <NavTab id="settings" label="Settings" icon={<Settings size={18}/>} active={activeTab} onClick={setActiveTab} />
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'overview' && <DashboardOverview tenant={tenant} setActiveTab={setActiveTab} />}
          {activeTab === 'products' && <InventoryModule tenant={tenant} />}
          {activeTab === 'team' && <TeamManagement tenant={tenant} />}
          {activeTab === 'reports' && <AnalyticsModule tenant={tenant} />}
          {activeTab === 'settings' && <SettingsConfig tenant={tenant} />}
          {activeTab === 'notifications' && <NotificationsCenter tenant={tenant} />}
        </div>
      </div>
    </div>
  );
};

const DashboardOverview = ({ tenant, setActiveTab }: { tenant: Tenant, setActiveTab: (t: TabType) => void }) => {
  const products = MOCK_PRODUCTS.filter(p => p.tenantId === tenant.id);
  const lowStockProducts = products.filter(p => p.stock <= (p.minStockLevel || 5));
  const totalSales = MOCK_SALES.filter(s => s.tenantId === tenant.id).reduce((acc, curr) => acc + curr.total, 0);

  // Mock Trend Data
  const trendData = [
    { name: 'Mon', value: 1200000 }, { name: 'Tue', value: 1900000 }, { name: 'Wed', value: 1500000 },
    { name: 'Thu', value: 2100000 }, { name: 'Fri', value: 2800000 }, { name: 'Sat', value: 3200000 }, { name: 'Sun', value: 2400000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h2 className="text-xl font-bold text-gray-800">Business Snapshot</h2>
         <div className="flex space-x-2">
            <button onClick={() => window.print()} className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
               <Printer size={16} /> <span>Print</span>
            </button>
            <button className="flex items-center space-x-2 px-3 py-2 bg-indigo-600 border border-transparent rounded-lg text-sm font-medium text-white hover:bg-indigo-700 shadow-sm">
               <Download size={16} /> <span>Export</span>
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`${tenant.currency}${totalSales.toLocaleString()}`} icon={<DollarSign className="text-emerald-500" />} color="bg-emerald-50" />
        <StatCard title="Low Stock Items" value={lowStockProducts.length.toString()} icon={<AlertTriangle className="text-orange-500" />} color="bg-orange-50" />
        <StatCard title="Active Staff" value="5" icon={<Users className="text-blue-500" />} color="bg-blue-50" />
        <StatCard title="Total Products" value={products.length.toString()} icon={<Package className="text-purple-500" />} color="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Sales Chart */}
         <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-800 mb-4">Weekly Sales Trend</h3>
            <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                     <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                           <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                     <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                     <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                     <Area type="monotone" dataKey="value" stroke="#4f46e5" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Quick Actions & Recent Activity */}
         <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <h3 className="font-bold text-gray-800 mb-4">Quick Actions</h3>
               <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setActiveTab('products')} className="p-3 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-sm font-medium transition-colors border border-gray-100 flex flex-col items-center justify-center text-center">
                     <Plus size={20} className="mb-2"/> Add Product
                  </button>
                  <button onClick={() => setActiveTab('team')} className="p-3 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-sm font-medium transition-colors border border-gray-100 flex flex-col items-center justify-center text-center">
                     <Users size={20} className="mb-2"/> Add User
                  </button>
                  <button onClick={() => setActiveTab('settings')} className="p-3 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-sm font-medium transition-colors border border-gray-100 flex flex-col items-center justify-center text-center">
                     <Settings size={20} className="mb-2"/> Config
                  </button>
                  <button onClick={() => setActiveTab('reports')} className="p-3 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-sm font-medium transition-colors border border-gray-100 flex flex-col items-center justify-center text-center">
                     <FileText size={20} className="mb-2"/> Reports
                  </button>
               </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <h3 className="font-bold text-gray-800 mb-4">Recent Activity</h3>
               <div className="space-y-4">
                  <ActivityItem text="New stock received (PO-1002)" time="2 hours ago" />
                  <ActivityItem text="John closed Main Branch shift" time="4 hours ago" />
                  <ActivityItem text="Price update for 'Power Drill'" time="Yesterday" />
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

const InventoryModule = ({ tenant }: { tenant: Tenant }) => {
   const [subTab, setSubTab] = useState<InventoryTab>('catalog');
   
   // State for Products (Initialized from LocalStorage if available, else Mock)
   const [products, setProducts] = useState<Product[]>(() => {
       const saved = localStorage.getItem('app_products');
       if (saved) return JSON.parse(saved);
       return MOCK_PRODUCTS.filter(p => p.tenantId === tenant.id);
   });

   // Persist to LocalStorage whenever products change
   useEffect(() => {
       localStorage.setItem('app_products', JSON.stringify(products));
   }, [products]);

   return (
      <div className="flex flex-col lg:flex-row gap-6">
         {/* Inventory Sidebar */}
         <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-6">
                <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <h3 className="font-bold text-gray-900">Inventory Manager</h3>
                </div>
                <nav className="p-2 space-y-1">
                    <InventoryNavBtn id="catalog" label="Product Catalog" icon={<Package size={18}/>} active={subTab} onClick={setSubTab} />
                    <InventoryNavBtn id="stock" label="Stock Control" icon={<Layers size={18}/>} active={subTab} onClick={setSubTab} />
                    <InventoryNavBtn id="transfers" label="Branch Transfers" icon={<ArrowRightLeft size={18}/>} active={subTab} onClick={setSubTab} />
                    <InventoryNavBtn id="purchasing" label="Purchasing (PO/GRN)" icon={<Truck size={18}/>} active={subTab} onClick={setSubTab} />
                    <InventoryNavBtn id="suppliers" label="Suppliers" icon={<UserCheck size={18}/>} active={subTab} onClick={setSubTab} />
                </nav>
            </div>
         </div>

         {/* Content Area */}
         <div className="flex-1">
             {subTab === 'catalog' && (
                <CatalogView 
                    tenant={tenant} 
                    products={products} 
                    setProducts={setProducts} 
                />
             )}
             {subTab === 'stock' && <StockLevelView tenant={tenant} />}
             {subTab === 'transfers' && <TransferView tenant={tenant} />}
             {subTab === 'purchasing' && <PurchasingView tenant={tenant} />}
             {subTab === 'suppliers' && <SupplierView tenant={tenant} />}
         </div>
      </div>
   );
};

interface ExtendedProduct extends Product {
    barcode?: string;
    unit?: string;
    batchNumber?: string;
    supplier?: string;
}

const CatalogView = ({ tenant, products, setProducts }: { tenant: Tenant, products: ExtendedProduct[], setProducts: any }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<ExtendedProduct | null>(null);

    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.barcode && p.barcode.includes(searchTerm))
    );

    // Calculate value based on Cost. Fallback to 0 if cost is not set.
    const totalStockValue = products.reduce((sum, p) => sum + ((p.cost || 0) * p.stock), 0);
    const totalItems = products.length;
    const totalQty = products.reduce((sum, p) => sum + p.stock, 0);

    const handleSaveProduct = (product: ExtendedProduct) => {
        if (editingProduct) {
            setProducts(products.map(p => p.id === product.id ? product : p));
        } else {
            setProducts([product, ...products]);
        }
        setIsAddModalOpen(false);
        setEditingProduct(null);
    };

    const handleDeleteProduct = (id: string) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            setProducts(products.filter(p => p.id !== id));
        }
    };

    const handleExportCSV = () => {
        // 1. Define Headers
        const headers = ['Name,Category,Price,Cost,Stock,Unit,SKU,Barcode'];
        
        // 2. Map Data to CSV Rows
        const rows = products.map(p => {
            const cleanName = p.name.replace(/"/g, '""');
            return `"${cleanName}",${p.category},${p.price},${p.cost || 0},${p.stock},${p.unit || ''},${p.sku},${p.barcode || ''}`;
        });

        // 3. Combine
        const csvContent = [headers, ...rows].join('\n');

        // 4. Create Blob and Download Link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `products_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleImport = (rawText: string) => {
        // Simple CSV Parser simulation
        const lines = rawText.split('\n').filter(l => l.trim() !== '');
        const newProducts: ExtendedProduct[] = [];
        
        lines.forEach((line, idx) => {
            if (idx === 0) return; // Skip header
            const cols = line.split(',');
            if (cols.length >= 3) {
                newProducts.push({
                    id: `imp-${Date.now()}-${idx}`,
                    tenantId: tenant.id,
                    name: cols[0]?.trim() || 'Imported Item',
                    category: cols[1]?.trim() || 'General',
                    price: parseFloat(cols[2]) || 0,
                    cost: parseFloat(cols[3]) || 0,
                    stock: parseInt(cols[4]) || 0,
                    unit: cols[5]?.trim() || 'pcs',
                    sku: cols[6]?.trim() || `SKU-${Math.floor(Math.random()*10000)}`,
                    barcode: cols[7]?.trim(),
                    imageUrl: 'https://via.placeholder.com/150'
                });
            }
        });

        if (newProducts.length > 0) {
            setProducts([...newProducts, ...products]);
            alert(`Successfully imported ${newProducts.length} products.`);
            setIsImportModalOpen(false);
        } else {
            alert("Could not parse CSV data. Please check format.");
        }
    };

    return (
        <div className="space-y-6">
            {/* Value Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-xs uppercase font-bold">Total Inventory Value (Cost)</p>
                        <p className="text-2xl font-bold text-indigo-700">{tenant.currency}{totalStockValue.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</p>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded-lg"><DollarSign className="text-indigo-600" size={20}/></div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-xs uppercase font-bold">Total Products</p>
                        <p className="text-2xl font-bold text-gray-900">{totalItems}</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg"><Tag className="text-blue-600" size={20}/></div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-xs uppercase font-bold">Stock Quantity</p>
                        <p className="text-2xl font-bold text-gray-900">{totalQty}</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg"><Box className="text-green-600" size={20}/></div>
                </div>
            </div>

            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">Product Catalog</h2>
                <div className="flex space-x-3">
                    <button 
                        onClick={handleExportCSV}
                        className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center shadow-sm"
                    >
                        <Download size={16} className="mr-2 text-blue-600"/> Export CSV
                    </button>
                    <button 
                        onClick={() => setIsImportModalOpen(true)}
                        className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center shadow-sm"
                    >
                        <FileSpreadsheet size={16} className="mr-2 text-green-600"/> Import Excel
                    </button>
                    <button 
                        onClick={() => { setEditingProduct(null); setIsAddModalOpen(true); }}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 flex items-center shadow-sm shadow-indigo-200"
                    >
                        <Plus size={16} className="mr-2"/> Add Product
                    </button>
                </div>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200 bg-gray-50 flex gap-4">
                    <div className="relative flex-1">
                         <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                         <input 
                            type="text" 
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                            placeholder="Search by name, SKU, Barcode..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                         />
                    </div>
                </div>
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Product</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Details</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Cost / Price</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Stock</th>
                            <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filtered.map(p => (
                            <tr key={p.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div className="font-bold text-gray-900">{p.name}</div>
                                    <div className="text-xs text-gray-500 font-mono">SKU: {p.sku}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col text-xs text-gray-600">
                                        {p.barcode && <span className="flex items-center"><Scan size={10} className="mr-1"/> {p.barcode}</span>}
                                        {p.unit && <span className="flex items-center"><Scale size={10} className="mr-1"/> {p.unit}</span>}
                                        {p.batchNumber && <span className="flex items-center"><Box size={10} className="mr-1"/> Batch: {p.batchNumber}</span>}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-gray-600">
                                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">{p.category}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-gray-900 font-bold">{tenant.currency}{p.price.toLocaleString()}</div>
                                    <div className="text-xs text-gray-500">Cost: {tenant.currency}{p.cost?.toLocaleString()}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="font-mono">{p.stock} {p.unit || ''}</div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button 
                                            onClick={() => { setEditingProduct(p); setIsAddModalOpen(true); }}
                                            className="p-1 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                                        >
                                            <Edit2 size={16}/>
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteProduct(p.id)}
                                            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                                        >
                                            <Trash2 size={16}/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Product Modal */}
            {isAddModalOpen && (
                <AddProductModal 
                    tenant={tenant} 
                    product={editingProduct}
                    onClose={() => setIsAddModalOpen(false)} 
                    onSave={handleSaveProduct}
                />
            )}

            {/* Import Modal */}
            {isImportModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-900">Bulk Import Products</h3>
                            <button onClick={() => setIsImportModalOpen(false)}><X size={20} className="text-gray-400" /></button>
                        </div>
                        
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Upload CSV File</label>
                            <input 
                                type="file" 
                                accept=".csv"
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (e) => {
                                            const text = e.target?.result as string;
                                            (document.getElementById('csvInput') as HTMLTextAreaElement).value = text;
                                        };
                                        reader.readAsText(file);
                                    }
                                }}
                            />
                        </div>

                        <p className="text-xs text-gray-500 mb-2 font-bold uppercase">Or Paste CSV Data Below:</p>
                        <textarea 
                            className="w-full h-32 border border-gray-300 rounded-lg p-3 text-xs font-mono mb-4"
                            placeholder={`Name,Category,Price,Cost,Stock,Unit,SKU,Barcode\nMilk,Dairy,3000,2500,50,bottle,MK-01,12345678`}
                            id="csvInput"
                        ></textarea>

                        <div className="mt-4 flex justify-between items-center text-sm text-gray-500 bg-blue-50 p-3 rounded-lg">
                            <span className="flex items-center"><FileSpreadsheet size={16} className="mr-2 text-blue-600"/> CSV Headers: Name,Category,Price,Cost,Stock,Unit,SKU,Barcode</span>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button onClick={() => setIsImportModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
                            <button 
                                onClick={() => { 
                                    const val = (document.getElementById('csvInput') as HTMLTextAreaElement).value;
                                    handleImport(val);
                                }}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm"
                            >
                                Process Import
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const AddProductModal = ({ tenant, product, onClose, onSave }: { tenant: Tenant, product: ExtendedProduct | null, onClose: () => void, onSave: (p: ExtendedProduct) => void }) => {
    const [formData, setFormData] = useState<Partial<ExtendedProduct>>({
        name: '',
        category: '',
        price: 0,
        cost: 0,
        stock: 0,
        sku: '',
        barcode: '',
        unit: 'pcs',
        batchNumber: '',
        supplierId: '',
        hasVariants: false,
        ...product
    });

    const categories = ['Hardware', 'Tools', 'Paint', 'Electrical', 'Produce', 'Dairy', 'Bakery', 'General', 'Clothing', 'Electronics'];
    const units = ['pcs', 'kg', 'g', 'L', 'ml', 'box', 'pack', 'bottle', 'can', 'm', 'set', 'pair', 'bag', 'roll'];

    const handleSubmit = () => {
        if (!formData.name || !formData.price) return alert('Name and Price are required');
        
        const newProduct: ExtendedProduct = {
            id: product?.id || `prod_${Date.now()}`,
            tenantId: tenant.id,
            name: formData.name!,
            category: formData.category || 'General',
            price: Number(formData.price),
            cost: Number(formData.cost),
            stock: Number(formData.stock),
            sku: formData.sku || `SKU-${Date.now()}`,
            barcode: formData.barcode,
            unit: formData.unit,
            batchNumber: formData.batchNumber,
            supplierId: formData.supplierId,
            imageUrl: 'https://via.placeholder.com/150',
            hasVariants: formData.hasVariants
        };
        
        onSave(newProduct);
    };

    const generateBarcode = () => {
        setFormData({ ...formData, barcode: Math.floor(100000000000 + Math.random() * 900000000000).toString() });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900">{product ? 'Edit Product' : 'Add New Product'}</h3>
                    <button onClick={onClose}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-6">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                            <input 
                                type="text" 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
                                placeholder="e.g. Premium Cement" 
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                            />
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                             <div className="relative">
                                 <input 
                                    list="categories" 
                                    className="w-full border border-gray-300 rounded-lg p-2 text-sm" 
                                    placeholder="Select or Type..."
                                    value={formData.category}
                                    onChange={e => setFormData({...formData, category: e.target.value})}
                                 />
                                 <datalist id="categories">
                                     {categories.map(c => <option key={c} value={c} />)}
                                 </datalist>
                             </div>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Unit Measure</label>
                             <div className="relative">
                                <input 
                                    list="units"
                                    className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                                    placeholder="Select or Type..."
                                    value={formData.unit}
                                    onChange={e => setFormData({...formData, unit: e.target.value})}
                                />
                                <datalist id="units">
                                    {units.map(u => <option key={u} value={u} />)}
                                </datalist>
                             </div>
                        </div>
                    </div>
                    
                    {/* Pricing */}
                    <div className="grid grid-cols-3 gap-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Cost Price</label>
                             <input 
                                type="number" 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm" 
                                placeholder="0.00" 
                                value={formData.cost}
                                onChange={e => setFormData({...formData, cost: parseFloat(e.target.value)})}
                             />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Selling Price</label>
                             <input 
                                type="number" 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm font-bold text-gray-900" 
                                placeholder="0.00" 
                                value={formData.price}
                                onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
                             />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Initial Stock</label>
                             <input 
                                type="number" 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm bg-white" 
                                placeholder="0" 
                                value={formData.stock}
                                onChange={e => setFormData({...formData, stock: parseInt(e.target.value)})}
                             />
                        </div>
                    </div>

                    {/* Identifiers */}
                    <div className="grid grid-cols-2 gap-6">
                         <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Barcode</label>
                             <div className="flex gap-2">
                                 <input 
                                    type="text" 
                                    className="flex-1 border border-gray-300 rounded-lg p-2 text-sm" 
                                    placeholder="Scan or Enter"
                                    value={formData.barcode}
                                    onChange={e => setFormData({...formData, barcode: e.target.value})}
                                 />
                                 <button onClick={generateBarcode} className="bg-gray-100 hover:bg-gray-200 p-2 rounded-lg border border-gray-300 text-gray-600" title="Simulate Scan">
                                     <Scan size={18} />
                                 </button>
                             </div>
                         </div>
                         <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">SKU / Item Code</label>
                             <input 
                                type="text" 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm" 
                                value={formData.sku}
                                onChange={e => setFormData({...formData, sku: e.target.value})}
                             />
                         </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                         <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Batch Number</label>
                             <input 
                                type="text" 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm" 
                                placeholder="Optional"
                                value={formData.batchNumber}
                                onChange={e => setFormData({...formData, batchNumber: e.target.value})}
                             />
                         </div>
                         <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                             <select 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                                value={formData.supplierId}
                                onChange={e => setFormData({...formData, supplierId: e.target.value})}
                             >
                                <option value="">Select Supplier</option>
                                {MOCK_SUPPLIERS.filter(s => s.tenantId === tenant.id).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                             </select>
                         </div>
                    </div>
                </div>
                <div className="p-6 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
                    <button onClick={handleSubmit} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm">
                        {product ? 'Save Changes' : 'Create Product'}
                    </button>
                </div>
            </div>
        </div>
    )
}

const StockLevelView = ({ tenant }: { tenant: Tenant }) => {
    const branches = MOCK_BRANCHES.filter(b => b.tenantId === tenant.id);
    const [selectedBranch, setSelectedBranch] = useState(branches[0]?.id || 'all');
    
    // State to hold local inventory data, allowing updates
    const [inventory, setInventory] = useState<InventoryLevel[]>(MOCK_INVENTORY_LEVELS.filter(l => l.tenantId === tenant.id));
    
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
    
    // Adjustment Modal State
    const [adjBranch, setAdjBranch] = useState(branches[0]?.id || '');
    const [adjProduct, setAdjProduct] = useState(MOCK_PRODUCTS.find(p => p.tenantId === tenant.id)?.id || '');
    const [adjType, setAdjType] = useState('add');
    const [adjQty, setAdjQty] = useState(0);
    const [adjReason, setAdjReason] = useState('Stock In');

    const filteredLevels = inventory.filter(l => selectedBranch === 'all' || l.branchId === selectedBranch);

    const handleStockAdjustment = () => {
        if (!adjBranch || !adjProduct || !adjQty) return;

        setInventory(prev => {
            const existingIndex = prev.findIndex(l => l.branchId === adjBranch && l.productId === adjProduct);
            const qtyChange = adjType === 'add' ? adjQty : -adjQty;

            if (existingIndex > -1) {
                const newLevels = [...prev];
                newLevels[existingIndex] = {
                    ...newLevels[existingIndex],
                    quantity: Math.max(0, newLevels[existingIndex].quantity + qtyChange),
                    lastRestocked: new Date().toISOString().split('T')[0]
                };
                return newLevels;
            } else {
                // Create new entry if it doesn't exist
                return [...prev, {
                    id: `inv-${Date.now()}`,
                    tenantId: tenant.id,
                    branchId: adjBranch,
                    productId: adjProduct,
                    quantity: Math.max(0, qtyChange),
                    minStockLevel: 5,
                    lastRestocked: new Date().toISOString().split('T')[0]
                }];
            }
        });

        setIsAdjustModalOpen(false);
        setAdjQty(0);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                 <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold text-gray-900">Stock Levels</h2>
                    <select 
                        className="border border-gray-300 rounded-lg p-2 text-sm bg-white"
                        value={selectedBranch}
                        onChange={(e) => setSelectedBranch(e.target.value)}
                    >
                        <option value="all">All Branches</option>
                        {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                 </div>
                 <button onClick={() => setIsAdjustModalOpen(true)} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center shadow-sm">
                    <Clipboard size={16} className="mr-2"/> Stock Adjustment
                 </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Product</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Branch</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Current Qty</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Min Level</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredLevels.map(l => {
                            const prod = MOCK_PRODUCTS.find(p => p.id === l.productId);
                            const branch = MOCK_BRANCHES.find(b => b.id === l.branchId);
                            const status = l.quantity <= l.minStockLevel ? 'Low Stock' : 'OK';
                            
                            return (
                                <tr key={l.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-bold text-gray-900">{prod?.name}</td>
                                    <td className="px-6 py-4 text-gray-600">{branch?.name}</td>
                                    <td className="px-6 py-4 font-mono text-base">{l.quantity}</td>
                                    <td className="px-6 py-4 text-gray-500">{l.minStockLevel}</td>
                                    <td className="px-6 py-4">
                                        {status === 'Low Stock' ? (
                                            <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs font-bold animate-pulse">Low Stock</span>
                                        ) : (
                                            <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold">Good</span>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {isAdjustModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Stock Adjustment</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Branch</label>
                                <select 
                                    className="w-full border border-gray-300 rounded p-2 text-sm"
                                    value={adjBranch}
                                    onChange={(e) => setAdjBranch(e.target.value)}
                                >
                                    {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Product</label>
                                <select 
                                    className="w-full border border-gray-300 rounded p-2 text-sm"
                                    value={adjProduct}
                                    onChange={(e) => setAdjProduct(e.target.value)}
                                >
                                    {MOCK_PRODUCTS.filter(p => p.tenantId === tenant.id).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type</label>
                                    <select 
                                        className="w-full border border-gray-300 rounded p-2 text-sm"
                                        value={adjType}
                                        onChange={(e) => setAdjType(e.target.value)}
                                    >
                                        <option value="add">Add (+)</option>
                                        <option value="remove">Remove (-)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Quantity</label>
                                    <input 
                                        type="number" 
                                        className="w-full border border-gray-300 rounded p-2 text-sm" 
                                        min="1"
                                        value={adjQty}
                                        onChange={(e) => setAdjQty(parseInt(e.target.value))}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reason</label>
                                <select 
                                    className="w-full border border-gray-300 rounded p-2 text-sm"
                                    value={adjReason}
                                    onChange={(e) => setAdjReason(e.target.value)}
                                >
                                    <option>Stock In</option>
                                    <option>Damage / Spoilage</option>
                                    <option>Theft</option>
                                    <option>Audit Correction</option>
                                </select>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end space-x-3">
                            <button onClick={() => setIsAdjustModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-bold">Cancel</button>
                            <button 
                                onClick={handleStockAdjustment} 
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700"
                            >
                                Confirm Adjustment
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const TransferView = ({ tenant }: { tenant: Tenant }) => {
    const [transfers, setTransfers] = useState<StockTransfer[]>(MOCK_TRANSFERS.filter(t => t.tenantId === tenant.id));
    const [isNewTransferOpen, setIsNewTransferOpen] = useState(false);
    const [expandedTransfer, setExpandedTransfer] = useState<string | null>(null);

    const handleCreateTransfer = (transferData: any) => {
        const newTransfer: StockTransfer = {
            id: `TR-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
            tenantId: tenant.id,
            fromBranchId: transferData.fromBranchId,
            toBranchId: transferData.toBranchId,
            status: 'in_transit',
            dateCreated: new Date().toISOString().split('T')[0],
            items: transferData.items
        };
        setTransfers([newTransfer, ...transfers]);
        setIsNewTransferOpen(false);
    };

    const handleReceiveTransfer = (id: string) => {
        setTransfers(transfers.map(t => t.id === id ? { ...t, status: 'completed' } : t));
        alert('Stock received and inventory updated.');
    };

    const handlePrintTransfer = (transfer: StockTransfer) => {
        const from = MOCK_BRANCHES.find(b => b.id === transfer.fromBranchId)?.name;
        const to = MOCK_BRANCHES.find(b => b.id === transfer.toBranchId)?.name;
        
        // Simulating CSV Export for Report
        const header = "Transfer ID,Date,From,To,Product,Quantity\n";
        const rows = transfer.items.map(item => {
            const prod = MOCK_PRODUCTS.find(p => p.id === item.productId)?.name || item.productId;
            return `${transfer.id},${transfer.dateCreated},${from},${to},${prod},${item.quantity}`;
        }).join('\n');
        
        const blob = new Blob([header + rows], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `transfer_${transfer.id}.csv`;
        link.click();
    };

    return (
        <div className="space-y-6">
             <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">Branch Transfers</h2>
                <button 
                    onClick={() => setIsNewTransferOpen(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 flex items-center shadow-sm"
                >
                    <ArrowRightLeft size={16} className="mr-2"/> New Transfer
                </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="w-10 px-6 py-3"></th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Transfer ID</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Source</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Destination</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Items</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {transfers.map(t => {
                            const from = MOCK_BRANCHES.find(b => b.id === t.fromBranchId);
                            const to = MOCK_BRANCHES.find(b => b.id === t.toBranchId);
                            const isExpanded = expandedTransfer === t.id;

                            return (
                                <React.Fragment key={t.id}>
                                    <tr className={`hover:bg-gray-50 ${isExpanded ? 'bg-gray-50' : ''}`}>
                                        <td className="px-6 py-4 text-center">
                                            <button 
                                                onClick={() => setExpandedTransfer(isExpanded ? null : t.id)}
                                                className="text-gray-400 hover:text-indigo-600"
                                            >
                                                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-gray-600">{t.id}</td>
                                        <td className="px-6 py-4">{from?.name}</td>
                                        <td className="px-6 py-4">{to?.name}</td>
                                        <td className="px-6 py-4">{t.items.length} SKUs</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                                t.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                t.status === 'in_transit' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {t.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">{t.dateCreated}</td>
                                        <td className="px-6 py-4 text-right flex justify-end gap-2">
                                            {t.status === 'in_transit' && (
                                                <button 
                                                    onClick={() => handleReceiveTransfer(t.id)}
                                                    className="text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-lg font-bold hover:bg-green-100"
                                                >
                                                    Receive
                                                </button>
                                            )}
                                            <button onClick={() => handlePrintTransfer(t)} className="text-gray-400 hover:text-indigo-600">
                                                <Printer size={16}/>
                                            </button>
                                        </td>
                                    </tr>
                                    {isExpanded && (
                                        <tr className="bg-gray-50">
                                            <td colSpan={8} className="px-6 py-4">
                                                <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-inner">
                                                    <h4 className="font-bold text-gray-800 text-xs uppercase mb-3">Shipment Contents</h4>
                                                    <table className="min-w-full text-sm">
                                                        <thead className="bg-gray-100">
                                                            <tr>
                                                                <th className="px-4 py-2 text-left font-medium text-gray-600">Product Name</th>
                                                                <th className="px-4 py-2 text-left font-medium text-gray-600">Quantity Transferred</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {t.items.map((item, idx) => {
                                                                const product = MOCK_PRODUCTS.find(p => p.id === item.productId);
                                                                return (
                                                                    <tr key={idx} className="border-b border-gray-100 last:border-0">
                                                                        <td className="px-4 py-2 text-gray-800">{product?.name || item.productId}</td>
                                                                        <td className="px-4 py-2 font-mono">{item.quantity}</td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                    <div className="mt-3 flex justify-end">
                                                        <button 
                                                            onClick={() => handlePrintTransfer(t)}
                                                            className="flex items-center text-xs text-indigo-600 font-bold hover:underline"
                                                        >
                                                            <Download size={12} className="mr-1"/> Download Report (CSV)
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {isNewTransferOpen && (
                <TransferModal 
                    tenant={tenant} 
                    onClose={() => setIsNewTransferOpen(false)} 
                    onCreate={handleCreateTransfer} 
                />
            )}
        </div>
    );
};

const TransferModal = ({ tenant, onClose, onCreate }: any) => {
    const branches = MOCK_BRANCHES.filter(b => b.tenantId === tenant.id);
    const products = MOCK_PRODUCTS.filter(p => p.tenantId === tenant.id);
    const [fromBranch, setFromBranch] = useState(branches[0]?.id || '');
    const [toBranch, setToBranch] = useState(branches[1]?.id || '');
    const [items, setItems] = useState([{ productId: products[0]?.id || '', quantity: 1 }]);

    const handleAddItem = () => {
        setItems([...items, { productId: products[0]?.id || '', quantity: 1 }]);
    };

    const handleRemoveItem = (index: number) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
    };

    const handleItemChange = (index: number, field: string, value: any) => {
        const newItems = [...items];
        (newItems[index] as any)[field] = value;
        setItems(newItems);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900">New Stock Transfer</h3>
                    <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
                </div>
                <div className="p-6 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Source Branch</label>
                            <select 
                                className="w-full border border-gray-300 rounded p-2 text-sm"
                                value={fromBranch}
                                onChange={e => setFromBranch(e.target.value)}
                            >
                                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Destination Branch</label>
                            <select 
                                className="w-full border border-gray-300 rounded p-2 text-sm"
                                value={toBranch}
                                onChange={e => setToBranch(e.target.value)}
                            >
                                {branches.map(b => <option key={b.id} value={b.id} disabled={b.id === fromBranch}>{b.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h4 className="font-bold text-gray-800 text-sm mb-3">Items to Transfer</h4>
                        <div className="space-y-3">
                            {items.map((item, idx) => (
                                <div key={idx} className="flex gap-3 items-center">
                                    <select 
                                        className="flex-1 border border-gray-300 rounded p-2 text-sm"
                                        value={item.productId}
                                        onChange={e => handleItemChange(idx, 'productId', e.target.value)}
                                    >
                                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                    <input 
                                        type="number" 
                                        className="w-24 border border-gray-300 rounded p-2 text-sm"
                                        placeholder="Qty"
                                        min="1"
                                        value={item.quantity}
                                        onChange={e => handleItemChange(idx, 'quantity', parseInt(e.target.value))}
                                    />
                                    <button onClick={() => handleRemoveItem(idx)} className="text-red-500 hover:text-red-700">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button onClick={handleAddItem} className="mt-3 text-sm text-indigo-600 font-bold hover:underline">+ Add Another Item</button>
                    </div>
                </div>
                <div className="p-6 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
                    <button 
                        onClick={() => onCreate({ fromBranchId: fromBranch, toBranchId: toBranch, items })}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                    >
                        Create Transfer
                    </button>
                </div>
            </div>
        </div>
    );
}

const PurchasingView = ({ tenant }: { tenant: Tenant }) => {
    const [pos, setPos] = useState<PurchaseOrder[]>(MOCK_PURCHASE_ORDERS.filter(p => p.tenantId === tenant.id));
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const handleCreatePO = (poData: any) => {
        const newPO: PurchaseOrder = {
            id: `PO-${Math.floor(Math.random() * 10000)}`,
            tenantId: tenant.id,
            supplierId: poData.supplierId,
            status: 'ordered',
            totalCost: poData.totalCost,
            dateCreated: new Date().toISOString().split('T')[0],
            expectedDelivery: poData.expectedDelivery,
            notes: poData.notes,
            items: poData.items
        };
        setPos([newPO, ...pos]);
        setIsCreateOpen(false);
    };

    const handleReceivePO = (id: string) => {
        setPos(pos.map(p => p.id === id ? { ...p, status: 'received' } : p));
        alert(`Goods Received Note (GRN) created for PO ${id}. Stock updated.`);
    };

    const handleDeletePO = (id: string) => {
        if (confirm('Are you sure you want to delete this PO?')) {
            setPos(pos.filter(p => p.id !== id));
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">Purchase Orders</h2>
                <button 
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 flex items-center shadow-sm"
                >
                    <Plus size={16} className="mr-2"/> Create PO
                </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">PO #</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Supplier</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Total Cost</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Created</th>
                            <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {pos.map(po => {
                            const sup = MOCK_SUPPLIERS.find(s => s.id === po.supplierId);
                            return (
                                <tr key={po.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-mono font-bold text-gray-700">
                                        {po.id}
                                        {po.notes && <div className="text-[10px] text-gray-400 mt-1 max-w-[100px] truncate" title={po.notes}>{po.notes}</div>}
                                    </td>
                                    <td className="px-6 py-4">{sup?.name}</td>
                                    <td className="px-6 py-4 font-bold">{tenant.currency}{po.totalCost.toLocaleString()}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                            po.status === 'received' ? 'bg-green-100 text-green-700' :
                                            po.status === 'ordered' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                                        }`}>
                                            {po.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">
                                        <div>{po.dateCreated}</div>
                                        {po.expectedDelivery && <div className="text-xs text-indigo-600">Exp: {po.expectedDelivery}</div>}
                                    </td>
                                    <td className="px-6 py-4 text-right flex justify-end space-x-2">
                                        {po.status === 'ordered' && (
                                            <button 
                                                onClick={() => handleReceivePO(po.id)}
                                                className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-lg text-xs font-bold hover:bg-green-100 flex items-center"
                                                title="Receive Goods (GRN)"
                                            >
                                                <CheckSquare size={14} className="mr-1"/> Receive
                                            </button>
                                        )}
                                        <button className="text-gray-400 hover:text-indigo-600" title="View Details">
                                            <Eye size={16} />
                                        </button>
                                        {po.status !== 'received' && (
                                            <button 
                                                onClick={() => handleDeletePO(po.id)} 
                                                className="text-gray-400 hover:text-red-600"
                                                title="Delete PO"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {isCreateOpen && (
                <PurchaseOrderModal 
                    tenant={tenant} 
                    onClose={() => setIsCreateOpen(false)}
                    onCreate={handleCreatePO}
                />
            )}
        </div>
    );
};

const PurchaseOrderModal = ({ tenant, onClose, onCreate }: any) => {
    const suppliers = MOCK_SUPPLIERS.filter(s => s.tenantId === tenant.id);
    const branches = MOCK_BRANCHES.filter(b => b.tenantId === tenant.id);
    const products = MOCK_PRODUCTS.filter(p => p.tenantId === tenant.id);
    
    const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
    const [branchId, setBranchId] = useState(branches[0]?.id || '');
    const [expectedDelivery, setExpectedDelivery] = useState('');
    const [notes, setNotes] = useState('');
    const [items, setItems] = useState([{ productId: products[0]?.id || '', quantity: 1, cost: products[0]?.cost || 0 }]);

    const handleAddItem = () => {
        setItems([...items, { productId: products[0]?.id || '', quantity: 1, cost: 0 }]);
    };

    const handleRemoveItem = (index: number) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
    };

    const handleItemChange = (index: number, field: string, value: any) => {
        const newItems = [...items];
        (newItems[index] as any)[field] = value;
        // Auto-fill cost if product changed
        if (field === 'productId') {
            const prod = products.find(p => p.id === value);
            if (prod) (newItems[index] as any).cost = prod.cost || 0;
        }
        setItems(newItems);
    };

    const totalCost = items.reduce((acc, item) => acc + (item.quantity * item.cost), 0);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900">New Purchase Order</h3>
                    <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
                </div>
                <div className="p-6 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Supplier</label>
                            <select 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                                value={supplierId}
                                onChange={e => setSupplierId(e.target.value)}
                            >
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Destination Branch</label>
                            <select 
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                                value={branchId}
                                onChange={e => setBranchId(e.target.value)}
                            >
                                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Expected Delivery</label>
                            <div className="relative">
                                <Calendar size={16} className="absolute left-3 top-2.5 text-gray-400" />
                                <input 
                                    type="date" 
                                    className="w-full pl-9 border border-gray-300 rounded-lg p-2 text-sm"
                                    value={expectedDelivery}
                                    onChange={e => setExpectedDelivery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notes / Instructions</label>
                            <input 
                                type="text"
                                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                                placeholder="Optional"
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                            />
                        </div>
                    </div>

                     <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div className="flex justify-between items-center mb-3">
                            <h4 className="font-bold text-gray-800 text-sm">Order Items</h4>
                            <span className="text-xs font-mono bg-gray-200 px-2 py-1 rounded">Total: {tenant.currency}{totalCost.toLocaleString()}</span>
                        </div>
                        <div className="space-y-3">
                            {items.map((item, idx) => (
                                <div key={idx} className="flex gap-3 items-center">
                                    <select 
                                        className="flex-[2] border border-gray-300 rounded p-2 text-sm"
                                        value={item.productId}
                                        onChange={e => handleItemChange(idx, 'productId', e.target.value)}
                                    >
                                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                    <input 
                                        type="number" 
                                        className="w-20 border border-gray-300 rounded p-2 text-sm"
                                        placeholder="Qty"
                                        min="1"
                                        value={item.quantity}
                                        onChange={e => handleItemChange(idx, 'quantity', parseInt(e.target.value))}
                                    />
                                    <div className="relative w-24">
                                        <span className="absolute left-2 top-2 text-gray-500 text-xs">{tenant.currency}</span>
                                        <input 
                                            type="number" 
                                            className="w-full pl-6 border border-gray-300 rounded p-2 text-sm"
                                            placeholder="Cost"
                                            value={item.cost}
                                            onChange={e => handleItemChange(idx, 'cost', parseFloat(e.target.value))}
                                        />
                                    </div>
                                    <button onClick={() => handleRemoveItem(idx)} className="text-red-500 hover:text-red-700">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button onClick={handleAddItem} className="mt-3 text-sm text-indigo-600 font-bold hover:underline">+ Add Product</button>
                    </div>
                </div>
                 <div className="p-6 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
                    <button 
                        onClick={() => onCreate({ supplierId, branchId, items, totalCost, expectedDelivery, notes })}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                    >
                        Create Order
                    </button>
                </div>
            </div>
        </div>
    );
};

const SupplierView = ({ tenant }: { tenant: Tenant }) => {
    const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS.filter(s => s.tenantId === tenant.id));
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

    const handleSaveSupplier = (supplierData: any) => {
        if (editingSupplier) {
            setSuppliers(suppliers.map(s => s.id === editingSupplier.id ? { ...s, ...supplierData } : s));
        } else {
            const newSupplier: Supplier = {
                id: `sup-${Date.now()}`,
                tenantId: tenant.id,
                ...supplierData
            };
            setSuppliers([...suppliers, newSupplier]);
        }
        setIsModalOpen(false);
        setEditingSupplier(null);
    };

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this supplier?')) {
            setSuppliers(suppliers.filter(s => s.id !== id));
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">Supplier Management</h2>
                <button 
                    onClick={() => { setEditingSupplier(null); setIsModalOpen(true); }}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 flex items-center shadow-sm"
                >
                    <Plus size={16} className="mr-2"/> Add Supplier
                </button>
            </div>
             <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Name</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Contact</th>
                            <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-right font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {suppliers.map(s => (
                             <tr key={s.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 font-bold text-gray-900">{s.name}</td>
                                <td className="px-6 py-4">
                                    <div className="text-gray-900">{s.contactPerson}</div>
                                    <div className="text-xs text-gray-500">{s.email} • {s.phone}</div>
                                </td>
                                <td className="px-6 py-4 text-gray-600">{s.category}</td>
                                <td className="px-6 py-4 text-right">
                                    <button 
                                        onClick={() => { setEditingSupplier(s); setIsModalOpen(true); }}
                                        className="text-gray-400 hover:text-indigo-600 mr-3"
                                    >
                                        <Edit2 size={16}/>
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(s.id)}
                                        className="text-gray-400 hover:text-red-600"
                                    >
                                        <Trash2 size={16}/>
                                    </button>
                                </td>
                             </tr>
                        ))}
                    </tbody>
                </table>
             </div>

             {isModalOpen && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                     <div className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6">
                         <h3 className="text-lg font-bold text-gray-900 mb-4">{editingSupplier ? 'Edit Supplier' : 'Add Supplier'}</h3>
                         <form onSubmit={(e) => {
                             e.preventDefault();
                             const formData = new FormData(e.currentTarget);
                             handleSaveSupplier({
                                 name: formData.get('name'),
                                 contactPerson: formData.get('contact'),
                                 email: formData.get('email'),
                                 phone: formData.get('phone'),
                                 category: formData.get('category')
                             });
                         }}>
                             <div className="space-y-4">
                                 <div>
                                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Company Name</label>
                                     <input name="name" defaultValue={editingSupplier?.name} required type="text" className="w-full border border-gray-300 rounded-lg p-2 text-sm" />
                                 </div>
                                 <div>
                                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Person</label>
                                     <input name="contact" defaultValue={editingSupplier?.contactPerson} required type="text" className="w-full border border-gray-300 rounded-lg p-2 text-sm" />
                                 </div>
                                 <div className="grid grid-cols-2 gap-4">
                                     <div>
                                         <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                         <input name="email" defaultValue={editingSupplier?.email} required type="email" className="w-full border border-gray-300 rounded-lg p-2 text-sm" />
                                     </div>
                                     <div>
                                         <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label>
                                         <input name="phone" defaultValue={editingSupplier?.phone} required type="text" className="w-full border border-gray-300 rounded-lg p-2 text-sm" />
                                     </div>
                                 </div>
                                 <div>
                                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
                                     <input name="category" defaultValue={editingSupplier?.category} required type="text" className="w-full border border-gray-300 rounded-lg p-2 text-sm" placeholder="e.g. Produce, Electronics" />
                                 </div>
                             </div>
                             <div className="mt-6 flex justify-end space-x-3">
                                 <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
                                 <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Save</button>
                             </div>
                         </form>
                     </div>
                 </div>
             )}
        </div>
    )
}

const TeamManagement = ({ tenant }: { tenant: Tenant }) => {
  const [branches, setBranches] = useState<Branch[]>(MOCK_BRANCHES.filter(b => b.tenantId === tenant.id));
  const [users, setUsers] = useState<User[]>(SAMPLE_USERS.filter(u => u.tenantId === tenant.id));

  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Partial<Branch>>({});
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User>>({});

  const handleSaveBranch = () => {
    if (!editingBranch.name?.trim()) return;

    if (editingBranch.id) {
        setBranches(prev => prev.map(b => b.id === editingBranch.id ? { ...b, ...editingBranch } as Branch : b));
    } else {
        const newBranch: Branch = { 
            id: `branch_${crypto.randomUUID()}`, 
            tenantId: tenant.id, 
            status: 'active',
            name: editingBranch.name || 'New Branch',
            location: editingBranch.location || '',
            phone: editingBranch.phone || ''
        };
        setBranches(prev => [...prev, newBranch]);
    }
    setIsBranchModalOpen(false);
    setEditingBranch({});
  };

  const handleSaveUser = () => {
    if (!editingUser.email?.trim()) return;

    if (editingUser.id) {
        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...editingUser } as User : u));
    } else {
        const newUser: User = { 
            id: `user_${crypto.randomUUID()}`, 
            tenantId: tenant.id,
            name: editingUser.name || 'New User',
            email: editingUser.email || '',
            role: editingUser.role || UserRole.CASHIER,
            branchId: editingUser.branchId
        };
        setUsers(prev => [...prev, newUser]);
    }
    setIsUserModalOpen(false);
    setEditingUser({});
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
      {/* Branches Section */}
      <div className="lg:col-span-1 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Branches</h3>
          <button 
            onClick={() => { setEditingBranch({}); setIsBranchModalOpen(true); }}
            className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded hover:bg-indigo-100 font-medium"
          >
            + Add
          </button>
        </div>
        <div className="space-y-3">
          {branches.map(branch => (
             <div key={branch.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative group">
                <div className="flex justify-between items-start mb-2">
                   <h4 className="font-bold text-gray-900">{branch.name}</h4>
                   <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${branch.status === 'inactive' ? 'bg-red-400' : 'bg-green-400'}`}></span>
                      <button onClick={() => { setEditingBranch(branch); setIsBranchModalOpen(true); }} className="text-gray-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Edit2 size={14} />
                      </button>
                   </div>
                </div>
                <p className="text-sm text-gray-500 mb-2 flex items-center"><MapPin size={12} className="mr-1"/> {branch.location}</p>
                <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-2 mt-2">
                   <span>Mgr: {users.find(u => u.id === branch.managerId)?.name || 'Unassigned'}</span>
                   <span>{branch.phone}</span>
                </div>
             </div>
          ))}
        </div>
      </div>

      {/* Users Section */}
      <div className="lg:col-span-2 space-y-4">
         <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Staff Members</h3>
          <button 
            onClick={() => { setEditingUser({}); setIsUserModalOpen(true); }}
            className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded hover:bg-indigo-700 font-medium"
          >
            + Add User
          </button>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
             <thead className="bg-gray-50">
                <tr>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Branch</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                   <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-gray-200 text-sm">
                {users.map(u => (
                  <tr key={u.id}>
                     <td className="px-6 py-4 font-medium text-gray-900">{u.name}</td>
                     <td className="px-6 py-4 text-gray-500">{u.role}</td>
                     <td className="px-6 py-4 text-gray-500">{branches.find(b => b.id === u.branchId)?.name || 'Headquarters'}</td>
                     <td className="px-6 py-4"><span className="text-green-600 bg-green-50 px-2 py-0.5 rounded text-xs font-semibold">Active</span></td>
                     <td className="px-6 py-4 text-right">
                        <button 
                            onClick={() => { setEditingUser(u); setIsUserModalOpen(true); }}
                            className="text-gray-400 hover:text-indigo-600"
                        >
                            <Edit2 size={16} />
                        </button>
                     </td>
                  </tr>
                ))}
             </tbody>
          </table>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* Branch Modal */}
      {isBranchModalOpen && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                 <h3 className="text-lg font-bold text-gray-900 mb-4">{editingBranch.id ? 'Edit Branch' : 'Add New Branch'}</h3>
                 <div className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Branch Name</label>
                         <input type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" value={editingBranch.name || ''} onChange={e => setEditingBranch({...editingBranch, name: e.target.value})} />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                         <input type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" value={editingBranch.location || ''} onChange={e => setEditingBranch({...editingBranch, location: e.target.value})} />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                         <input type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" value={editingBranch.phone || ''} onChange={e => setEditingBranch({...editingBranch, phone: e.target.value})} />
                     </div>
                 </div>
                 <div className="mt-6 flex justify-end space-x-3">
                     <button onClick={() => setIsBranchModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
                     <button onClick={handleSaveBranch} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Save</button>
                 </div>
             </div>
        </div>
      )}

      {/* User Modal */}
      {isUserModalOpen && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                 <h3 className="text-lg font-bold text-gray-900 mb-4">{editingUser.id ? 'Edit User' : 'Add New User'}</h3>
                 <div className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                         <input type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" value={editingUser.name || ''} onChange={e => setEditingUser({...editingUser, name: e.target.value})} />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                         <input type="email" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" value={editingUser.email || ''} onChange={e => setEditingUser({...editingUser, email: e.target.value})} />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                             <select className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" value={editingUser.role || 'Cashier'} onChange={e => setEditingUser({...editingUser, role: e.target.value as any})}>
                                <option value="Manager">Manager</option>
                                <option value="Cashier">Cashier</option>
                                <option value="Tenant Admin">Admin</option>
                             </select>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                             <select className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" value={editingUser.branchId || ''} onChange={e => setEditingUser({...editingUser, branchId: e.target.value})}>
                                <option value="">Headquarters</option>
                                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                             </select>
                        </div>
                     </div>
                 </div>
                 <div className="mt-6 flex justify-end space-x-3">
                     <button onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
                     <button onClick={handleSaveUser} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Save</button>
                 </div>
             </div>
        </div>
      )}
    </div>
  );
};

const SettingsConfig = ({ tenant }: { tenant: Tenant }) => {
   const [activeSection, setActiveSection] = useState<'general' | 'receipt'>('general');
   const [receiptConfig, setReceiptConfig] = useState(tenant.receiptConfig || {
      businessName: tenant.name,
      address: '123 Market St, City',
      phone: '+1 234 567 8900',
      email: 'support@business.com',
      footerMessage: 'Thank you for shopping with us!',
      showTaxId: true,
      taxId: 'TAX-12345'
   });

   const handleSave = () => {
      alert('Settings saved successfully!');
   };

   return (
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
         <div className="lg:col-span-1 space-y-2">
            <button 
               onClick={() => setActiveSection('general')}
               className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeSection === 'general' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
            >
               General Information
            </button>
            <button 
               onClick={() => setActiveSection('receipt')}
               className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeSection === 'receipt' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
            >
               Receipt Configuration
            </button>
         </div>

         <div className="lg:col-span-3">
            {activeSection === 'general' && (
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 max-w-2xl">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">General Business Settings</h3>
                  <div className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                        <input type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" defaultValue={tenant.name} />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                           <select className="w-full border border-gray-300 rounded-lg p-2.5 text-sm" defaultValue={tenant.currency || 'UGX'}>
                              <option value="UGX">Ugandan Shilling (UGX)</option>
                              <option value="KES">Kenyan Shilling (KES)</option>
                              <option value="TZS">Tanzanian Shilling (TZS)</option>
                              <option value="USD">US Dollar (USD)</option>
                              <option value="EUR">Euro (EUR)</option>
                              <option value="GBP">British Pound (GBP)</option>
                           </select>
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
                           <select className="w-full border border-gray-300 rounded-lg p-2.5 text-sm">
                              <option>UTC +3 (EAT)</option>
                              <option>UTC</option>
                              <option>EST</option>
                              <option>PST</option>
                           </select>
                        </div>
                     </div>
                     <div className="pt-4">
                        <button onClick={handleSave} className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm flex items-center">
                           <Save size={16} className="mr-2"/> Save Changes
                        </button>
                     </div>
                  </div>
               </div>
            )}

            {activeSection === 'receipt' && (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Editor */}
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                     <h3 className="text-lg font-bold text-gray-900 mb-6">Receipt Designer</h3>
                     <div className="space-y-4">
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Header / Business Name</label>
                           <input 
                              type="text" 
                              className="w-full border border-gray-300 rounded-lg p-2 text-sm" 
                              value={receiptConfig.businessName}
                              onChange={e => setReceiptConfig({...receiptConfig, businessName: e.target.value})}
                           />
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Address Line</label>
                           <input 
                              type="text" 
                              className="w-full border border-gray-300 rounded-lg p-2 text-sm" 
                              value={receiptConfig.address}
                              onChange={e => setReceiptConfig({...receiptConfig, address: e.target.value})}
                           />
                        </div>
                         <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
                           <input 
                              type="text" 
                              className="w-full border border-gray-300 rounded-lg p-2 text-sm" 
                              value={receiptConfig.phone}
                              onChange={e => setReceiptConfig({...receiptConfig, phone: e.target.value})}
                           />
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Footer Message</label>
                           <textarea 
                              className="w-full border border-gray-300 rounded-lg p-2 text-sm" 
                              rows={3}
                              value={receiptConfig.footerMessage}
                              onChange={e => setReceiptConfig({...receiptConfig, footerMessage: e.target.value})}
                           />
                        </div>
                        <div className="pt-4">
                           <button onClick={handleSave} className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm flex items-center">
                              <Save size={16} className="mr-2"/> Save Configuration
                           </button>
                        </div>
                     </div>
                  </div>

                  {/* Live Preview */}
                  <div className="bg-gray-100 p-6 rounded-xl flex items-center justify-center border border-gray-200">
                     <div className="bg-white w-72 shadow-xl p-6 text-sm font-mono text-gray-600 relative">
                        <div className="absolute top-0 left-0 w-full h-2 bg-stripes opacity-10"></div>
                        <div className="text-center space-y-1 mb-6 border-b border-dashed border-gray-300 pb-4">
                           <h4 className="text-xl font-bold text-black uppercase">{receiptConfig.businessName || 'Store Name'}</h4>
                           <p className="text-xs">{receiptConfig.address}</p>
                           <p className="text-xs">{receiptConfig.phone}</p>
                           <p className="text-xs">{receiptConfig.email}</p>
                        </div>
                        
                        <div className="space-y-2 mb-6 text-xs">
                           <div className="flex justify-between"><span>Date:</span> <span>{new Date().toLocaleDateString()}</span></div>
                           <div className="flex justify-between"><span>Order #:</span> <span>#10234</span></div>
                           <div className="flex justify-between"><span>Cashier:</span> <span>John Doe</span></div>
                        </div>

                        <div className="border-b border-dashed border-gray-300 mb-4"></div>
                        
                        <div className="space-y-2 mb-4">
                           <div className="flex justify-between"><span>1 x Item A</span> <span>10,000</span></div>
                           <div className="flex justify-between"><span>2 x Item B</span> <span>24,000</span></div>
                           <div className="flex justify-between"><span>1 x Item C</span> <span>5,500</span></div>
                        </div>

                        <div className="border-t border-gray-800 pt-2 mb-6">
                           <div className="flex justify-between font-bold text-black text-lg">
                              <span>TOTAL</span>
                              <span>39,500</span>
                           </div>
                        </div>

                        <div className="text-center text-xs space-y-2">
                           <p>{receiptConfig.footerMessage}</p>
                           {receiptConfig.showTaxId && <p>Tax ID: {receiptConfig.taxId}</p>}
                           <div className="pt-4"><code className="bg-gray-100 p-1">||| |||| || |||| |||</code></div>
                        </div>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
};

const NotificationsCenter = ({ tenant }: { tenant: Tenant }) => {
  const notifications = MOCK_NOTIFICATIONS.filter(n => n.tenantId === tenant.id);

  return (
    <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="divide-y divide-gray-200">
                {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No new notifications</div>
                ) : (
                    notifications.map(n => (
                        <div key={n.id} className="p-4 flex items-start space-x-3 bg-white hover:bg-gray-50">
                             <div className={`p-2 rounded-full flex-shrink-0 ${
                                 n.type === 'warning' ? 'bg-orange-100 text-orange-600' :
                                 n.type === 'error' ? 'bg-red-100 text-red-600' :
                                 n.type === 'success' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                             }`}>
                                 {n.type === 'warning' ? <AlertTriangle size={16}/> : 
                                  n.type === 'error' ? <XCircle size={16}/> :
                                  n.type === 'success' ? <CheckCircle size={16}/> : <Bell size={16}/>}
                             </div>
                             <div>
                                 <p className="text-sm font-medium text-gray-900">{n.message}</p>
                                 <p className="text-xs text-gray-500 mt-1">{n.date}</p>
                             </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    </div>
  );
};

// UI Helpers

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

const InventoryNavBtn = ({ id, label, icon, active, onClick }: any) => (
    <button
        onClick={() => onClick(id)}
        className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            active === id ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
        }`}
    >
        {icon}
        <span>{label}</span>
        {active === id && <ChevronRight size={14} className="ml-auto" />}
    </button>
);

const StatCard = ({ title, value, icon, color }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
    </div>
    <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
  </div>
);

const ActivityItem = ({ text, time }: { text: string, time: string }) => (
  <div className="flex items-start space-x-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
     <div className="w-2 h-2 bg-indigo-400 rounded-full mt-2"></div>
     <div>
        <p className="text-sm text-gray-800">{text}</p>
        <p className="text-xs text-gray-400">{time}</p>
     </div>
  </div>
);
