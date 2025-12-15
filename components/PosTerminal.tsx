

import React, { useState, useMemo, useEffect } from 'react';
import { Tenant, User, Product, CartItem, Customer, Shift } from '../types';
import { MOCK_PRODUCTS, MOCK_CUSTOMERS } from '../constants';
import { 
  Search, Trash2, Plus, Minus, CreditCard, Banknote, QrCode, Percent, 
  Globe, ChevronDown, Scan, Printer, Mail, X, CheckCircle, ShoppingBag, 
  UserPlus, User as UserIcon, Wifi, WifiOff, PauseCircle, PlayCircle, 
  Clock, LogOut, ArrowRight, DollarSign
} from 'lucide-react';

interface PosProps {
  tenant: Tenant;
  user: User;
}

const CURRENCIES = [
  { code: 'UGX', symbol: 'USh', label: 'Ugandan Shilling (UGX)', rate: 1.0 },
  { code: 'KES', symbol: 'KSh', label: 'Kenyan Shilling (KES)', rate: 0.035 },
  { code: 'USD', symbol: '$', label: 'US Dollar (USD)', rate: 0.00027 },
  { code: 'EUR', symbol: '€', label: 'Euro (EUR)', rate: 0.00025 },
  { code: 'GBP', symbol: '£', label: 'British Pound (GBP)', rate: 0.00021 }
];

interface ReceiptData {
  orderId: string;
  date: string;
  tenantName: string;
  items: {
    name: string;
    qty: number;
    price: string;
    total: string;
  }[];
  subtotal: string;
  tax: string;
  total: string;
  paymentMethod: string;
  cashier: string;
  currencySymbol: string;
  customerName?: string;
}

interface HeldOrder {
  id: string;
  time: string;
  cart: CartItem[];
  customer: Customer | null;
  note: string;
}

