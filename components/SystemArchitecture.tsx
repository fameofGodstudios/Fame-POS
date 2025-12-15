
import React, { useState } from 'react';
import { 
  Database, Server, Smartphone, Shield, Globe, Cpu, PlayCircle, ArrowRight, 
  Lock, Key, FileCode, Code, ChevronDown, ChevronRight, Terminal, 
  Container, GitBranch, Cloud, ServerCog, RefreshCcw, Activity
} from 'lucide-react';
import { UserRole } from '../types';
import { Permission, ROLE_PERMISSIONS } from '../services/rbacService';

export const SystemArchitecture: React.FC = () => {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-12 pb-20">
      <div className="border-b border-gray-200 pb-6">
        <h1 className="text-3xl font-bold text-gray-900">System Architecture & Technical Specifications</h1>
        <p className="text-gray-500 mt-2">Documentation for Fame POS Multi-Tenant SaaS Platform</p>
      </div>

      {/* 1. High Level Architecture */}
      <section>
        <h2 className="text-xl font-bold text-indigo-700 mb-6 flex items-center">
            <Globe className="mr-2" /> High-Level Architecture
        </h2>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <div className="space-y-4">
               <h3 className="font-semibold text-gray-800 border-b pb-2">Client Layer</h3>
               <ul className="space-y-2 text-sm text-gray-600">
                 <li className="flex items-center"><span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>Web App (React/Next.js)</li>
                 <li className="flex items-center"><span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>Mobile POS (React Native)</li>
                 <li className="flex items-center"><span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>Customer Kiosk (PWA)</li>
               </ul>
             </div>
             <div className="space-y-4">
               <h3 className="font-semibold text-gray-800 border-b pb-2">API Gateway & Logic</h3>
               <ul className="space-y-2 text-sm text-gray-600">
                 <li className="flex items-center"><span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>Load Balancer (Nginx/AWS ALB)</li>
                 <li className="flex items-center"><span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>Auth Middleware (JWT/OAuth2)</li>
                 <li className="flex items-center"><span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>Tenant Resolver Middleware</li>
                 <li className="flex items-center"><span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>Core API (Node.js/NestJS)</li>
               </ul>
             </div>
             <div className="space-y-4">
               <h3 className="font-semibold text-gray-800 border-b pb-2">Data Layer</h3>
               <ul className="space-y-2 text-sm text-gray-600">
                 <li className="flex items-center"><span className="w-2 h-2 bg-purple-400 rounded-full mr-2"></span>Primary DB (PostgreSQL - Row Level Security)</li>
                 <li className="flex items-center"><span className="w-2 h-2 bg-purple-400 rounded-full mr-2"></span>Cache (Redis)</li>
                 <li className="flex items-center"><span className="w-2 h-2 bg-purple-400 rounded-full mr-2"></span>Analytics (ClickHouse/BigQuery)</li>
               </ul>
             </div>
           </div>
        </div>
      </section>

      {/* 2. Database Schema */}
      <section>
        <h2 className="text-xl font-bold text-indigo-700 mb-6 flex items-center">
            <Database className="mr-2" /> Database Schema Design (PostgreSQL)
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          The system uses a <strong>Multi-Tenant Shared Database</strong> approach with Row-Level Security (RLS). 
          Every operational table includes a <code>tenant_id</code> column to ensure strict data isolation.
        </p>
        
        <div className="bg-slate-900 text-slate-300 p-6 rounded-xl font-mono text-xs md:text-sm overflow-x-auto shadow-lg space-y-8">
            
            {/* Zone 1: Platform Core */}
            <div>
                 <p className="text-indigo-400 font-bold mb-2 text-base border-b border-indigo-900 pb-1">// 1. PLATFORM CORE (SaaS Management)</p>
                 <p className="whitespace-pre-wrap">
{`/* Stores the shop/business accounts */
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(64) UNIQUE NOT NULL, -- For subdomains e.g., shop.famepos.com
  type VARCHAR(50) NOT NULL, -- 'Hardware', 'Retail', 'Supermarket'
  currency VARCHAR(3) DEFAULT 'USD',
  timezone VARCHAR(50) DEFAULT 'UTC',
  logo_url TEXT,
  settings JSONB DEFAULT '{}', -- Receipt config, tax rules, etc.
  created_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP -- Soft delete
);

/* SaaS Subscription Tiers */
CREATE TABLE subscription_plans (
  id VARCHAR(50) PRIMARY KEY, -- 'basic', 'pro', 'enterprise'
  name VARCHAR(100),
  price DECIMAL(10,2),
  features JSONB -- e.g. {"branches": 5, "users": 10}
);

/* Tenant Billing Status */
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  plan_id VARCHAR(50) REFERENCES subscription_plans(id),
  status VARCHAR(20), -- 'active', 'trial', 'past_due'
  current_period_end TIMESTAMP,
  stripe_customer_id VARCHAR(255),
  payment_method VARCHAR(50)
);

/* Billing History */
CREATE TABLE tenant_invoices (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  amount DECIMAL(10,2),
  status VARCHAR(20), -- 'paid', 'failed'
  invoice_pdf_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

/* System-wide Audit Logs */
CREATE TABLE system_logs (
  id BIGSERIAL PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  user_id UUID, -- Nullable if system action
  action VARCHAR(100), -- 'LOGIN', 'VOID_SALE', 'UPDATE_STOCK'
  entity_id UUID,
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT NOW()
);`}
                 </p>
            </div>

            {/* Zone 2: Inventory */}
            <div>
                 <p className="text-green-400 font-bold mb-2 text-base border-b border-green-900 pb-1">// 2. INVENTORY & SUPPLY CHAIN</p>
                 <p className="whitespace-pre-wrap">
{`CREATE TABLE categories (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  name VARCHAR(100),
  parent_id UUID REFERENCES categories(id) -- Supports subcategories
);

CREATE TABLE suppliers (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  address TEXT
);

CREATE TABLE products (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  category_id UUID REFERENCES categories(id),
  supplier_id UUID REFERENCES suppliers(id),
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100), -- Global SKU
  barcode VARCHAR(100),
  description TEXT,
  price DECIMAL(10,2) NOT NULL, -- Selling Price
  cost_price DECIMAL(10,2), -- For Margin Calc
  tax_rate DECIMAL(5,2) DEFAULT 0,
  track_inventory BOOLEAN DEFAULT TRUE,
  has_variants BOOLEAN DEFAULT FALSE,
  image_url TEXT
);

/* Product Variations (Size, Color) */
CREATE TABLE product_variants (
  id UUID PRIMARY KEY,
  product_id UUID REFERENCES products(id),
  tenant_id UUID REFERENCES tenants(id),
  name VARCHAR(100), -- e.g. "Size: L, Color: Red"
  sku VARCHAR(100),
  price_modifier DECIMAL(10,2) DEFAULT 0
);

/* Real-time Stock Count per Branch */
CREATE TABLE inventory_levels (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  branch_id UUID REFERENCES branches(id),
  product_id UUID REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  quantity INT DEFAULT 0,
  min_stock_level INT DEFAULT 5, -- Reorder point
  aisle_location VARCHAR(50),
  CONSTRAINT unique_stock UNIQUE (branch_id, product_id, variant_id)
);

/* Stock Movement Audit (The Ledger) */
CREATE TABLE stock_movements (
  id BIGSERIAL PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  branch_id UUID REFERENCES branches(id),
  product_id UUID REFERENCES products(id),
  variant_id UUID,
  type VARCHAR(50), -- 'SALE', 'RETURN', 'TRANSFER_IN', 'TRANSFER_OUT', 'ADJUSTMENT', 'PURCHASE'
  quantity INT, -- Positive or Negative
  reference_id UUID, -- Links to Sale ID or Transfer ID
  performed_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

/* B2B Orders */
CREATE TABLE purchase_orders (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  supplier_id UUID REFERENCES suppliers(id),
  branch_id UUID REFERENCES branches(id),
  status VARCHAR(20), -- 'DRAFT', 'ORDERED', 'RECEIVED'
  total_cost DECIMAL(10,2),
  expected_delivery DATE
);`}
                 </p>
            </div>

            {/* Zone 3: Commerce & Operations */}
            <div>
                 <p className="text-yellow-400 font-bold mb-2 text-base border-b border-yellow-900 pb-1">// 3. COMMERCE & OPERATIONS (Sales, Staff, CRM)</p>
                 <p className="whitespace-pre-wrap">
{`/* Physical Store Locations */
CREATE TABLE branches (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  name VARCHAR(100),
  location TEXT,
  contact_phone VARCHAR(20),
  is_main BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

/* Security Roles */
CREATE TABLE roles (
  id VARCHAR(50) PRIMARY KEY, -- 'tenant_admin', 'manager', 'cashier'
  name VARCHAR(100),
  description TEXT,
  permissions JSONB -- e.g. ["PROCESS_SALE", "VIEW_REPORTS"]
);

/* Staff Members */
CREATE TABLE users (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  branch_id UUID REFERENCES branches(id), -- User assigned home branch
  role_id VARCHAR(50) REFERENCES roles(id),
  full_name VARCHAR(100),
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active',
  last_login TIMESTAMP
);

CREATE TABLE customers (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  full_name VARCHAR(100),
  phone VARCHAR(20),
  email VARCHAR(255),
  loyalty_points INT DEFAULT 0,
  total_spend DECIMAL(12,2) DEFAULT 0
);

/* Cashier Shift Tracking */
CREATE TABLE shifts (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  branch_id UUID REFERENCES branches(id),
  user_id UUID REFERENCES users(id),
  start_time TIMESTAMP DEFAULT NOW(),
  end_time TIMESTAMP,
  start_cash DECIMAL(10,2),
  end_cash DECIMAL(10,2),
  expected_cash DECIMAL(10,2),
  status VARCHAR(20) -- 'OPEN', 'CLOSED'
);

/* Sales Header */
CREATE TABLE sales (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  branch_id UUID REFERENCES branches(id),
  customer_id UUID REFERENCES customers(id),
  user_id UUID REFERENCES users(id), -- Cashier
  shift_id UUID REFERENCES shifts(id),
  total_amount DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  status VARCHAR(20) DEFAULT 'COMPLETED', -- 'COMPLETED', 'PARKED', 'VOIDED', 'REFUNDED'
  payment_method VARCHAR(50), -- 'CASH', 'CARD', 'SPLIT'
  created_at TIMESTAMP DEFAULT NOW()
);

/* Sales Line Items */
CREATE TABLE sale_items (
  id UUID PRIMARY KEY,
  sale_id UUID REFERENCES sales(id),
  tenant_id UUID REFERENCES tenants(id),
  product_id UUID REFERENCES products(id),
  variant_id UUID,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL, -- Price at time of sale
  unit_cost DECIMAL(10,2), -- Cost at time of sale (for accurate profit reporting)
  discount DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL
);

/* Payment Details (for split payments) */
CREATE TABLE payments (
  id UUID PRIMARY KEY,
  sale_id UUID REFERENCES sales(id),
  tenant_id UUID REFERENCES tenants(id),
  method VARCHAR(50), -- 'CASH', 'VISA', 'M-PESA'
  amount DECIMAL(10,2),
  reference_code VARCHAR(100) -- Transaction ID from terminal/gateway
);

/* Operational Expenses */
CREATE TABLE expenses (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  branch_id UUID REFERENCES branches(id),
  user_id UUID REFERENCES users(id),
  category VARCHAR(100), -- 'Rent', 'Utilities', 'Petty Cash'
  description TEXT,
  amount DECIMAL(10,2),
  date DATE DEFAULT CURRENT_DATE
);`}
                 </p>
            </div>
        </div>
      </section>

      {/* 3. Security & RBAC Model */}
      <section>
        <h2 className="text-xl font-bold text-indigo-700 mb-6 flex items-center">
            <Shield className="mr-2" /> Security & RBAC Model
        </h2>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center"><Lock size={18} className="mr-2 text-gray-500"/> Permissions Matrix</h3>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="text-left py-3 px-4 font-semibold text-gray-700">Permission Scope</th>
                            <th className="text-center py-3 px-4 font-semibold text-indigo-600">Super Admin</th>
                            <th className="text-center py-3 px-4 font-semibold text-blue-600">Tenant Admin</th>
                            <th className="text-center py-3 px-4 font-semibold text-green-600">Manager</th>
                            <th className="text-center py-3 px-4 font-semibold text-gray-600">Cashier</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {Object.values(Permission).map(perm => {
                            const formatName = perm.replace(/_/g, ' ').toUpperCase();
                            return (
                                <tr key={perm} className="hover:bg-gray-50 transition-colors">
                                    <td className="py-2 px-4 text-gray-600 font-medium">{formatName}</td>
                                    <td className="py-2 px-4 text-center">{ROLE_PERMISSIONS[UserRole.SUPER_ADMIN].includes(perm) ? <Check /> : <Cross />}</td>
                                    <td className="py-2 px-4 text-center">{ROLE_PERMISSIONS[UserRole.TENANT_ADMIN].includes(perm) ? <Check /> : <Cross />}</td>
                                    <td className="py-2 px-4 text-center">{ROLE_PERMISSIONS[UserRole.MANAGER].includes(perm) ? <Check /> : <Cross />}</td>
                                    <td className="py-2 px-4 text-center">{ROLE_PERMISSIONS[UserRole.CASHIER].includes(perm) ? <Check /> : <Cross />}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
             <div className="bg-slate-900 p-6 rounded-xl shadow-lg border border-slate-800">
                <h3 className="font-bold text-gray-200 mb-4 flex items-center"><FileCode size={18} className="mr-2"/> API Authorization Middleware</h3>
                <p className="text-gray-400 text-xs mb-4">Express/NestJS Middleware Implementation</p>
                <code className="text-xs font-mono text-green-400 whitespace-pre-wrap">
{`// middleware/auth.middleware.ts

const requirePermission = (permission) => {
  return (req, res, next) => {
    const user = req.user; // Extracted from JWT

    // 1. Check if user exists
    if (!user) return res.status(401).send('Unauthorized');

    // 2. Lookup Roles
    const userPermissions = ROLE_PERMISSIONS[user.role];

    // 3. Validate Permission
    if (!userPermissions.includes(permission)) {
      console.warn(\`User \${user.id} denied access to \${permission}\`);
      return res.status(403).send('Forbidden: Insufficient Permissions');
    }

    // 4. Tenant Isolation (Implicit)
    // req.tenantId is injected by tenant resolver
    if (user.role !== 'Super Admin' && user.tenantId !== req.tenantId) {
       return res.status(403).send('Forbidden: Tenant Mismatch');
    }

    next();
  };
};

// Usage in Routes
app.post('/inventory', 
  requirePermission('manage_inventory'), 
  inventoryController.create
);`}
                </code>
             </div>
             
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                 <h3 className="font-bold text-gray-900 mb-4 flex items-center"><Key size={18} className="mr-2"/> Authentication Flow</h3>
                 <ul className="space-y-4">
                     <li className="flex items-start">
                         <div className="bg-indigo-100 p-2 rounded-lg mr-3 text-indigo-600 font-bold text-xs">1</div>
                         <div>
                             <p className="font-bold text-sm text-gray-800">Login Request</p>
                             <p className="text-xs text-gray-500">Client sends Email/Password. Backend validates hash.</p>
                         </div>
                     </li>
                     <li className="flex items-start">
                         <div className="bg-indigo-100 p-2 rounded-lg mr-3 text-indigo-600 font-bold text-xs">2</div>
                         <div>
                             <p className="font-bold text-sm text-gray-800">JWT Generation</p>
                             <p className="text-xs text-gray-500">Server signs JWT containing <span className="font-mono text-indigo-600">{' { userId, tenantId, role } '}</span>.</p>
                         </div>
                     </li>
                     <li className="flex items-start">
                         <div className="bg-indigo-100 p-2 rounded-lg mr-3 text-indigo-600 font-bold text-xs">3</div>
                         <div>
                             <p className="font-bold text-sm text-gray-800">Client Storage</p>
                             <p className="text-xs text-gray-500">React app stores token in HTTP-Only Cookie or Secure LocalStorage.</p>
                         </div>
                     </li>
                     <li className="flex items-start">
                         <div className="bg-indigo-100 p-2 rounded-lg mr-3 text-indigo-600 font-bold text-xs">4</div>
                         <div>
                             <p className="font-bold text-sm text-gray-800">Protected Request</p>
                             <p className="text-xs text-gray-500">Middleware decodes JWT, checks <span className="font-mono">ROLE_PERMISSIONS</span>, and grants access.</p>
                         </div>
                     </li>
                 </ul>
             </div>
        </div>
      </section>

      {/* 4. API Reference (Swagger Style) */}
      <section>
        <h2 className="text-xl font-bold text-indigo-700 mb-6 flex items-center">
            <Terminal className="mr-2" /> API Reference v1.0
        </h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div className="p-4 bg-gray-50 border-b border-gray-200 text-sm text-gray-500 flex justify-between">
                 <span>Base URL: <code className="bg-gray-200 px-1 rounded">https://api.famepos.com/v1</code></span>
                 <span>Format: JSON</span>
             </div>
             
             <div className="divide-y divide-gray-200">
                 {/* Auth Group */}
                 <ApiGroup title="Authentication" description="User login and token management">
                     <ApiEndpoint 
                        method="POST" 
                        path="/auth/login" 
                        summary="Authenticate user and retrieve token"
                        body={`{
  "email": "user@tenant.com",
  "password": "secure_password"
}`}
                        response={`{
  "accessToken": "eyJhbGciOiJIUz...",
  "user": {
    "id": "usr_123",
    "role": "Tenant Admin",
    "tenantId": "tnt_abc"
  }
}`}
                     />
                 </ApiGroup>

                 {/* Tenants Group */}
                 <ApiGroup title="Tenants & Onboarding" description="Workspace management">
                     <ApiEndpoint 
                        method="POST" 
                        path="/tenants/register" 
                        summary="Register a new shop/tenant"
                        body={`{
  "businessName": "Joe's Hardware",
  "plan": "pro",
  "owner": {
    "name": "Joe Doe",
    "email": "joe@example.com"
  }
}`}
                        response={`{
  "tenantId": "tnt_8829",
  "status": "provisioning",
  "message": "Workspace creation queued"
}`}
                     />
                      <ApiEndpoint 
                        method="GET" 
                        path="/tenants/me" 
                        summary="Get current tenant details"
                        response={`{
  "id": "tnt_abc",
  "name": "TechHaven Hardware",
  "subscription": { "status": "active" },
  "currency": "$"
}`}
                     />
                 </ApiGroup>

                 {/* Inventory Group */}
                 <ApiGroup title="Inventory & Products" description="Product catalog and stock levels">
                     <ApiEndpoint 
                        method="GET" 
                        path="/products" 
                        summary="List all products (Paginated)"
                        response={`{
  "data": [
    { "id": "p1", "name": "Drill", "price": 89.99, "stock": 45 }
  ],
  "meta": { "total": 120, "page": 1 }
}`}
                     />
                     <ApiEndpoint 
                        method="POST" 
                        path="/products" 
                        summary="Create a new product"
                        body={`{
  "name": "Hammer",
  "sku": "HM-001",
  "price": 12.50,
  "cost": 8.00,
  "categoryId": "cat_tools"
}`}
                        response={`{ "id": "p_new_123", "success": true }`}
                     />
                     <ApiEndpoint 
                        method="PATCH" 
                        path="/inventory/:branchId/adjust" 
                        summary="Adjust stock level for a branch"
                        body={`{
  "productId": "p1",
  "quantity": -2,
  "reason": "damage"
}`}
                        response={`{ "newLevel": 43 }`}
                     />
                 </ApiGroup>

                 {/* Sales Group */}
                 <ApiGroup title="Sales & POS" description="Transaction processing">
                     <ApiEndpoint 
                        method="POST" 
                        path="/sales" 
                        summary="Create a new sale transaction"
                        body={`{
  "branchId": "br_main",
  "items": [
    { "productId": "p1", "qty": 1, "price": 89.99 },
    { "productId": "p2", "qty": 2, "price": 12.50 }
  ],
  "paymentMethod": "Card",
  "total": 114.99
}`}
                        response={`{
  "saleId": "s_9988",
  "receiptUrl": "/receipts/s_9988.pdf",
  "timestamp": "2023-10-27T10:00:00Z"
}`}
                     />
                 </ApiGroup>

                  {/* Branches Group */}
                 <ApiGroup title="Branch Management" description="Multi-location setup">
                     <ApiEndpoint 
                        method="GET" 
                        path="/branches" 
                        summary="List all active branches"
                        response={`[
  { "id": "br_1", "name": "HQ", "location": "Main St" },
  { "id": "br_2", "name": "Westside", "location": "4th Ave" }
]`}
                     />
                 </ApiGroup>

                 {/* Users & Roles Group */}
                 <ApiGroup title="Users & Roles" description="Staff and permission management">
                     <ApiEndpoint 
                        method="GET" 
                        path="/users" 
                        summary="List all users (Supports filtering)"
                        response={`{
  "data": [
    { "id": "u1", "name": "John", "role": "Manager", "branchId": "br_1" }
  ],
  "meta": { "total": 5 }
}`}
                     />
                     <ApiEndpoint 
                        method="POST" 
                        path="/users" 
                        summary="Invite a new staff member"
                        body={`{
  "email": "sarah@example.com",
  "role": "Cashier",
  "branchId": "br_1"
}`}
                        response={`{ "id": "u2", "status": "invited" }`}
                     />
                 </ApiGroup>

                 {/* Reports Group */}
                 <ApiGroup title="Reports & Analytics" description="Business intelligence endpoints">
                     <ApiEndpoint 
                        method="GET" 
                        path="/reports/sales" 
                        summary="Get aggregated sales data"
                        body={`?from=2023-01-01&to=2023-01-31&branch=all`}
                        response={`{
  "revenue": 15000.00,
  "profit": 3200.00,
  "dailyTrend": [...]
}`}
                     />
                     <ApiEndpoint 
                        method="GET" 
                        path="/reports/top-products" 
                        summary="Get best performing inventory"
                        response={`[
  { "productId": "p1", "name": "Drill", "sold": 45 }
]`}
                     />
                 </ApiGroup>

                 {/* Billing Group */}
                 <ApiGroup title="Subscriptions & Billing" description="Payment and plan management">
                     <ApiEndpoint 
                        method="GET" 
                        path="/billing/invoices" 
                        summary="Retrieve invoice history"
                        response={`[
  { "id": "inv_123", "amount": 79.00, "status": "paid", "pdfUrl": "..." }
]`}
                     />
                     <ApiEndpoint 
                        method="POST" 
                        path="/billing/subscription" 
                        summary="Update subscription plan"
                        body={`{ "planId": "enterprise" }`}
                        response={`{ "status": "active", "nextBill": "2023-11-01" }`}
                     />
                 </ApiGroup>
             </div>
        </div>
      </section>

      {/* 5. Onboarding Flow Documentation */}
      <section>
         <h2 className="text-xl font-bold text-indigo-700 mb-6 flex items-center">
            <PlayCircle className="mr-2" /> User Onboarding Flow
        </h2>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-4">
                <StepCard num="1" title="Registration" desc="User submits business details. API validates uniqueness." />
                <Arrow />
                <StepCard num="2" title="Plan Selection" desc="User selects tier. Free trial sets 14-day expiry." />
                <Arrow />
                <StepCard num="3" title="Payment Setup" desc="Stripe intent created. Mobile Money push notification sent." />
                <Arrow />
                <StepCard num="4" title="Provisioning" desc="Backend worker creates schema, seeds data, & emails credentials." />
            </div>
        </div>
      </section>

      {/* 6. Tech Stack */}
      <section>
         <h2 className="text-xl font-bold text-indigo-700 mb-6 flex items-center">
            <Cpu className="mr-2" /> Technology Stack
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StackCard title="Frontend" items={['React 18', 'TypeScript', 'Tailwind CSS', 'Recharts']} color="bg-blue-50 border-blue-100" />
            <StackCard title="Backend" items={['Node.js', 'NestJS (Modular)', 'GraphQL + REST', 'Socket.io (Realtime)']} color="bg-green-50 border-green-100" />
            <StackCard title="Database" items={['PostgreSQL 15', 'Redis (Caching)', 'Prisma ORM']} color="bg-purple-50 border-purple-100" />
            <StackCard title="Infrastructure" items={['Docker', 'Kubernetes', 'AWS (S3, RDS)', 'Stripe Connect (Billing)']} color="bg-orange-50 border-orange-100" />
        </div>
      </section>

       {/* 7. DevOps & Deployment Guide */}
       <section>
         <h2 className="text-xl font-bold text-indigo-700 mb-6 flex items-center">
            <ServerCog className="mr-2" /> DevOps & Deployment Guide
        </h2>
        <div className="space-y-8">
            
            {/* Phase 1: Containerization */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Container size={20} /></div>
                    <h3 className="text-lg font-bold text-gray-900">Phase 1: Containerization Strategy</h3>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                        <p className="text-sm text-gray-600 mb-3">Multi-stage <strong>Dockerfile</strong> for production optimization.</p>
                        <div className="bg-slate-900 text-slate-300 p-4 rounded-lg font-mono text-xs overflow-x-auto">
{`FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
ENV NODE_ENV=production
CMD ["node", "dist/main"]`}
                        </div>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600 mb-3"><strong>docker-compose.yml</strong> for orchestration.</p>
                        <div className="bg-slate-900 text-slate-300 p-4 rounded-lg font-mono text-xs overflow-x-auto">
{`version: '3.8'
services:
  api:
    build: .
    ports: ["3000:3000"]
    env_file: .env.production
    depends_on: [db, redis]
  
  db:
    image: postgres:15-alpine
    volumes: [pg_data:/var/lib/postgresql/data]
    environment:
      POSTGRES_DB: famepos
      
  redis:
    image: redis:alpine`}
                        </div>
                    </div>
                </div>
            </div>

            {/* Phase 2: Traffic & Load Balancing */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 bg-green-100 rounded-lg text-green-600"><Globe size={20} /></div>
                    <h3 className="text-lg font-bold text-gray-900">Phase 2: Traffic & Multi-Tenancy</h3>
                </div>
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        <strong>Nginx Reverse Proxy</strong> handles SSL termination and wildcard subdomains for tenants (e.g., <code>*.famepos.com</code>).
                    </p>
                    <div className="bg-slate-900 text-slate-300 p-4 rounded-lg font-mono text-xs overflow-x-auto">
{`server {
    listen 443 ssl http2;
    server_name *.famepos.com; # Wildcard for tenants

    ssl_certificate /etc/letsencrypt/live/famepos.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/famepos.com/privkey.pem;

    location / {
        proxy_pass http://api:3000;
        proxy_set_header Host $host; # Pass subdomains to backend
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}`}
                    </div>
                </div>
            </div>

            {/* Phase 3: CI/CD Pipeline */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 bg-purple-100 rounded-lg text-purple-600"><GitBranch size={20} /></div>
                    <h3 className="text-lg font-bold text-gray-900">Phase 3: Automated CI/CD Pipeline</h3>
                </div>
                <div className="flex flex-col md:flex-row items-center justify-between text-center space-y-4 md:space-y-0">
                    <div className="flex-1 border border-gray-200 rounded p-3">
                        <span className="font-bold text-gray-800 text-sm block">Push to Main</span>
                        <span className="text-xs text-gray-500">GitHub / GitLab</span>
                    </div>
                    <ArrowRight className="text-gray-400 mx-2 hidden md:block" />
                    <div className="flex-1 border border-gray-200 rounded p-3 bg-gray-50">
                        <span className="font-bold text-indigo-600 text-sm block">Run Tests</span>
                        <span className="text-xs text-gray-500">Linting, Unit & E2E</span>
                    </div>
                    <ArrowRight className="text-gray-400 mx-2 hidden md:block" />
                    <div className="flex-1 border border-gray-200 rounded p-3">
                        <span className="font-bold text-gray-800 text-sm block">Build Docker Image</span>
                        <span className="text-xs text-gray-500">Tag: sha-xyz123</span>
                    </div>
                    <ArrowRight className="text-gray-400 mx-2 hidden md:block" />
                    <div className="flex-1 border border-gray-200 rounded p-3 bg-gray-50">
                        <span className="font-bold text-indigo-600 text-sm block">Deploy to Prod</span>
                        <span className="text-xs text-gray-500">SSH / Kubernetes Apply</span>
                    </div>
                </div>
            </div>

             {/* Phase 4: Database & Config */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-orange-100 rounded-lg text-orange-600"><RefreshCcw size={20} /></div>
                        <h3 className="text-lg font-bold text-gray-900">Backup Strategy</h3>
                    </div>
                    <ul className="space-y-3 text-sm text-gray-600">
                        <li className="flex items-start">
                             <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 mr-2"></div>
                             <span><strong>WAL Archiving:</strong> Enable Point-in-Time Recovery (PITR) to S3 buckets for disaster recovery.</span>
                        </li>
                        <li className="flex items-start">
                             <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 mr-2"></div>
                             <span><strong>Daily Dumps:</strong> Scheduled `pg_dump` of all tenant data to cold storage.</span>
                        </li>
                        <li className="flex items-start">
                             <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 mr-2"></div>
                             <span><strong>RLS Policy:</strong> Ensure Row Level Security policies are applied to all new migrations.</span>
                        </li>
                    </ul>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-gray-100 rounded-lg text-gray-600"><ServerCog size={20} /></div>
                        <h3 className="text-lg font-bold text-gray-900">Environment Vars</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono text-gray-600">
                        <div className="p-2 bg-gray-50 rounded border">NODE_ENV=production</div>
                        <div className="p-2 bg-gray-50 rounded border">PORT=3000</div>
                        <div className="p-2 bg-gray-50 rounded border">DATABASE_URL=postgres://...</div>
                        <div className="p-2 bg-gray-50 rounded border">REDIS_URL=redis://...</div>
                        <div className="p-2 bg-gray-50 rounded border">JWT_SECRET=super_secret</div>
                        <div className="p-2 bg-gray-50 rounded border">STRIPE_KEY=sk_live_...</div>
                    </div>
                </div>
            </div>

            {/* Phase 5: Monitoring & Observability */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 bg-red-100 rounded-lg text-red-600"><Activity size={20} /></div>
                    <h3 className="text-lg font-bold text-gray-900">Phase 5: Monitoring & Observability</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div className="space-y-2">
                        <h4 className="font-bold text-gray-900 text-sm">Logging (ELK/Loki)</h4>
                        <p className="text-xs text-gray-600">
                           Centralized logging is critical. 
                           Container logs (stdout) should be shipped by <strong>Filebeat</strong> or <strong>Fluentd</strong> to ElasticSearch or Grafana Loki.
                           Tag logs with <code>tenant_id</code> for easier troubleshooting.
                        </p>
                     </div>
                     <div className="space-y-2">
                        <h4 className="font-bold text-gray-900 text-sm">Metrics (Prometheus)</h4>
                        <p className="text-xs text-gray-600">
                           Expose a <code>/metrics</code> endpoint in NestJS using <code>prom-client</code>.
                           Scrape via <strong>Prometheus</strong> and visualize in <strong>Grafana</strong>.
                           Key metrics: HTTP Request Duration, DB Connection Pool, Error Rates.
                        </p>
                     </div>
                     <div className="space-y-2">
                        <h4 className="font-bold text-gray-900 text-sm">Tracing (OpenTelemetry)</h4>
                        <p className="text-xs text-gray-600">
                           Implement distributed tracing to track requests across microservices.
                           Use <strong>Jaeger</strong> or <strong>Tempo</strong> to visualize latency bottlenecks per tenant.
                        </p>
                     </div>
                </div>
            </div>

        </div>
      </section>
    </div>
  );
};

// --- API Documentation Sub-components ---

const ApiGroup: React.FC<{ title: string, description: string, children: React.ReactNode }> = ({ title, description, children }) => {
    const [isOpen, setIsOpen] = useState(true);
    return (
        <div className="border-b border-gray-100 last:border-0">
             <div 
                className="p-4 bg-gray-50 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
             >
                 <div>
                    <h3 className="font-bold text-gray-800">{title}</h3>
                    <p className="text-xs text-gray-500">{description}</p>
                 </div>
                 {isOpen ? <ChevronDown size={16} className="text-gray-400"/> : <ChevronRight size={16} className="text-gray-400"/>}
             </div>
             {isOpen && <div className="divide-y divide-gray-100">{children}</div>}
        </div>
    )
}

const ApiEndpoint: React.FC<{ method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH', path: string, summary: string, body?: string, response?: string }> = ({ 
    method, path, summary, body, response 
}) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const colors = {
        GET: 'bg-blue-100 text-blue-700 border-blue-200',
        POST: 'bg-green-100 text-green-700 border-green-200',
        PUT: 'bg-orange-100 text-orange-700 border-orange-200',
        PATCH: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        DELETE: 'bg-red-100 text-red-700 border-red-200'
    };

    return (
        <div className="bg-white">
            <div 
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center space-x-3 overflow-hidden">
                    <span className={`px-2 py-1 rounded text-xs font-bold border w-16 text-center shrink-0 ${colors[method]}`}>{method}</span>
                    <span className="font-mono text-sm text-gray-700 truncate">{path}</span>
                    <span className="text-sm text-gray-500 hidden sm:inline">- {summary}</span>
                </div>
                {isExpanded ? <ChevronDown size={14} className="text-gray-400"/> : <ChevronRight size={14} className="text-gray-400"/>}
            </div>
            
            {isExpanded && (
                <div className="p-4 bg-slate-50 border-t border-gray-100 text-xs font-mono space-y-4">
                    {body && (
                        <div>
                            <p className="text-gray-500 font-bold mb-1 uppercase">Request Body</p>
                            <div className="bg-slate-900 text-slate-200 p-3 rounded-md overflow-x-auto">
                                <pre>{body}</pre>
                            </div>
                        </div>
                    )}
                    {response && (
                         <div>
                            <p className="text-gray-500 font-bold mb-1 uppercase">Sample Response</p>
                            <div className="bg-slate-900 text-slate-200 p-3 rounded-md overflow-x-auto">
                                <pre>{response}</pre>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// UI Helpers for Check/Cross
const Check = () => <div className="flex justify-center"><span className="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold">✓</span></div>;
const Cross = () => <div className="flex justify-center"><span className="w-5 h-5 bg-red-50 text-red-300 rounded-full flex items-center justify-center text-xs font-bold">✕</span></div>;

const StackCard: React.FC<{ title: string, items: string[], color: string }> = ({ title, items, color }) => (
    <div className={`p-5 rounded-lg border ${color}`}>
        <h3 className="font-bold text-gray-800 mb-3">{title}</h3>
        <ul className="space-y-1">
            {items.map(i => (
                <li key={i} className="text-sm text-gray-600 flex items-center">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2"></span>
                    {i}
                </li>
            ))}
        </ul>
    </div>
);

const StepCard: React.FC<{ num: string, title: string, desc: string }> = ({ num, title, desc }) => (
    <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-4 relative">
        <div className="absolute -top-3 -left-3 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold shadow-sm">{num}</div>
        <h3 className="font-bold text-gray-900 mt-2">{title}</h3>
        <p className="text-xs text-gray-500 mt-1">{desc}</p>
    </div>
);

const Arrow = () => (
    <div className="hidden md:block text-gray-300">
        <ArrowRight />
    </div>
);
