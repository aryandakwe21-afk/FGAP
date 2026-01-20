import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';

interface ResourceItemProps {
  title: string;
  description: string;
  link: string;
  tag?: string;
}

const ResourceItem: React.FC<ResourceItemProps> = ({ title, description, link, tag }) => {
  return (
    <a 
      href={link} 
      target="_blank" 
      rel="noopener noreferrer"
      className="group relative flex flex-col p-6 bg-white rounded-[2rem] border-2 border-gray-50 shadow-sm hover:shadow-2xl hover:border-amber-200 transition-all duration-300 dark:bg-dark-card-bg dark:border-dark-gray-800"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform dark:bg-amber-900/20">
          {tag === 'Official' ? '🏛️' : tag === 'Essential' ? '💎' : '🛠️'}
        </div>
        {tag && (
          <span className={`px-3 py-1 rounded-full text-[0.6rem] font-black uppercase tracking-widest ${
            tag === 'Official' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
          } dark:bg-dark-gray-800`}>
            {tag}
          </span>
        )}
      </div>
      
      <h4 className="text-xl font-black text-text-primary dark:text-dark-text-primary mb-2 group-hover:text-amber-600 transition-colors">
        {title}
      </h4>
      <p className="text-sm text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed mb-6 flex-grow">
        {description}
      </p>
      
      <div className="flex items-center text-xs font-black text-amber-600 uppercase tracking-widest">
        Visit Portal
        <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </a>
  );
};