export const PosTerminal: React.FC<PosProps> = ({ tenant, user }) => {
  // --- STATE ---
  const [shift, setShift] = useState<Shift | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // UI States
  const [isOffline, setIsOffline] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [showShiftModal, setShowShiftModal] = useState(true); // Gatekeeper
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showHeldOrders, setShowHeldOrders] = useState(false);
  
  // Complex Data
  const [heldOrders, setHeldOrders] = useState<HeldOrder[]>([]);
  const [currencyCode, setCurrencyCode] = useState('UGX');
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  // --- DATA SYNC ---
  // Load products from LocalStorage (if Admin added any) or fallback to MOCK
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
      const loadProducts = () => {
          const saved = localStorage.getItem('app_products');
          if (saved) {
              setAllProducts(JSON.parse(saved));
          } else {
              setAllProducts(MOCK_PRODUCTS);
          }
      };
      loadProducts();
      // Simple poll to check for updates every few seconds if admin updates in another tab
      const interval = setInterval(loadProducts, 2000);
      return () => clearInterval(interval);
  }, []);

  // --- EFFECTS ---

  // Initialize Shift State from LocalStorage
  useEffect(() => {
    const storedShift = localStorage.getItem(`shift_${user.id}`);
    if (storedShift) {
      setShift(JSON.parse(storedShift));
      setShowShiftModal(false);
    }
    
    // Set default currency based on Tenant
    setCurrencyCode(tenant.currency || 'UGX');
  }, [user.id, tenant.currency]);

  // Persist Shift Updates
  useEffect(() => {
    if (shift) {
      localStorage.setItem(`shift_${user.id}`, JSON.stringify(shift));
    }
  }, [shift, user.id]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') { e.preventDefault(); document.getElementById('prod-search')?.focus(); }
      if (e.key === 'F4') { e.preventDefault(); if(cart.length > 0) setShowPaymentModal(true); }
      if (e.key === 'F9') { e.preventDefault(); setIsOffline(prev => !prev); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart]);


  // --- HELPERS ---

  const getConvertedPrice = (basePrice: number) => {
    // Assume Tenant Base is the "Source" currency
    const tenantBaseCode = tenant.currency || 'UGX';
    const sourceRate = CURRENCIES.find(c => c.code === tenantBaseCode)?.rate || 1;
    const targetRate = CURRENCIES.find(c => c.code === currencyCode)?.rate || 1;
    
    // Formula: (Price / SourceRate) * TargetRate
    // Example: (10000 UGX / 1) * 0.00027 = 2.7 USD
    return (basePrice / sourceRate) * targetRate;
  };

  const getBasePriceFromConverted = (displayPrice: number) => {
    const tenantBaseCode = tenant.currency || 'UGX';
    const sourceRate = CURRENCIES.find(c => c.code === tenantBaseCode)?.rate || 1;
    const targetRate = CURRENCIES.find(c => c.code === currencyCode)?.rate || 1;
    
    return (displayPrice / targetRate) * sourceRate;
  };

  const activeSymbol = CURRENCIES.find(c => c.code === currencyCode)?.symbol || 'USh';

  // --- DATA ---

  const products = useMemo(() => allProducts.filter(p => p.tenantId === tenant.id), [tenant.id, allProducts]);
  const customers = useMemo(() => MOCK_CUSTOMERS.filter(c => c.tenantId === tenant.id), [tenant.id]);

  const filteredProducts = products.filter(p => {
    const sanitizedSearch = searchTerm.toLowerCase().replace(/[^\w\s-]/g, ''); // Simple sanitization
    // Support searching by Barcode, SKU, or Name
    const matchesSearch = p.name.toLowerCase().includes(sanitizedSearch) || 
                          p.sku.toLowerCase().includes(sanitizedSearch) ||
                          (p as any).barcode?.includes(sanitizedSearch); // Handle extended product field
    
    // If search matches a barcode exactly, we might want to auto-add, but for now just filter
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  // --- ACTIONS ---

  const addToCart = (product: Product) => {
    // Check if out of stock
    if (product.stock <= 0) {
        alert("Item is out of stock!");
        return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
            alert("Cannot add more than available stock.");
            return prev;
        }
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1, discount: 0, discountType: 'percent', isDiscountOpen: false }];
    });
  };

  const calculateItemTotalBase = (item: CartItem) => {
     const baseTotal = item.price * item.quantity;
     if (!item.discount) return baseTotal;
     return item.discountType === 'percent' 
        ? baseTotal * (1 - item.discount / 100) 
        : Math.max(0, baseTotal - item.discount);
  };

  const cartTotalBase = cart.reduce((sum, item) => sum + calculateItemTotalBase(item), 0);
  const taxBase = cartTotalBase * 0.18; // VAT 18% Standard in UG
  const finalTotalBase = cartTotalBase + taxBase;

  const handleHoldOrder = () => {
    if (cart.length === 0) return;
    const newHold: HeldOrder = {
        id: `HOLD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        time: new Date().toLocaleTimeString(),
        cart,
        customer: selectedCustomer,
        note: `Saved by ${user.name}`
    };
    setHeldOrders(prev => [newHold, ...prev]);
    setCart([]);
    setSelectedCustomer(null);
  };

  const handleResumeOrder = (order: HeldOrder) => {
      setCart(order.cart);
      setSelectedCustomer(order.customer);
      setHeldOrders(prev => prev.filter(o => o.id !== order.id));
      setShowHeldOrders(false);
  };

  const handleCheckout = (method: string, amountTendered?: number) => {
    setIsProcessing(true);
    
    // 1. Update Stock Logic
    const updatedProducts = allProducts.map(p => {
        const cartItem = cart.find(c => c.id === p.id);
        if (cartItem) {
            // Subtract stock, ensure it doesn't go below zero
            return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
    });

    // 2. Persist Stock to Storage and State
    setAllProducts(updatedProducts);
    localStorage.setItem('app_products', JSON.stringify(updatedProducts));

    // 3. Update Shift Data
    if (shift) {
        const newShift = { ...shift };
        newShift.totalSales += finalTotalBase;
        if (method === 'Cash') newShift.cashSales += finalTotalBase;
        else if (method === 'Card') newShift.cardSales += finalTotalBase;
        else newShift.digitalSales += finalTotalBase;
        setShift(newShift);
    }

    const newReceipt: ReceiptData = {
      orderId: `ORD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      date: new Date().toLocaleString(),
      tenantName: tenant.name,
      items: cart.map(item => ({
        name: item.name,
        qty: item.quantity,
        price: `${activeSymbol}${getConvertedPrice(item.price).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}`,
        total: `${activeSymbol}${getConvertedPrice(calculateItemTotalBase(item)).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}`
      })),
      subtotal: `${activeSymbol}${getConvertedPrice(cartTotalBase).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}`,
      tax: `${activeSymbol}${getConvertedPrice(taxBase).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}`,
      total: `${activeSymbol}${getConvertedPrice(finalTotalBase).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}`,
      paymentMethod: method,
      cashier: user.name,
      currencySymbol: activeSymbol,
      customerName: selectedCustomer?.name
    };

    setTimeout(() => {
      setReceiptData(newReceipt);
      setShowReceipt(true);
      setShowPaymentModal(false);
      setCart([]);
      setSelectedCustomer(null);
      setIsProcessing(false);
    }, 1000);
  };

  // --- RENDER ---

  if (showShiftModal && !shift) {
      return (
          <ShiftGatekeeper 
            user={user} 
            tenant={tenant}
            onOpen={(startCash) => {
                const newShift: Shift = {
                    id: `SHIFT-${crypto.randomUUID()}`,
                    userId: user.id,
                    tenantId: tenant.id,
                    branchId: user.branchId || 'main',
                    startTime: new Date().toISOString(),
                    startCash,
                    status: 'open',
                    totalSales: 0,
                    cashSales: 0,
                    cardSales: 0,
                    digitalSales: 0
                };
                setShift(newShift);
                setShowShiftModal(false);
            }} 
          />
      );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 relative font-sans">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #receipt-printable, #receipt-printable * { visibility: visible; }
          #receipt-printable { position: fixed; left: 0; top: 0; width: 100%; height: 100%; z-index: 9999; background: white; }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* LEFT: Product Grid */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <div className="bg-white px-4 py-3 shadow-sm z-10 flex justify-between items-center space-x-4">
           {/* Search & Scan */}
           <div className="flex flex-1 space-x-2 max-w-lg">
              <div className="relative flex-1">
                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                 <input 
                    id="prod-search"
                    type="text" 
                    placeholder="Search products (F1)..." 
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                 />
              </div>
              <button className="flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-lg hover:bg-gray-200 text-gray-600">
                  <Scan size={18} />
              </button>
           </div>

           {/* Customer Selector */}
           <div className="relative w-64">
               {selectedCustomer ? (
                   <div className="flex items-center justify-between bg-indigo-50 border border-indigo-100 px-3 py-2 rounded-lg cursor-pointer" onClick={() => setSelectedCustomer(null)}>
                       <div className="flex items-center overflow-hidden">
                           <UserIcon size={16} className="text-indigo-600 mr-2 flex-shrink-0" />
                           <span className="text-sm font-medium text-indigo-700 truncate">{selectedCustomer.name}</span>
                       </div>
                       <X size={14} className="text-indigo-400 hover:text-indigo-600" />
                   </div>
               ) : (
                   <div className="relative">
                       <input 
                           type="text"
                           placeholder="Select Customer (F2)..."
                           className="w-full pl-3 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                           value={customerSearch}
                           onChange={(e) => { setCustomerSearch(e.target.value); setShowCustomerDropdown(true); }}
                           onFocus={() => setShowCustomerDropdown(true)}
                           onBlur={() => setTimeout(() => setShowCustomerDropdown(false), 200)}
                       />
                       <UserPlus className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                       {showCustomerDropdown && (
                           <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                               {customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase().trim())).map(c => (
                                   <div 
                                      key={c.id} 
                                      className="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm"
                                      onMouseDown={() => { setSelectedCustomer(c); setCustomerSearch(''); }}
                                   >
                                       <p className="font-medium text-gray-800">{c.name}</p>
                                       <p className="text-xs text-gray-500">{c.phone}</p>
                                   </div>
                               ))}
                               <div className="px-4 py-2 border-t border-gray-100 text-center text-indigo-600 text-sm font-medium cursor-pointer hover:bg-indigo-50">
                                   + Add New Customer
                               </div>
                           </div>
                       )}
                   </div>
               )}
           </div>

           {/* Status Indicators */}
           <div className="flex items-center space-x-3">
              <button 
                onClick={() => setIsOffline(!isOffline)}
                title="Toggle Offline Mode"
                className={`p-2 rounded-lg transition-colors ${isOffline ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}
              >
                  {isOffline ? <WifiOff size={18} /> : <Wifi size={18} />}
              </button>
              
              <div className="relative">
                  <button 
                      onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                      className="flex items-center space-x-1 bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg hover:bg-white text-sm"
                  >
                      <Globe size={14} className="text-gray-500" />
                      <span className="font-semibold text-gray-700">{currencyCode}</span>
                  </button>
                  {showCurrencyDropdown && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                          {CURRENCIES.map(cur => (
                              <button
                                  key={cur.code}
                                  onClick={() => { setCurrencyCode(cur.code); setShowCurrencyDropdown(false); }}
                                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex justify-between"
                              >
                                  <span>{cur.label}</span>
                                  <span className="font-bold text-gray-400">{cur.symbol}</span>
                              </button>
                          ))}
                      </div>
                  )}
              </div>
           </div>
        </div>

        {/* Categories */}
        <div className="bg-white border-b border-gray-100 px-4 py-2 flex space-x-2 overflow-x-auto scrollbar-hide">
            {categories.map(cat => (
                <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat 
                        ? 'bg-slate-800 text-white shadow-sm' 
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}
                >
                    {cat}
                </button>
            ))}
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map(product => (
                 <ProductCard 
                    key={product.id} 
                    product={product} 
                    symbol={activeSymbol} 
                    price={getConvertedPrice(product.price)} 
                    onAdd={() => addToCart(product)} 
                 />
              ))}
           </div>
        </div>
      </div>

      {/* RIGHT: Cart & Checkout */}
      <div className="w-96 bg-white shadow-2xl z-20 flex flex-col border-l border-gray-200 h-full">
         {/* Cart Header */}
         <div className="px-5 py-4 border-b border-gray-100 bg-white">
            <div className="flex justify-between items-center mb-1">
                <h2 className="font-bold text-gray-800">Current Order</h2>
                <div className="flex space-x-2">
                    <button onClick={handleHoldOrder} title="Hold Order" className="p-1.5 text-gray-400 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 rounded-md transition-colors">
                        <PauseCircle size={18} />
                    </button>
                    <button onClick={() => setShowHeldOrders(true)} title="Recall Order" className="p-1.5 text-gray-400 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 rounded-md transition-colors relative">
                        <PlayCircle size={18} />
                        {heldOrders.length > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white"></span>}
                    </button>
                </div>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
                <span>Shift ID: #{shift?.id.slice(-6)}</span>
                <span className={`font-medium ${isOffline ? 'text-orange-500' : 'text-green-500'}`}>
                    {isOffline ? 'Offline Mode' : 'Online'}
                </span>
            </div>
         </div>

         {/* Cart Items */}
         <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
             {cart.map(item => (
                 <CartItemRow 
                    key={item.id} 
                    item={item} 
                    symbol={activeSymbol}
                    convertedPrice={getConvertedPrice(item.price)}
                    baseTotal={calculateItemTotalBase(item)}
                    convertedTotal={getConvertedPrice(calculateItemTotalBase(item))}
                    onRemove={() => setCart(prev => prev.filter(i => i.id !== item.id))}
                    onUpdateQty={(d) => setCart(prev => prev.map(i => i.id === item.id ? {...i, quantity: Math.max(1, i.quantity + d)} : i))}
                    onUpdateDiscount={(val, type) => setCart(prev => prev.map(i => i.id === item.id ? {...i, discount: val, discountType: type} : i))}
                    convertInput={getBasePriceFromConverted}
                    convertOutput={getConvertedPrice}
                 />
             ))}
             {cart.length === 0 && (
                 <div className="flex flex-col items-center justify-center h-48 text-gray-400 opacity-60">
                     <ShoppingBag className="w-12 h-12 mb-2"/>
                     <p className="text-sm">Cart is empty</p>
                 </div>
             )}
         </div>

         {/* Checkout Footer */}
         <div className="p-5 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
             <div className="space-y-2 mb-4">
                 <div className="flex justify-between text-sm text-gray-600">
                     <span>Subtotal</span>
                     <span>{activeSymbol}{getConvertedPrice(cartTotalBase).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                 </div>
                 <div className="flex justify-between text-sm text-gray-600">
                     <span>VAT (18%)</span>
                     <span>{activeSymbol}{getConvertedPrice(taxBase).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                 </div>
                 <div className="flex justify-between text-2xl font-bold text-gray-900 pt-3 border-t border-gray-100">
                     <span>Total</span>
                     <span>{activeSymbol}{getConvertedPrice(finalTotalBase).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                 </div>
             </div>
             
             <div className="grid grid-cols-2 gap-3 mb-3">
                 <button 
                    onClick={() => setShowShiftModal(true)}
                    className="flex items-center justify-center py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium text-sm transition-colors"
                 >
                     <Clock size={16} className="mr-2"/> Shift
                 </button>
                 <button className="flex items-center justify-center py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium text-sm transition-colors">
                     <Printer size={16} className="mr-2"/> Print Last
                 </button>
             </div>

             <button 
                 onClick={() => setShowPaymentModal(true)}
                 disabled={cart.length === 0}
                 className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
             >
                 PAY {activeSymbol}{getConvertedPrice(finalTotalBase).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}
             </button>
         </div>
      </div>

      {/* --- MODALS --- */}

      {/* Payment Modal */}
      {showPaymentModal && (
          <PaymentModal 
             total={getConvertedPrice(finalTotalBase)} 
             symbol={activeSymbol}
             onClose={() => setShowPaymentModal(false)}
             onConfirm={handleCheckout}
          />
      )}

      {/* Shift Management Modal (Gatekeeper or End Shift) */}
      {showShiftModal && shift && (
          <ShiftSummaryModal 
             shift={shift} 
             symbol={activeSymbol}
             tenant={tenant}
             onClose={() => setShowShiftModal(false)}
             onCloseShift={(endCash) => {
                 // Close Shift Logic
                 setShift(null);
                 localStorage.removeItem(`shift_${user.id}`);
                 setShowShiftModal(false);
                 alert('Shift Closed Successfully. Report generated.');
             }}
          />
      )}

      {/* Held Orders Modal */}
      {showHeldOrders && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl flex flex-col max-h-[80vh]">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                      <h3 className="font-bold text-gray-800">Held Orders</h3>
                      <button onClick={() => setShowHeldOrders(false)}><X size={20} className="text-gray-400"/></button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {heldOrders.length === 0 && <div className="text-center text-gray-400 py-8">No held orders.</div>}
                      {heldOrders.map(order => (
                          <div key={order.id} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors cursor-pointer" onClick={() => handleResumeOrder(order)}>
                              <div className="flex justify-between mb-2">
                                  <span className="font-bold text-gray-800">{order.customer?.name || 'Walk-in Customer'}</span>
                                  <span className="text-sm text-gray-500">{order.time}</span>
                              </div>
                              <div className="text-sm text-gray-600 mb-2">{order.cart.length} items • {order.note}</div>
                              <div className="flex justify-end">
                                  <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-medium">Resume</span>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div id="receipt-printable" className="bg-white w-full max-w-sm rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
             {/* ... Same Receipt Logic as before but cleaner ... */}
             <div className="p-4 bg-gray-900 text-white flex justify-between items-center no-print">
               <h3 className="font-bold flex items-center"><CheckCircle className="w-5 h-5 mr-2 text-green-400"/> Transaction Success</h3>
               <button onClick={() => setShowReceipt(false)} className="text-gray-400 hover:text-white"><X size={20}/></button>
             </div>
             <div className="p-6 bg-white flex-1 overflow-y-auto font-mono text-sm">
                 <div className="text-center mb-6">
                    <h2 className="text-xl font-bold uppercase">{receiptData.tenantName}</h2>
                    <p className="text-xs text-gray-500">Receipt #{receiptData.orderId}</p>
                    <p className="text-xs text-gray-500">{receiptData.date}</p>
                 </div>
                 {receiptData.customerName && <div className="mb-4 text-center border-b border-gray-100 pb-2">Customer: {receiptData.customerName}</div>}
                 <div className="space-y-2 mb-4">
                    {receiptData.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                            <span>{item.qty} x {item.name}</span>
                            <span>{item.total}</span>
                        </div>
                    ))}
                 </div>
                 <div className="border-t border-gray-200 pt-2 space-y-1 font-bold">
                    <div className="flex justify-between"><span>TOTAL</span><span>{receiptData.total}</span></div>
                 </div>
                 <div className="mt-4 text-center text-xs text-gray-400">
                    Paid via {receiptData.paymentMethod}
                 </div>
             </div>
             <div className="p-4 bg-gray-50 no-print flex space-x-3">
                 <button onClick={() => window.print()} className="flex-1 bg-white border border-gray-300 py-2 rounded-lg text-sm font-medium hover:bg-gray-100">Print</button>
                 <button onClick={() => setShowReceipt(false)} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">New Sale</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- SUB COMPONENTS ---

const ProductCard = ({ product, symbol, price, onAdd }: any) => (
    <div 
        onClick={onAdd}
        className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-indigo-300 cursor-pointer transition-all flex flex-col group h-full"
    >
        <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden relative">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className={`absolute top-1 right-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${product.stock <= 5 ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600'}`}>
                {product.stock} left
            </div>
        </div>
        <h4 className="font-semibold text-gray-800 text-sm line-clamp-2 leading-tight flex-1">{product.name}</h4>
        <div className="mt-2 text-indigo-700 font-bold text-lg">
            {symbol}{price.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}
        </div>
    </div>
);

const CartItemRow = ({ item, symbol, convertedPrice, baseTotal, convertedTotal, onRemove, onUpdateQty, onUpdateDiscount, convertInput, convertOutput }: any) => {
    const [isDiscountOpen, setDiscountOpen] = useState(false);
    return (
        <div className="p-3 bg-white border border-gray-200 rounded-lg shadow-sm group">
            <div className="flex justify-between items-start mb-2">
                <div className="flex-1 mr-2">
                    <h4 className="font-medium text-sm text-gray-900 line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-gray-500">{symbol}{convertedPrice.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</p>
                </div>
                <button onClick={onRemove} className="text-gray-300 hover:text-red-500 p-1"><Trash2 size={14} /></button>
            </div>
            
            <div className="flex items-center justify-between">
                <div className="flex items-center border border-gray-200 rounded-md bg-white h-7 w-20">
                     <button onClick={() => onUpdateQty(-1)} className="w-6 h-full flex items-center justify-center hover:bg-gray-50"><Minus size={10}/></button>
                     <div className="flex-1 text-center text-xs font-bold">{item.quantity}</div>
                     <button onClick={() => onUpdateQty(1)} className="w-6 h-full flex items-center justify-center hover:bg-gray-50"><Plus size={10}/></button>
                </div>
                
                <div className="flex items-center space-x-2">
                    <button 
                        onClick={() => setDiscountOpen(!isDiscountOpen)}
                        className={`p-1 rounded ${isDiscountOpen ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:text-indigo-600'}`}
                    >
                        <Percent size={14} />
                    </button>
                    <div className="text-right">
                         {item.discount > 0 && <p className="text-[10px] text-gray-400 line-through">{symbol}{(convertedPrice * item.quantity).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</p>}
                         <p className="font-bold text-sm text-gray-800">{symbol}{convertedTotal.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</p>
                    </div>
                </div>
            </div>

            {isDiscountOpen && (
                <div className="mt-2 pt-2 border-t border-dashed border-gray-100 flex items-center space-x-2">
                    <select 
                        className="text-xs border border-gray-200 rounded p-1"
                        value={item.discountType}
                        onChange={(e) => onUpdateDiscount(item.discount, e.target.value)}
                    >
                        <option value="percent">%</option>
                        <option value="amount">{symbol}</option>
                    </select>
                    <input 
                        type="number"
                        className="flex-1 text-xs border border-gray-200 rounded p-1 w-full"
                        placeholder="0"
                        value={item.discountType === 'percent' ? (item.discount || '') : (item.discount ? convertOutput(item.discount) : '')}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            // Store in state as base currency or percent
                            onUpdateDiscount(item.discountType === 'percent' ? val : convertInput(val), item.discountType);
                        }}
                    />
                </div>
            )}
        </div>
    );
};

const PaymentModal = ({ total, symbol, onClose, onConfirm }: any) => {
    const [method, setMethod] = useState('Cash');
    const [tendered, setTendered] = useState('');
    const change = Math.max(0, (parseFloat(tendered) || 0) - total);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-2xl font-bold text-center text-gray-900">Total to Pay</h2>
                    <div className="text-4xl font-extrabold text-center text-indigo-600 mt-2">{symbol}{total.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</div>
                </div>
                
                <div className="p-6">
                    <div className="grid grid-cols-3 gap-3 mb-6">
                        {['Cash', 'Card', 'Mobile'].map(m => (
                            <button 
                                key={m}
                                onClick={() => setMethod(m)}
                                className={`py-3 rounded-xl border-2 font-bold text-sm transition-all ${method === m ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}
                            >
                                {m}
                            </button>
                        ))}
                    </div>

                    {method === 'Cash' && (
                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Amount Tendered</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 font-bold text-lg">{symbol}</span>
                                    <input 
                                        type="number" 
                                        autoFocus
                                        className="w-full pl-10 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-2xl font-bold text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                        placeholder="0.00"
                                        value={tendered}
                                        onChange={e => setTendered(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl border border-green-100">
                                <span className="font-bold text-green-800">Change Due</span>
                                <span className="text-xl font-bold text-green-700">{symbol}{change.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</span>
                            </div>
                        </div>
                    )}
                    
                    {(method === 'Card' || method === 'Mobile') && (
                         <div className="bg-gray-50 rounded-xl p-8 flex flex-col items-center justify-center mb-6">
                             {method === 'Card' ? <CreditCard size={48} className="text-gray-400 mb-4"/> : <QrCode size={48} className="text-gray-400 mb-4"/>}
                             <p className="text-gray-500 text-sm font-medium animate-pulse">Waiting for terminal...</p>
                         </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={onClose} className="py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200">Cancel</button>
                        <button 
                            onClick={() => onConfirm(method, parseFloat(tendered))}
                            disabled={method === 'Cash' && (parseFloat(tendered) || 0) < total}
                            className="py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 disabled:opacity-50"
                        >
                            Confirm Payment
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ShiftGatekeeper = ({ user, tenant, onOpen }: any) => {
    const [cash, setCash] = useState('');
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 text-white p-4">
             <div className="max-w-md w-full bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700 text-center">
                 <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-600/50">
                     <Clock size={32} />
                 </div>
                 <h2 className="text-3xl font-bold mb-2">Start Shift</h2>
                 <p className="text-gray-400 mb-8">Hello, {user.name}. Please enter your starting cash drawer amount to begin selling.</p>
                 
                 <div className="relative mb-8">
                     <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold text-lg">{tenant.currency}</span>
                     <input 
                        type="number" 
                        autoFocus
                        className="w-full pl-10 pr-4 py-4 bg-gray-900 border border-gray-600 rounded-xl text-2xl font-bold text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        placeholder="0.00"
                        value={cash}
                        onChange={e => setCash(e.target.value)}
                     />
                 </div>
                 
                 <button 
                    onClick={() => onOpen(parseFloat(cash) || 0)}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-lg transition-all"
                 >
                     Open Register
                 </button>
                 <button className="mt-4 text-gray-500 hover:text-white text-sm">Cancel & Logout</button>
             </div>
        </div>
    );
};

const ShiftSummaryModal = ({ shift, symbol, tenant, onClose, onCloseShift }: any) => {
    const [closingCash, setClosingCash] = useState('');
    const expected = (shift.startCash || 0) + shift.cashSales;
    const actual = parseFloat(closingCash) || 0;
    const diff = actual - expected;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
             <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                 <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                     <div>
                        <h2 className="text-xl font-bold text-gray-900">Current Shift Details</h2>
                        <p className="text-sm text-gray-500">Started: {new Date(shift.startTime).toLocaleString()}</p>
                     </div>
                     <button onClick={onClose}><X size={20} className="text-gray-400"/></button>
                 </div>
                 
                 <div className="flex-1 overflow-y-auto p-6 space-y-6">
                     <div className="grid grid-cols-2 gap-4">
                         <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                             <p className="text-xs text-gray-500 uppercase font-bold">Total Sales</p>
                             <p className="text-2xl font-bold text-gray-900 mt-1">{symbol}{shift.totalSales.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</p>
                         </div>
                         <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                             <p className="text-xs text-gray-500 uppercase font-bold">Starting Cash</p>
                             <p className="text-2xl font-bold text-gray-900 mt-1">{symbol}{shift.startCash.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</p>
                         </div>
                     </div>

                     <div>
                        <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase">Sales Breakdown</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between p-3 bg-white border border-gray-100 rounded-lg">
                                <span className="text-gray-600">Cash Sales</span>
                                <span className="font-bold">{symbol}{shift.cashSales.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between p-3 bg-white border border-gray-100 rounded-lg">
                                <span className="text-gray-600">Card Sales</span>
                                <span className="font-bold">{symbol}{shift.cardSales.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between p-3 bg-white border border-gray-100 rounded-lg">
                                <span className="text-gray-600">Digital / Mobile</span>
                                <span className="font-bold">{symbol}{shift.digitalSales.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</span>
                            </div>
                        </div>
                     </div>

                     <div className="border-t border-gray-200 pt-6">
                        <h3 className="font-bold text-gray-900 mb-4">Reconciliation & Close</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Enter Closing Cash Amount</label>
                                <input 
                                    type="number"
                                    className="w-full p-3 border border-gray-300 rounded-lg font-bold text-gray-900 focus:ring-2 focus:ring-red-500 focus:outline-none"
                                    placeholder="0.00"
                                    value={closingCash}
                                    onChange={e => setClosingCash(e.target.value)}
                                />
                            </div>
                            {closingCash && (
                                <div className={`p-4 rounded-xl flex justify-between items-center ${diff < 0 ? 'bg-red-50 text-red-700' : diff > 0 ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                    <span className="font-bold text-sm">Discrepancy</span>
                                    <span className="font-bold">{diff > 0 ? '+' : ''}{symbol}{diff.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2})}</span>
                                </div>
                            )}
                        </div>
                     </div>
                 </div>

                 <div className="p-6 border-t border-gray-100 bg-gray-50">
                     <button 
                        onClick={() => onCloseShift(actual)}
                        className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-200 transition-all flex items-center justify-center"
                     >
                         <LogOut size={18} className="mr-2" /> End Shift & Print Report
                     </button>
                 </div>
             </div>
        </div>
    );
}

