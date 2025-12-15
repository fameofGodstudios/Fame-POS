

import React, { useState, useEffect } from 'react';
import { 
  Store, 
  CheckCircle, 
  TrendingUp, 
  ShieldCheck, 
  Smartphone, 
  Globe, 
  Zap, 
  Users, 
  ArrowRight, 
  Menu, 
  X,
  Star,
  BarChart3,
  PieChart,
  Layers,
  CreditCard,
  ChevronRight,
  Play,
  Lock,
  LayoutDashboard
} from 'lucide-react';
import { DEFAULT_CMS_CONTENT } from '../constants';

interface MarketingProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
  currentView: 'landing' | 'register';
}

export const MarketingSite: React.FC<MarketingProps> = ({ onLoginClick, onRegisterClick, currentView }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [content, setContent] = useState(DEFAULT_CMS_CONTENT);

  // Load Content from LocalStorage
  useEffect(() => {
    const savedContent = localStorage.getItem('fame_cms_content');
    if (savedContent) {
      try {
        // Merge with default to handle new fields in old saves
        setContent({...DEFAULT_CMS_CONTENT, ...JSON.parse(savedContent)});
      } catch (e) {
        console.error("Failed to parse CMS content", e);
      }
    }
  }, []);

  // Handle scroll effects for navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Why Us', href: '#why-us' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'Testimonials', href: '#testimonials' },
  ];

  const handleWatchVideo = () => {
      if (content.hero.demoVideoLink) {
          window.open(content.hero.demoVideoLink, '_blank');
      } else {
          alert('Demo video coming soon!');
      }
  };

  // Helper to map string icon names to components
  const getIcon = (iconName: string) => {
    const icons: any = {
      Layers: <Layers className="w-6 h-6 text-white"/>,
      Zap: <Zap className="w-6 h-6 text-white"/>,
      Globe: <Globe className="w-6 h-6 text-white"/>,
      Smartphone: <Smartphone className="w-6 h-6 text-white"/>,
      ShieldCheck: <ShieldCheck className="w-6 h-6 text-white"/>,
      Users: <Users className="w-6 h-6 text-white"/>
    };
    return icons[iconName] || <Layers className="w-6 h-6 text-white"/>;
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 scroll-smooth">
      {/* Navigation */}
      <nav 
        className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled ? 'bg-white/95 backdrop-blur-md shadow-sm py-2' : 'bg-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div 
              className="flex items-center space-x-2 cursor-pointer group" 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <div className="bg-indigo-600 p-2 rounded-lg group-hover:bg-indigo-700 transition-colors">
                <Store className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900">Fame POS</span>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <a 
                  key={link.name}
                  href={link.href} 
                  className="text-slate-600 hover:text-indigo-600 font-medium transition-colors text-sm"
                >
                  {link.name}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center space-x-4">
              <button 
                onClick={onLoginClick}
                className="text-slate-900 font-medium hover:text-indigo-600 transition-colors px-4 py-2"
              >
                Log in
              </button>
              <button 
                onClick={onRegisterClick}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-full font-bold text-sm transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transform hover:-translate-y-0.5"
              >
                Get Started
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                className="text-slate-600 hover:text-slate-900 p-2"
              >
                {isMobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 absolute w-full left-0 shadow-xl animate-in slide-in-from-top-5">
            <div className="px-4 py-6 space-y-4">
              {navLinks.map((link) => (
                <a 
                  key={link.name}
                  href={link.href} 
                  className="block text-slate-600 font-medium text-lg hover:text-indigo-600" 
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <button 
                  onClick={() => { setIsMobileMenuOpen(false); onLoginClick(); }} 
                  className="block w-full text-left text-slate-900 font-bold py-2"
                >
                  Log in
                </button>
                <button 
                  onClick={() => { setIsMobileMenuOpen(false); onRegisterClick(); }} 
                  className="block w-full bg-indigo-600 text-white py-3 rounded-xl font-bold text-center shadow-md"
                >
                  Get Started Free
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden relative bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center space-x-2 bg-white border border-indigo-100 rounded-full px-4 py-1.5 mb-8 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
              <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse"></span>
              <span className="text-sm font-semibold text-indigo-700">{content.hero.badge}</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-tight animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-100">
               {content.hero.headline}
            </h1>
            <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
              {content.hero.subheadline}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
              <button 
                onClick={onRegisterClick}
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-full font-bold text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:shadow-2xl transition-all transform hover:-translate-y-1 flex items-center justify-center"
              >
                {content.hero.ctaPrimary} <ArrowRight className="ml-2 w-5 h-5" />
              </button>
              <button 
                onClick={handleWatchVideo}
                className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-bold text-lg hover:bg-slate-50 transition-colors flex items-center justify-center group"
              >
                <Play className="w-4 h-4 mr-2 fill-slate-700 group-hover:scale-110 transition-transform"/> {content.hero.ctaSecondary}
              </button>
            </div>
            <div className="mt-8 text-sm text-slate-400 flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500">
              <span className="flex items-center"><CheckCircle className="w-4 h-4 mr-2 text-green-500"/> No credit card required</span>
              <span className="flex items-center"><CheckCircle className="w-4 h-4 mr-2 text-green-500"/> 14-day free trial</span>
              <span className="flex items-center"><CheckCircle className="w-4 h-4 mr-2 text-green-500"/> Cancel anytime</span>
            </div>
          </div>
        </div>
        
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-full z-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-200/40 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-200/40 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-32 left-[20%] w-[40%] h-[40%] bg-pink-200/40 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="pb-24 relative z-10 -mt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-2xl bg-slate-900/5 p-2 backdrop-blur-sm">
            <div className="rounded-xl bg-slate-900 shadow-2xl overflow-hidden border border-slate-800 relative">
               {/* Browser Chrome */}
               <div className="bg-slate-800 px-4 py-3 flex items-center space-x-2 border-b border-slate-700">
                  <div className="flex space-x-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="ml-4 bg-slate-900 rounded-md px-3 py-1 text-xs text-slate-400 font-mono flex-1 text-center max-w-xs mx-auto">
                    app.famepos.com/dashboard
                  </div>
               </div>
               
               {/* Mock Dashboard UI */}
               <div className="flex h-[400px] md:h-[600px] bg-gray-50 text-slate-800 font-sans">
                  {/* Sidebar */}
                  <div className="hidden md:flex w-64 bg-slate-900 flex-col border-r border-slate-800 p-4 space-y-4">
                     <div className="flex items-center space-x-2 text-white mb-6">
                        <div className="bg-indigo-600 p-1.5 rounded"><Store size={18}/></div>
                        <span className="font-bold">Fame POS</span>
                     </div>
                     {[LayoutDashboard, Layers, Users, TrendingUp, ShieldCheck].map((Icon, i) => (
                        <div key={i} className={`flex items-center space-x-3 px-3 py-2 rounded-md ${i===0 ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
                           <Icon size={18}/>
                           <div className="h-2 w-20 bg-current opacity-40 rounded"></div>
                        </div>
                     ))}
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 p-6 md:p-8 overflow-hidden flex flex-col">
                     <div className="flex justify-between items-center mb-8">
                        <div>
                           <div className="h-6 w-48 bg-slate-200 rounded mb-2"></div>
                           <div className="h-4 w-32 bg-slate-100 rounded"></div>
                        </div>
                        <div className="h-10 w-10 rounded-full bg-indigo-100"></div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {[1,2,3].map(i => (
                           <div key={i} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                              <div className="flex justify-between mb-4">
                                 <div className="h-4 w-24 bg-gray-100 rounded"></div>
                                 <div className="h-8 w-8 bg-indigo-50 rounded-lg"></div>
                              </div>
                              <div className="h-8 w-32 bg-gray-200 rounded mb-2"></div>
                              <div className="h-4 w-16 bg-green-100 rounded"></div>
                           </div>
                        ))}
                     </div>

                     <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <div className="flex justify-between mb-6">
                           <div className="h-5 w-32 bg-gray-200 rounded"></div>
                           <div className="flex space-x-2">
                              <div className="h-8 w-20 bg-gray-50 rounded"></div>
                           </div>
                        </div>
                        <div className="flex items-end space-x-4 h-48 md:h-64">
                           {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 50, 65].map((h, i) => (
                              <div key={i} className="flex-1 bg-indigo-50 rounded-t-lg relative group">
                                 <div 
                                    className="absolute bottom-0 left-0 w-full bg-indigo-500 rounded-t-lg transition-all duration-1000" 
                                    style={{height: `${h}%`}}
                                 ></div>
                              </div>
                           ))}
                        </div>
                     </div>
                  </div>
               </div>

               {/* Floating Overlay Badge */}
               <div className="absolute bottom-8 right-8 bg-white/90 backdrop-blur-md px-6 py-4 rounded-xl shadow-2xl border border-white/20 animate-bounce-slow hidden md:block">
                  <div className="flex items-center space-x-4">
                     <div className="bg-green-100 p-2 rounded-full">
                        <TrendingUp className="text-green-600" size={24} />
                     </div>
                     <div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Revenue Today</p>
                        <p className="text-2xl font-bold text-slate-900">USh 2.4M</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-white scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-indigo-600 font-semibold tracking-wide uppercase text-sm">Features</h2>
            <p className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Everything you need to run your store</p>
            <p className="mt-4 text-xl text-slate-500">From checkout to inventory management, Fame POS gives you the tools to grow your business.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {content.features.map((feature, idx) => (
              <FeatureCard 
                key={idx}
                icon={getIcon(feature.icon)}
                title={feature.title} 
                desc={feature.desc}
                color={idx % 2 === 0 ? "bg-blue-500" : "bg-indigo-500"}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" className="py-24 bg-slate-50 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            <div className="mb-12 lg:mb-0">
              <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl mb-6">
                Why thousands of shops choose Fame POS
              </h2>
              <p className="text-lg text-slate-500 mb-8">
                We understand the unique challenges of retail in Africa. Whether you run a hardware store with 10,000 SKUs or a boutique fashion outlet, our system adapts to your workflow.
              </p>
              
              <div className="space-y-6">
                <BenefitRow 
                  title="Setup in minutes, not days" 
                  desc="Import your inventory via Excel/CSV and start selling immediately. No technical skills required."
                />
                <BenefitRow 
                  title="Zero maintenance" 
                  desc="We handle updates, backups, and security. You focus on selling and growing your business."
                />
                <BenefitRow 
                  title="Local Support" 
                  desc="Our support team understands your context and is available via WhatsApp and Phone."
                />
              </div>
            </div>
            <div className="relative">
               <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600 to-purple-600 transform rotate-3 rounded-2xl shadow-lg -z-10"></div>
               <img 
                  src={content.whyUs?.imageUrl || "https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"} 
                  alt="Shop owner using POS" 
                  className="rounded-2xl shadow-2xl border-4 border-white w-full object-cover h-96"
               />
               
               {/* Floating stat card */}
               <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl border border-gray-100 max-w-xs hidden sm:block">
                  <div className="flex items-center space-x-3">
                     <div className="bg-yellow-100 p-2 rounded-full">
                        <Star className="text-yellow-600 fill-yellow-600" size={20}/>
                     </div>
                     <div>
                        <p className="font-bold text-slate-900">4.9/5 Rating</p>
                        <p className="text-xs text-slate-500">From 500+ Hardware Stores</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-white scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-indigo-600 font-semibold tracking-wide uppercase text-sm">Pricing</h2>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Simple, transparent pricing</h2>
            <p className="mt-4 text-xl text-slate-500">Choose the plan that fits your business size. All plans include a 14-day free trial.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {content.pricing.map((plan, idx) => (
              <PricingCard 
                key={idx}
                title={plan.title} 
                price={plan.price} 
                period={plan.period}
                features={plan.features}
                recommended={plan.recommended}
                onSelect={onRegisterClick}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-slate-50 border-t border-slate-100 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-12 text-slate-900">Trusted by Retailers Everywhere</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {content.testimonials.map((testi, idx) => (
                   <TestimonialCard 
                      key={idx}
                      quote={testi.quote}
                      author={testi.author}
                      role={testi.role}
                      initial={testi.author.charAt(0)}
                      color={idx === 0 ? "bg-blue-100 text-blue-700" : idx === 1 ? "bg-pink-100 text-pink-700" : "bg-green-100 text-green-700"}
                  />
                ))}
            </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-20 bg-indigo-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-4xl mx-auto text-center px-4 relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">Ready to transform your business?</h2>
          <p className="text-indigo-200 text-xl mb-10 max-w-2xl mx-auto">Join 5,000+ innovative retailers using Fame POS today. Start your 14-day free trial now.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <button 
                onClick={onRegisterClick}
                className="bg-white text-indigo-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-indigo-50 transition-colors shadow-xl w-full sm:w-auto"
            >
                Create Free Account
            </button>
            <button 
                className="bg-transparent border border-indigo-400 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-indigo-800 transition-colors w-full sm:w-auto"
            >
                Contact Sales
            </button>
          </div>
          <p className="mt-6 text-sm text-indigo-300">No credit card required for trial.</p>
        </div>
      </section>

      {/* Footer Links */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-xs">Product</h4>
            <ul className="space-y-2">
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Hardware</a></li>
              <li><a href="#" className="hover:text-white transition-colors">API</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-xs">Company</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-xs">Resources</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Guides</a></li>
              <li><a href="#" className="hover:text-white transition-colors">System Status</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-xs">Legal</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-800 text-center flex flex-col md:flex-row justify-between items-center">
          <p>&copy; 2024 Fame POS Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
             {/* Social placeholders */}
             <div className="w-6 h-6 bg-slate-800 rounded-full hover:bg-slate-700 cursor-pointer"></div>
             <div className="w-6 h-6 bg-slate-800 rounded-full hover:bg-slate-700 cursor-pointer"></div>
             <div className="w-6 h-6 bg-slate-800 rounded-full hover:bg-slate-700 cursor-pointer"></div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// --- Sub-Components ---

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, desc: string, color: string }> = ({ icon, title, desc, color }) => (
  <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
    <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform duration-300`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">{title}</h3>
    <p className="text-slate-500 leading-relaxed text-sm">{desc}</p>
  </div>
);

const BenefitRow: React.FC<{ title: string, desc: string }> = ({ title, desc }) => (
  <div className="flex">
    <div className="flex-shrink-0">
      <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600">
        <CheckCircle className="h-6 w-6" />
      </div>
    </div>
    <div className="ml-4">
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-1 text-base text-slate-500">{desc}</p>
    </div>
  </div>
);

const PricingCard: React.FC<{ title: string, price: string, period: string, features: string[], recommended: boolean, onSelect: () => void }> = ({ title, price, period, features, recommended, onSelect }) => (
  <div className={`relative p-8 bg-white rounded-3xl border flex flex-col transition-all duration-300 ${
    recommended 
      ? 'border-indigo-600 shadow-2xl scale-105 z-10' 
      : 'border-slate-200 shadow-sm hover:shadow-lg'
  }`}>
    {recommended && (
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-indigo-600 text-white px-6 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide shadow-lg">
        Most Popular
      </div>
    )}
    <h3 className={`text-xl font-bold ${recommended ? 'text-indigo-600' : 'text-slate-900'}`}>{title}</h3>
    <div className="mt-4 mb-6">
      <span className="text-4xl font-extrabold text-slate-900">{price}</span>
      <span className="text-slate-500 font-medium ml-1">{period}</span>
    </div>
    <ul className="space-y-4 mb-8 flex-1">
      {features.map((feat) => (
        <li key={feat} className="flex items-start">
          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
            <CheckCircle className="w-3.5 h-3.5 text-green-600" />
          </div>
          <span className="text-slate-600 text-sm ml-3">{feat}</span>
        </li>
      ))}
    </ul>
    <button 
      onClick={onSelect}
      className={`w-full py-3.5 rounded-xl font-bold transition-all transform active:scale-95 ${
        recommended 
          ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200' 
          : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
      }`}
    >
      Start 14-Day Trial
    </button>
  </div>
);

const TestimonialCard: React.FC<{ quote: string, author: string, role: string, initial: string, color: string }> = ({ quote, author, role, initial, color }) => (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
        <div className="flex text-yellow-400 mb-6 space-x-1">
            {[1,2,3,4,5].map(i => <Star key={i} size={18} fill="currentColor" />)}
        </div>
        <p className="text-slate-600 italic mb-8 leading-relaxed text-lg">"{quote}"</p>
        <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${color}`}>
               {initial}
            </div>
            <div className="text-left">
                <p className="font-bold text-slate-900">{author}</p>
                <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">{role}</p>
            </div>
        </div>
    </div>
);
