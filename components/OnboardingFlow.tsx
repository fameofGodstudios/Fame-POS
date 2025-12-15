
import React, { useState } from 'react';
import { Tenant, User, UserRole, TenantType, SubscriptionStatus } from '../types';
import { CheckCircle, Store, CreditCard, Smartphone, ShieldCheck, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';

interface OnboardingProps {
  onComplete: (user: User, tenant: Tenant) => void;
  onBack: () => void;
}

const PLANS = [
  {
    id: 'basic',
    name: 'Starter',
    price: 0,
    period: 'Forever',
    features: ['1 User', '100 Products', 'Community Support'],
    isTrial: true
  },
  {
    id: 'pro',
    name: 'Professional',
    price: 100000,
    period: 'per month',
    features: ['5 Users', 'Unlimited Products', 'Advanced Analytics', 'Email Support'],
    isTrial: false
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 350000,
    period: 'per month',
    features: ['Unlimited Users', 'Multi-branch', 'Dedicated Manager', 'API Access'],
    isTrial: false
  }
];

export const OnboardingFlow: React.FC<OnboardingProps> = ({ onComplete, onBack }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [provisioningStep, setProvisioningStep] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    businessName: '',
    businessType: 'Retail',
    currency: 'UGX', // Default currency
    ownerName: '',
    email: '',
    phone: '',
    password: ''
  });

  const [selectedPlan, setSelectedPlan] = useState(PLANS[1]); // Default to Pro
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mobile_money'>('card');

  const handleNext = () => {
    if (step === 2 && selectedPlan.isTrial) {
      // Skip payment for free tier
      handleProvisioning();
    } else if (step === 3) {
      handleProvisioning();
    } else {
      setStep(step + 1);
    }
  };

  const handleProvisioning = () => {
    setStep(4);
    setLoading(true);

    // Simulate Backend Provisioning Sequence
    const sequence = [
      { msg: 'Creating secure workspace...', delay: 800 },
      { msg: 'Setting up database schema...', delay: 1500 },
      { msg: 'Configuring role-based permissions...', delay: 2200 },
      { msg: 'Finalizing subscription setup...', delay: 3000 }
    ];

    let cumulativeDelay = 0;
    sequence.forEach(({ msg, delay }) => {
      cumulativeDelay = delay;
      setTimeout(() => setProvisioningStep(msg), delay);
    });

    setTimeout(() => {
      // Create Data with Secure IDs
      const tenantId = `tenant_${crypto.randomUUID()}`;
      const userId = `user_${crypto.randomUUID()}`;

      const newTenant: Tenant = {
        id: tenantId,
        name: formData.businessName.trim(),
        type: formData.businessType as TenantType,
        subscriptionPlan: selectedPlan.name === 'Enterprise' ? 'Enterprise' : selectedPlan.name === 'Professional' ? 'Pro' : 'Basic',
        currency: formData.currency, // Use selected currency
        subscription: {
          planId: selectedPlan.id as any,
          status: selectedPlan.isTrial ? 'trial' : 'active',
          startDate: new Date().toISOString(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // +30 days
          paymentMethod: selectedPlan.isTrial ? undefined : paymentMethod,
          trialEndsAt: selectedPlan.isTrial ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() : undefined
        }
      };

      const newUser: User = {
        id: userId,
        tenantId: newTenant.id,
        name: formData.ownerName.trim(),
        email: formData.email.trim(),
        role: UserRole.TENANT_ADMIN
      };

      onComplete(newUser, newTenant);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-4xl w-full rounded-2xl shadow-2xl overflow-hidden flex flex-col min-h-[600px]">
        {/* Header / Progress */}
        <div className="bg-white border-b border-gray-100 p-6 flex justify-between items-center">
          <div className="flex items-center space-x-2">
             <div className="bg-indigo-600 p-1.5 rounded-lg">
                <Store className="w-5 h-5 text-white" />
             </div>
             <span className="font-bold text-lg text-slate-800">Fame POS Setup</span>
          </div>
          
          <div className="flex items-center space-x-2">
             {[1, 2, 3, 4].map(s => (
                <div key={s} className={`h-2 w-12 rounded-full transition-all ${step >= s ? 'bg-indigo-600' : 'bg-gray-200'}`} />
             ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-8 overflow-y-auto">
            {step === 1 && (
                <div className="max-w-lg mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-900">Tell us about your business</h2>
                        <p className="text-gray-500">We'll configure your workspace based on your needs.</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                            <input 
                                type="text" 
                                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                placeholder="e.g. Joe's Hardware"
                                value={formData.businessName}
                                onChange={e => setFormData({...formData, businessName: e.target.value})}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Business Type</label>
                                <select 
                                    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                    value={formData.businessType}
                                    onChange={e => setFormData({...formData, businessType: e.target.value})}
                                >
                                    <option value="Hardware Store">Hardware Store</option>
                                    <option value="Fashion Retail">Fashion Retail</option>
                                    <option value="Supermarket">Supermarket</option>
                                    <option value="Electronics">Electronics</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                                <select 
                                    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                    value={formData.currency}
                                    onChange={e => setFormData({...formData, currency: e.target.value})}
                                >
                                    <option value="UGX">Ugandan Shilling (UGX)</option>
                                    <option value="KES">Kenyan Shilling (KES)</option>
                                    <option value="TZS">Tanzanian Shilling (TZS)</option>
                                    <option value="USD">US Dollar (USD)</option>
                                    <option value="EUR">Euro (EUR)</option>
                                    <option value="GBP">British Pound (GBP)</option>
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Owner Name</label>
                                <input 
                                    type="text" 
                                    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                    placeholder="John Doe"
                                    value={formData.ownerName}
                                    onChange={e => setFormData({...formData, ownerName: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                <input 
                                    type="tel" 
                                    className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                    placeholder="+256 700 000 000"
                                    value={formData.phone}
                                    onChange={e => setFormData({...formData, phone: e.target.value})}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Work Email</label>
                            <input 
                                type="email" 
                                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                placeholder="name@company.com"
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <input 
                                type="password" 
                                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={e => setFormData({...formData, password: e.target.value})}
                            />
                        </div>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-right-8 duration-500">
                     <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-900">Select a Plan</h2>
                        <p className="text-gray-500">Scale as you grow. Change plans anytime.</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {PLANS.map(plan => (
                            <div 
                                key={plan.id}
                                onClick={() => setSelectedPlan(plan)}
                                className={`border-2 rounded-xl p-6 cursor-pointer transition-all relative ${
                                    selectedPlan.id === plan.id 
                                    ? 'border-indigo-600 bg-indigo-50 shadow-lg scale-105' 
                                    : 'border-gray-200 hover:border-indigo-200 hover:shadow-md'
                                }`}
                            >
                                {selectedPlan.id === plan.id && (
                                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                                        Selected
                                    </div>
                                )}
                                <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                                <div className="mt-2 mb-4">
                                    <span className="text-3xl font-bold">USh {plan.price.toLocaleString()}</span>
                                    <span className="text-sm text-gray-500">/{plan.period}</span>
                                </div>
                                <ul className="space-y-3 mb-6">
                                    {plan.features.map(f => (
                                        <li key={f} className="flex items-center text-sm text-gray-700">
                                            <CheckCircle size={16} className="text-green-500 mr-2 flex-shrink-0" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {step === 3 && (
                 <div className="max-w-lg mx-auto animate-in fade-in slide-in-from-right-8 duration-500">
                     <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-900">Payment Details</h2>
                        <p className="text-gray-500">Secure checkout for {selectedPlan.name} Plan (USh {selectedPlan.price.toLocaleString()}/mo)</p>
                    </div>

                    <div className="bg-gray-50 p-1 rounded-lg flex mb-6">
                        <button 
                            onClick={() => setPaymentMethod('card')}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center space-x-2 ${
                                paymentMethod === 'card' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <CreditCard size={16} />
                            <span>Credit / Debit Card</span>
                        </button>
                        <button 
                            onClick={() => setPaymentMethod('mobile_money')}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center space-x-2 ${
                                paymentMethod === 'mobile_money' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <Smartphone size={16} />
                            <span>Mobile Money</span>
                        </button>
                    </div>

                    {paymentMethod === 'card' ? (
                        <div className="space-y-4 bg-white p-6 border border-gray-200 rounded-xl">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Card Number</label>
                                <div className="relative">
                                    <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                    <input type="text" placeholder="0000 0000 0000 0000" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:outline-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Expiry</label>
                                    <input type="text" placeholder="MM/YY" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">CVC</label>
                                    <input type="text" placeholder="123" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:outline-none" />
                                </div>
                            </div>
                        </div>
                    ) : (
                         <div className="space-y-4 bg-white p-6 border border-gray-200 rounded-xl">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Provider</label>
                                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:outline-none">
                                    <option>M-Pesa</option>
                                    <option>MTN Mobile Money</option>
                                    <option>Airtel Money</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone Number</label>
                                <div className="relative">
                                    <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                    <input type="text" placeholder="+256 ..." className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:outline-none" />
                                </div>
                            </div>
                             <p className="text-xs text-gray-500 mt-2">You will receive a prompt on your phone to complete the transaction.</p>
                        </div>
                    )}
                    
                    <div className="mt-6 flex items-start space-x-2 text-xs text-gray-500">
                        <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <p>Payments are processed securely. You will not be charged until the trial period ends if applicable.</p>
                    </div>
                 </div>
            )}

            {step === 4 && (
                <div className="h-full flex flex-col items-center justify-center text-center animate-in zoom-in duration-500">
                    <div className="relative mb-8">
                        <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-75"></div>
                        <div className="relative bg-white p-4 rounded-full shadow-lg border border-indigo-100">
                            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Setting up your shop...</h3>
                    <p className="text-indigo-600 font-medium h-6">{provisioningStep}</p>
                    <p className="text-gray-400 text-sm mt-8 max-w-sm">
                        We are provisioning a dedicated database for <span className="text-gray-700 font-semibold">{formData.businessName}</span>. This usually takes about 10 seconds.
                    </p>
                </div>
            )}
        </div>

        {/* Footer Actions */}
        {step < 4 && (
            <div className="bg-gray-50 p-6 border-t border-gray-200 flex justify-between">
                <button 
                    onClick={step === 1 ? onBack : () => setStep(step - 1)}
                    className="flex items-center text-gray-500 hover:text-gray-900 font-medium transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    {step === 1 ? 'Cancel' : 'Back'}
                </button>
                <button 
                    onClick={handleNext}
                    disabled={step === 1 && !formData.businessName}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-indigo-200 transition-all flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {step === 3 || (step === 2 && selectedPlan.isTrial) ? 'Complete Setup' : 'Next Step'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                </button>
            </div>
        )}
      </div>
    </div>
  );
};
