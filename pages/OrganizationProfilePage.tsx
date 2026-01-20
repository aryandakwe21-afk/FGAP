import React, { useState, useCallback, useEffect } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import { INDIAN_STATES_AND_CITIES } from '../types';
import { useNotification } from '../components/NotificationSystem';

interface OrganizationProfilePageProps {
  initialProfileData?: any;
  onSaveProfile: (profile: any) => void;
  onBack: () => void;
  isInitialSetup?: boolean;
}

const legalForms = [
  'Sole Proprietorship',
  'Partnership Firm',
  'LLP (Limited Liability Partnership)',
  'Private Limited Company (Pvt Ltd)',
  'One Person Company (OPC)',
  'Public Limited Company (Ltd)',
  'Section 8 Company (Non-profit)',
  'Trust / Society',
  'HUF (Hindu Undivided Family)',
  'Cooperative Society',
  'Producer Company',
  'Other'
];

const industries = [
  'Agriculture & Farming',
  'Automotive & Mobility',
  'Banking & Fintech (BFSI)',
  'Chemicals & Fertilizers',
  'Construction & Infrastructure',
  'Consumer Goods (FMCG)',
  'DeepTech & AI',
  'Education & EdTech',
  'Energy, Power & Renewables',
  'Food & Beverages',
  'Gems & Jewellery',
  'Healthcare & Pharmaceuticals',
  'IT, Software & SaaS',
  'Logistics & Transportation',
  'Manufacturing',
  'Media & Entertainment',
  'Metals & Mining',
  'Professional Services (Consulting/Legal)',
  'Real Estate',
  'Retail & E-commerce',
  'Social Impact & NGO',
  'Sustainability & CleanTech',
  'Telecommunications',
  'Textiles & Fashion',
  'Tourism & Hospitality',
  'Other'
];