const ResourceHub: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const resourceCategories = useMemo(() => [
    {
      name: 'Funding & Investment',
      icon: '💰',
      resources: [
        { title: 'Startup India Portal', description: 'Centralized government schemes, funding opportunities, and tax benefits registration.', link: 'https://www.startupindia.gov.in/', tag: 'Official' },
        { title: 'AngelList India', description: 'Premier platform to connect with venture capital and angel networks for fundraising.', link: 'https://angel.co/india/', tag: 'Essential' },
        { title: 'VC Circle', description: 'Premium intelligence and data analysis on private equity and startups in India.', link: 'https://www.vccircle.com/' },
      ],
    },
    {
      name: 'Legal & Compliance',
      icon: '⚖️',
      resources: [
        { title: 'Ministry of Corp. Affairs', description: 'Official portal for company registration (RoC), filings, and regulatory data.', link: 'https://www.mca.gov.in/', tag: 'Official' },
        { title: 'IP India', description: 'The statutory body for Trademarks, Patents, and Designs registration in India.', link: 'https://ipindia.gov.in/', tag: 'Official' },
        { title: 'IndiaFilings', description: 'Popular managed service for GST, IT filings, and recurring business compliance.', link: 'https://www.indiafilings.com/' },
      ],
    },
    {
      name: 'Productivity & Growth',
      icon: '🚀',
      resources: [
        { title: 'Google for Startups', description: 'Cloud credits, technical mentorship, and specialized tools for high-growth tech.', link: 'https://startup.google.com/', tag: 'Essential' },
        { title: 'HubSpot Academy', description: 'Certification programs for CRM, inbound marketing, and sales automation.', link: 'https://www.hubspot.com/startups' },
        { title: 'Notion for Founders', description: 'The ultimate all-in-one workspace for documentation and product roadmaps.', link: 'https://www.notion.so/' },
      ],
    },
    {
      name: 'Learning & Mastery',
      icon: '📚',
      resources: [
        { title: 'YC Startup School', description: 'The definitive free online course for building a multi-billion dollar startup.', link: 'https://www.startupschool.org/', tag: 'Essential' },
        { title: 'IIM Executive Ed', description: 'Structured management and strategy programs from India\'s top b-schools.', link: 'https://www.iimcal.ac.in/programs/executive-education-programmes' },
        { title: 'SEMrush Blog', description: 'Advanced strategies for SEO, content distribution, and growth marketing.', link: 'https://www.semrush.com/blog/' },
      ],
    },
  ], []);

  const categories = ['All', ...resourceCategories.map(c => c.name)];

  return (
    <div className="space-y-8 pb-32 animate-fadeIn">
      <Link to="/" className="inline-flex items-center text-primary font-bold hover:underline mb-2 group">
        <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Back to Dashboard
      </Link>

      {/* Header Section */}
      <div className="bg-[#F0C419] p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl animate-pulse"></div>
        <div className="relative z-10 space-y-4">
          <div className="flex items-center space-x-4">
            <span className="p-4 bg-white/20 backdrop-blur-md rounded-3xl text-4xl shadow-lg">📦</span>
            <h1 className="text-5xl font-black tracking-tighter">Resource Vault</h1>
          </div>
          <p className="text-xl font-medium opacity-95 max-w-2xl leading-relaxed">
            A hand-picked selection of portals, legal tools, and funding platforms to accelerate your journey in the <span className="underline decoration-white/40 decoration-4">Indian ecosystem</span>.
          </p>
        </div>
      </div>

      {/* Category Navigation - Docked & Opaque Fix */}
      <div className="sticky top-[64px] z-[45] -mx-6 px-6 py-4 bg-[#F8FAFC] dark:bg-dark-body-bg-start border-b border-gray-100 dark:border-dark-gray-800 transition-all duration-300 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2.5 rounded-2xl font-black text-[0.65rem] uppercase tracking-widest transition-all active:scale-95 border-2 ${
                activeCategory === cat 
                ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-200/40' 
                : 'bg-white text-gray-400 border-gray-50 hover:border-amber-200 hover:text-amber-600 dark:bg-dark-card-bg dark:border-dark-gray-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Sections */}
      <div className="space-y-24 pt-12">
        {resourceCategories
          .filter(cat => activeCategory === 'All' || activeCategory === cat.name)
          .map(category => (
            <div key={category.name} className="space-y-8 animate-slideUp">
              <div className="flex items-center space-x-4">
                <span className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-2xl shadow-sm dark:bg-amber-900/20">
                  {category.icon}
                </span>
                <h3 className="text-3xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">
                  {category.name}
                </h3>
                <div className="h-px bg-gray-100 flex-grow dark:bg-dark-gray-800"></div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {category.resources.map((resource, index) => (
                  <ResourceItem 
                    key={index} 
                    title={resource.title} 
                    description={resource.description} 
                    link={resource.link} 
                    tag={resource.tag}
                  />
                ))}
              </div>
            </div>
          ))}
      </div>

      {/* Bottom CTA */}
      <div className="mt-32 p-12 bg-white rounded-[4rem] border-4 border-dashed border-gray-100 text-center dark:bg-dark-card-bg dark:border-dark-gray-800 transition-all">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="w-20 h-20 bg-amber-50 rounded-[1.5rem] flex items-center justify-center text-4xl shadow-md mx-auto mb-4 dark:bg-amber-900/20">🔍</div>
          <h4 className="text-2xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">Looking for something specific?</h4>
          <p className="text-lg text-text-secondary dark:text-dark-text-secondary font-medium leading-relaxed opacity-80">
            The vault is deep, but your AI Co-Founder can synthesize custom resource lists based on your unique operational hurdles.
          </p>
          <div className="pt-6">
            <Link 
              to="/co-founder" 
              className="inline-flex items-center px-12 py-5 bg-primary text-white font-black rounded-3xl hover:bg-primary-dark transition-all shadow-2xl active:scale-95 text-lg"
            >
              Consult Co-Founder AI
            </Link>
          </div>
        </div>
      </div>

      <div className="pt-16 text-center opacity-40">
         <p className="text-[0.6rem] font-black uppercase tracking-[0.8em]">Knowledge Stratum v4.5 • Official Ecosystem Nodes Linked</p>
      </div>
    </div>
  );
};

export default ResourceHub;