const OrganizationProfilePage: React.FC<OrganizationProfilePageProps> = ({ initialProfileData, onSaveProfile, onBack, isInitialSetup = false }) => {
  const [orgName, setOrgName] = useState<string>('');
  const [industry, setIndustry] = useState<string>('');
  const [legalForm, setLegalForm] = useState<string>('');
  const [businessType, setBusinessType] = useState<string>('');
  const [modeOfOperation, setModeOfOperation] = useState<string>('');
  const [contactNumber, setContactNumber] = useState<string>('');
  
  const [stateName, setStateName] = useState<string>('');
  const [districtName, setDistrictName] = useState<string>('');
  const [cityTown, setCityTown] = useState<string>(''); 

  const [districtsForSelectedState, setDistrictsForSelectedState] = useState<string[]>([]);
  const [citiesForSelectedDistrict, setCitiesForSelectedDistrict] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showNotification } = useNotification();

  useEffect(() => {
    if (initialProfileData) {
      setOrgName(initialProfileData.name || '');
      setIndustry(initialProfileData.industry || '');
      setLegalForm(initialProfileData.legalForm || '');
      setBusinessType(initialProfileData.businessType || '');
      setModeOfOperation(initialProfileData.modeOfOperation || '');
      setContactNumber(initialProfileData.contactNumber || '');
      
      const s = initialProfileData.state || '';
      const d = initialProfileData.district || '';
      setStateName(s);
      setDistrictName(d);
      setCityTown(initialProfileData.cityTown || '');

      if (s && INDIAN_STATES_AND_CITIES[s]) {
        setDistrictsForSelectedState(Object.keys(INDIAN_STATES_AND_CITIES[s]).sort());
        if (d && INDIAN_STATES_AND_CITIES[s][d]) {
          setCitiesForSelectedDistrict(INDIAN_STATES_AND_CITIES[s][d].sort());
        }
      }
    }
  }, [initialProfileData]);

  const handleStateChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const newState = e.target.value;
    setStateName(newState);
    setDistrictName('');
    setCityTown('');

    if (newState && INDIAN_STATES_AND_CITIES[newState]) {
      setDistrictsForSelectedState(Object.keys(INDIAN_STATES_AND_CITIES[newState]).sort());
    } else {
      setDistrictsForSelectedState([]);
    }
    setCitiesForSelectedDistrict([]);
  }, []);

  const handleDistrictChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDistrict = e.target.value;
    setDistrictName(newDistrict);
    setCityTown('');

    if (stateName && newDistrict && INDIAN_STATES_AND_CITIES[stateName] && INDIAN_STATES_AND_CITIES[stateName][newDistrict]) {
      setCitiesForSelectedDistrict(INDIAN_STATES_AND_CITIES[stateName][newDistrict].sort());
    } else {
      setCitiesForSelectedDistrict([]);
    }
  }, [stateName]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const isMissingData = !orgName.trim() || !industry.trim() || !legalForm.trim() || !businessType.trim() || !modeOfOperation.trim() || !stateName.trim() || !districtName.trim() || !cityTown.trim() || !contactNumber.trim();

    if (isMissingData) {
      setError('Please fill in all details to complete your profile.');
      showNotification('Required details missing.', 'warning');
      return;
    }

    setIsLoading(true);

    const profileData: any = {
      name: orgName,
      industry,
      legalForm,
      businessType,
      modeOfOperation,
      contactNumber,
      state: stateName,
      district: districtName,
      cityTown, 
    };

    try {
      // Simulate API sync
      await new Promise(resolve => setTimeout(resolve, 1000));
      onSaveProfile(profileData);
      showNotification(isInitialSetup ? 'Your venture is initialized! 🚀' : 'Profile updated successfully.', 'success');
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [orgName, industry, legalForm, businessType, modeOfOperation, contactNumber, stateName, districtName, cityTown, onSaveProfile, isInitialSetup, showNotification]);

  const labelStyle = "text-[0.65rem] font-black uppercase tracking-[0.15em] text-gray-400 mb-2 block ml-1";
  const inputStyle = "w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all text-sm font-bold text-text-primary dark:bg-dark-card-bg dark:border-dark-gray-700 dark:text-dark-text-primary dark:focus:border-primary";

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-dark-body-bg-start py-12 px-6 flex flex-col items-center overflow-x-hidden transition-colors duration-500">
      <div className="w-full max-w-xl animate-fadeIn">
        
        {/* Header with Navigation */}
        <div className="flex items-center justify-between mb-12">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-text-primary dark:text-dark-text-primary tracking-tight">
              {isInitialSetup ? "Onboarding" : "Profile Settings"}
            </h1>
            <p className="text-text-secondary dark:text-dark-text-secondary font-medium opacity-60">
              {isInitialSetup ? "Step 3: Define your venture baseline" : "Update your venture configuration"}
            </p>
          </div>
          
          <button 
            onClick={onBack}
            className="p-3.5 rounded-full bg-white border border-gray-100 text-gray-400 hover:text-primary transition-all dark:bg-dark-card-bg dark:border-dark-gray-800 shadow-sm active:scale-90"
            title={isInitialSetup ? "Back to Stage Selection" : "Go Back"}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Main Card */}
          <div className="bg-white dark:bg-dark-card-bg rounded-[3rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.03)] border border-gray-100 dark:border-dark-gray-800 space-y-12 transition-all">
            
            {/* Identity Section */}
            <div className="space-y-6">
              <div className="flex items-center space-x-3 opacity-40">
                <div className="w-1.5 h-4 bg-primary rounded-full"></div>
                <h2 className="text-[0.6rem] font-black uppercase tracking-widest">General Identity</h2>
              </div>
              
              <div className="space-y-5">
                <div>
                  <label className={labelStyle}>Organization Name</label>
                  <input
                    type="text"
                    className={inputStyle}
                    placeholder="Zenith Labs"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    disabled={isLoading}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelStyle}>Industry</label>
                    <select
                      className={inputStyle}
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      disabled={isLoading}
                    >
                      <option value="">Choose Industry</option>
                      {industries.sort().map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelStyle}>Legal Form</label>
                    <select
                      className={inputStyle}
                      value={legalForm}
                      onChange={(e) => setLegalForm(e.target.value)}
                      disabled={isLoading}
                    >
                      <option value="">Entity Type</option>
                      {legalForms.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelStyle}>Contact Number</label>
                  <input
                    type="tel"
                    className={inputStyle}
                    placeholder="+91 XXXXX XXXXX"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Strategy Section */}
            <div className="space-y-6">
              <div className="flex items-center space-x-3 opacity-40">
                <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                <h2 className="text-[0.6rem] font-black uppercase tracking-widest">Model & Context</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelStyle}>Business Type</label>
                  <select
                    className={inputStyle}
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    disabled={isLoading}
                  >
                    <option value="">Type</option>
                    {['Product-based', 'Service-based', 'Hybrid'].map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>Operations</label>
                  <select
                    className={inputStyle}
                    value={modeOfOperation}
                    onChange={(e) => setModeOfOperation(e.target.value)}
                    disabled={isLoading}
                  >
                    <option value="">Mode</option>
                    {['Online', 'Offline', 'Hybrid'].map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Location Section */}
            <div className="space-y-6">
              <div className="flex items-center space-x-3 opacity-40">
                <div className="w-1.5 h-4 bg-amber-500 rounded-full"></div>
                <h2 className="text-[0.6rem] font-black uppercase tracking-widest">Base Location</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelStyle}>State/UT</label>
                  <select
                    className={`${inputStyle} !px-3 !text-[0.7rem]`}
                    value={stateName}
                    onChange={handleStateChange}
                    disabled={isLoading}
                  >
                    <option value="">Select State</option>
                    {Object.keys(INDIAN_STATES_AND_CITIES).sort().map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>District</label>
                  <select
                    className={`${inputStyle} !px-3 !text-[0.7rem]`}
                    value={districtName}
                    onChange={handleDistrictChange}
                    disabled={isLoading || !stateName}
                  >
                    <option value="">Select</option>
                    {districtsForSelectedState.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>City/Town</label>
                  <input
                    type="text"
                    className={`${inputStyle} !px-3 !text-[0.7rem]`}
                    placeholder="Name"
                    value={cityTown}
                    onChange={(e) => setCityTown(e.target.value)}
                    disabled={isLoading}
                    list="city-suggestions"
                  />
                  <datalist id="city-suggestions">
                    {citiesForSelectedDistrict.map(c => <option key={c} value={c} />)}
                  </datalist>
                </div>
              </div>
            </div>
          </div>

          {/* Action Area */}
          <div className="space-y-6">
            {error && (
              <div className="text-center text-xs font-black text-rose-500 uppercase tracking-[0.2em] animate-pulse">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-5 bg-primary text-white rounded-[2rem] font-black text-lg shadow-xl shadow-primary/10 hover:bg-primary-dark transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-4"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Synchronizing...</span>
                </>
              ) : (
                <span>{isInitialSetup ? "Initialize Venture" : "Update Profile"}</span>
              )}
            </button>
            <div className="flex flex-col items-center space-y-2">
               <p className="text-[0.55rem] font-black text-slate-300 uppercase tracking-[0.4em]">
                 Founders Guru India &bull; Secure Boardroom Access
               </p>
               {isInitialSetup && (
                 <button type="button" onClick={onBack} className="text-[0.6rem] font-bold text-slate-400 hover:text-primary transition-colors underline underline-offset-4 decoration-slate-200">
                   Return to Stage Selection
                 </button>
               )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrganizationProfilePage;