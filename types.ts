// types.ts

// Converted from enum to a plain object for browser compatibility when directly loading TSX.
export const Feature = {
  IDEA_GENERATOR: 'idea-generator',
  MARKET_RESEARCH: 'market-research',
  PITCH_DECK_ASSISTANT: 'pitch-deck-assistant',
  AI_BUSINESS_ADVISOR: 'ai-business-advisor',
  BUSINESS_PLAN_MAKER: 'business-plan-maker',
  VISUALS: 'visuals',
  SETTINGS: 'settings',
  ORGANIZATION_PROFILE: 'organization-profile',
  LEGAL_COMPLIANCE: 'legal-compliance',
  RESOURCE_HUB: 'resource-hub',
  CO_FOUNDER: 'co-founder',
  NEWS: 'news',
  // STAGE-SPECIFIC FEATURES
  INVESTOR_FINDER: 'investor-scout',
  EXECUTIVE_MEMO: 'executive-memo',
  INVESTOR_PITCH: 'investor-connect',
  // ADDED FEATURES
  MARKETING_GENIUS: 'marketing-strategy',
  TALENT_SCOUT: 'talent-scout',
  CASE_STUDY_HUB: 'learning-hub',
  STRATEGIC_GUARDRAIL: 'risk-radar',
  GROWTH_PULSE: 'growth-pulse',
  ADVERTISEMENT_GENERATOR: 'ad-studio',
  INVESTMENT_STRATEGIST: 'capital-architect',
};

// Business Stages
export const BusinessStage = {
  IDEA: 'idea',
  MVP: 'mvp',
  GROWTH: 'growth',
  ESTABLISHED: 'established'
};

export const ADVISOR_VOICES = [
  { alias: 'Rohan', label: 'Rohan (Modern Indian)', geminiApiVoiceName: 'Zephyr' },
  { alias: 'Priya', label: 'Priya (Clear & Calm)', geminiApiVoiceName: 'Puck' },
  { alias: 'Arjun', label: 'Arjun (Deep & Authoritative)', geminiApiVoiceName: 'Charon' },
  { alias: 'Meera', label: 'Meera (Friendly Mentor)', geminiApiVoiceName: 'Kore' },
  { alias: 'Kabir', label: 'Kabir (Energetic Partner)', geminiApiVoiceName: 'Fenrir' },
];

export const THEME_OPTIONS = [
  { name: 'light', label: 'Light' },
  { name: 'dark', label: 'Dark' },
  { name: 'system', label: 'System Preference' },
];

export type NotificationType = 'info' | 'success' | 'error' | 'warning';

export type NotificationItem = {
  id: string;
  message: string;
  type: NotificationType;
  duration?: number;
};

export const INDIAN_STATES_AND_CITIES: { [state: string]: { [district: string]: string[] } } = {
  "Andaman and Nicobar Islands": {
    "Nicobar": ["Car Nicobar", "Great Nicobar", "Nancowry"],
    "North and Middle Andaman": ["Mayabunder", "Diglipur", "Rangat"],
    "South Andaman": ["Port Blair", "Ferrargunj", "Little Andaman"]
  },
  "Andhra Pradesh": {
    "Anantapur": ["Anantapur", "Dharmavaram", "Guntakal", "Hindupur"],
    "Chittoor": ["Chittoor", "Tirupati", "Madanapalle", "Kuppam"],
    "East Godavari": ["Kakinada", "Rajahmundry", "Amalapuram"],
    "Guntur": ["Guntur", "Tenali", "Narasaraopet"],
    "Krishna": ["Machilipatnam", "Vijayawada", "Gudivada"],
    "Kurnool": ["Kurnool", "Adoni", "Nandyal"],
    "Visakhapatnam": ["Visakhapatnam", "Bheemunipatnam", "Gajuwaka"],
    "West Godavari": ["Eluru", "Bhimavaram", "Tadepalligudem"]
  },
  "Arunachal Pradesh": {
    "Changlang": ["Changlang", "Miao", "Jairampur"],
    "East Siang": ["Pasighat"],
    "Papum Pare": ["Itanagar", "Naharlagun", "Yupia"],
    "Tawang": ["Tawang", "Lumla"],
    "West Kameng": ["Bomdila", "Dirang"]
  },
  "Assam": {
    "Cachar": ["Silchar", "Lakhipur"],
    "Dibrugarh": ["Dibrugarh", "Naharkatia"],
    "Jorhat": ["Jorhat", "Mariani"],
    "Kamrup Metropolitan": ["Guwahati", "Dispur"],
    "Nagaon": ["Nagaon", "Hojai"],
    "Tinsukia": ["Tinsukia", "Digboi"]
  },
  "Bihar": {
    "Bhagalpur": ["Bhagalpur", "Naugachhia"],
    "Darbhanga": ["Darbhanga", "Benipur"],
    "Gaya": ["Gaya", "Bodh Gaya"],
    "Muzaffarpur": ["Muzaffarpur", "Motipur"],
    "Patna": ["Patna", "Danapur", "Barh", "Fatuha"],
    "Purnia": ["Purnia", "Kasba"]
  },
  "Chandigarh": {
    "Chandigarh": ["Chandigarh", "Manimajra"]
  },
  "Chhattisgarh": {
    "Bastar": ["Jagdalpur"],
    "Bilaspur": ["Bilaspur", "Kota"],
    "Durg": ["Bhilai", "Durg"],
    "Raipur": ["Raipur", "Birgaon"],
    "Rajnandgaon": ["Rajnandgaon"]
  },
  "Dadra and Nagar Haveli and Daman and Diu": {
    "Dadra and Nagar Haveli": ["Silvassa", "Khanvel"],
    "Daman": ["Daman"],
    "Diu": ["Diu"]
  },
  "Delhi": {
    "Central Delhi": ["Daryaganj", "Pahar Ganj"],
    "East Delhi": ["Preet Vihar", "Shahdara"],
    "New Delhi": ["Connaught Place", "Chanakyapuri"],
    "North Delhi": ["Civil Lines", "Rohini"],
    "South Delhi": ["Saket", "Mehrauli", "Hauz Khas"],
    "West Delhi": ["Rajouri Garden", "Punjabi Bagh", "Janakpuri"]
  },
  "Goa": {
    "North Goa": ["Panaji", "Mapusa", "Bicholim", "Calangute"],
    "South Goa": ["Margao", "Mormugao", "Vasco da Gama", "Ponda"]
  },
  "Gujarat": {
    "Ahmedabad": ["Ahmedabad", "Bavla", "Sanand", "Viramgam"],
    "Amreli": ["Amreli", "Bagasara", "Rajula"],
    "Anand": ["Anand", "Khambhat", "Petlad"],
    "Bhavnagar": ["Bhavnagar", "Palitana", "Mahuva"],
    "Gandhinagar": ["Gandhinagar", "Kalol", "Dahegam"],
    "Jamnagar": ["Jamnagar", "Dwarka"],
    "Kutch": ["Bhuj", "Gandhidham", "Anjar", "Mundra"],
    "Rajkot": ["Rajkot", "Gondal", "Jetpur"],
    "Surat": ["Surat", "Bardoli", "Vyara"],
    "Vadodara": ["Vadodara", "Padra", "Dabhoi"]
  },
  "Haryana": {
    "Ambala": ["Ambala", "Ambala Cantt"],
    "Faridabad": ["Faridabad", "Ballabgarh"],
    "Gurugram": ["Gurugram", "Manesar", "Sohna", "Pataudi"],
    "Hisar": ["Hisar", "Hansi"],
    "Karnal": ["Karnal", "Gharaunda"],
    "Panipat": ["Panipat", "Samalkha"],
    "Rohtak": ["Rohtak"]
  },
  "Himachal Pradesh": {
    "Hamirpur": ["Hamirpur"],
    "Kangra": ["Dharamshala", "Kangra", "Palampur"],
    "Kullu": ["Kullu", "Manali"],
    "Mandi": ["Mandi"],
    "Shimla": ["Shimla", "Rampur", "Rohru"]
  },
  "Jammu and Kashmir": {
    "Anantnag": ["Anantnag", "Bijbehara"],
    "Baramulla": ["Baramulla", "Sopore"],
    "Jammu": ["Jammu", "Akhnoor", "R.S. Pura"],
    "Kathua": ["Kathua"],
    "Srinagar": ["Srinagar", "Ganderbal"]
  },
  "Jharkhand": {
    "Bokaro": ["Bokaro Steel City", "Chas"],
    "Dhanbad": ["Dhanbad", "Jharia"],
    "East Singhbhum": ["Jamshedpur", "Ghatshila"],
    "Hazaribagh": ["Hazaribagh"],
    "Ranchi": ["Ranchi", "Bundu"]
  },
  "Karnataka": {
    "Bagalkot": ["Bagalkot", "Jamkhandi", "Mudhol", "Rabkavi Banhatti", "Guledgudda"],
    "Ballari": ["Ballari", "Hospet", "Kampli", "Sandur", "Siruguppa"],
    "Belagavi": ["Belagavi", "Gokak", "Chikkodi", "Athani", "Ramdurg", "Saundatti"],
    "Bengaluru Rural": ["Doddaballapura", "Hoskote", "Devanahalli", "Nelamangala"],
    "Bengaluru Urban": ["Bengaluru", "Yelahanka", "Anekal", "Kengeri", "Dasarahalli"],
    "Bidar": ["Bidar", "Basavakalyan", "Bhalki", "Homnabad"],
    "Chamarajanagar": ["Chamarajanagar", "Kollegal", "Gundlupet"],
    "Chikkaballapur": ["Chikkaballapur", "Gauribidanur", "Chintamani", "Sidlaghatta"],
    "Chikkamagaluru": ["Chikkamagaluru", "Kadur", "Tarikere", "Mudigere", "Sringeri"],
    "Chitradurga": ["Chitradurga", "Hiriyur", "Challakere", "Holalkere"],
    "Dakshina Kannada": ["Mangaluru", "Puttur", "Bantwal", "Sullia", "Belthangady"],
    "Davanagere": ["Davanagere", "Harihar", "Honnali", "Channagiri"],
    "Dharwad": ["Hubballi", "Dharwad", "Navalgund", "Kalghatgi", "Kundgol"],
    "Gadag": ["Gadag", "Lakshmeshwar", "Ron", "Mundargi"],
    "Hassan": ["Hassan", "Arsikere", "Channarayapatna", "Holenarasipura", "Sakleshpur"],
    "Haveri": ["Haveri", "Byadgi", "Ranebennur", "Shiggaon"],
    "Kalaburagi": ["Kalaburagi", "Shahabad", "Wadi", "Sedam", "Chittapur"],
    "Kodagu": ["Madikeri", "Virajpet", "Somwarpet", "Kushalnagar"],
    "Kolar": ["Kolar", "Bangarapet", "Malur", "Mulbagal"],
    "Koppal": ["Koppal", "Gangavati", "Kushtagi", "Yelburga"],
    "Mandya": ["Mandya", "Maddur", "Malavalli", "Srirangapatna", "Pandavapura"],
    "Mysuru": ["Mysuru", "Nanjangud", "Hunsur", "Tirumakudalu Narasipura", "Heggadadevankote"],
    "Raichur": ["Raichur", "Manvi", "Sindhanur", "Devadurga"],
    "Ramanagara": ["Ramanagara", "Channapatna", "Kanakapura", "Magadi"],
    "Shivamogga": ["Shivamogga", "Bhadravati", "Sagar", "Shikaripura", "Soraba"],
    "Tumakuru": ["Tumakuru", "Tiptur", "Sira", "Kunigal", "Madhugiri"],
    "Udupi": ["Udupi", "Kundapura", "Karkala", "Byndoor", "Brahmavara"],
    "Uttara Kannada": ["Karwar", "Sirsi", "Dandeli", "Kumta", "Bhatkal", "Haliyal"],
    "Vijayapura": ["Vijayapura", "Indi", "Muddebihal", "Sindgi", "Basavana Bagewadi"],
    "Yadgir": ["Yadgir", "Shorapur", "Shahapur"]
  },
  "Kerala": {
    "Alappuzha": ["Alappuzha", "Cherthala", "Kayamkulam"],
    "Ernakulam": ["Kochi", "Aluva", "Muvattupuzha", "Perumbavoor"],
    "Idukki": ["Painavu", "Thodupuzha", "Munnar"],
    "Kannur": ["Kannur", "Thalassery", "Payyanur"],
    "Kollam": ["Kollam", "Punalur"],
    "Kottayam": ["Kottayam", "Palai", "Changanassery"],
    "Kozhikode": ["Kozhikode", "Vadakara", "Quilandy"],
    "Malappuram": ["Malappuram", "Manjeri", "Tirur"],
    "Palakkad": ["Palakkad", "Ottapalam", "Chittur"],
    "Pathanamthitta": ["Pathanamthitta", "Adoor", "Thiruvalla"],
    "Thiruvananthapuram": ["Thiruvananthapuram", "Neyyattinkara", "Attingal"],
    "Thrissur": ["Thrissur", "Chalakudy", "Guruvayur", "Irinjalakuda"],
    "Wayanad": ["Kalpetta", "Mananthavady", "Sulthan Bathery"]
  },
  "Ladakh": {
    "Kargil": ["Kargil", "Dras", "Zanskar"],
    "Leh": ["Leh", "Nubra", "Khaltsi"]
  },
  "Lakshadweep": {
    "Lakshadweep": ["Kavaratti", "Agatti", "Amini", "Andrott", "Bitra", "Chetlat", "Kadmat", "Kalpeni", "Kiltan", "Minicoy"]
  },
  "Madhya Pradesh": {
    "Bhopal": ["Bhopal", "Berasia"],
    "Gwalior": ["Gwalior", "Dabra"],
    "Indore": ["Indore", "Mhow", "Sanwer"],
    "Jabalpur": ["Jabalpur", "Sihora"],
    "Ratlam": ["Ratlam", "Jaora"],
    "Sagar": ["Sagar", "Bina"],
    "Ujjain": ["Ujjain", "Nagda"]
  },
  "Maharashtra": {
    "Ahmednagar": ["Ahmednagar", "Sangamner", "Shirdi", "Kopargaon", "Shrirampur", "Rahuri", "Nevasa", "Pathardi", "Parner"],
    "Akola": ["Akola", "Akot", "Murtizapur", "Telhara", "Patur", "Balapur"],
    "Amravati": ["Amravati", "Achalpur", "Anjangaon Surji", "Warud", "Morshi", "Chandur Bazar"],
    "Beed": ["Beed", "Parli", "Majalgaon", "Georai", "Ambejogai", "Ashti"],
    "Bhandara": ["Bhandara", "Tumsar", "Pauni", "Inactive (Bhandara)"],
    "Buldhana": ["Buldhana", "Khamgaon", "Shegaon", "Malkapur", "Chikhli", "Mehkar"],
    "Chandrupuri": ["Chandrapur", "Ballarpur", "Warora", "Bhadravati", "Rajura", "Mul"],
    "Chhatrapati Sambhajinagar (Aurangabad)": ["Aurangabad", "Paithan", "Kannad", "Vaijapur", "Gangapur", "Sillod", "Phulambri"],
    "Dharashiv (Osmanabad)": ["Osmanabad", "Tuljapur", "Umarga", "Kalamb", "Paranda", "Bhum"],
    "Dhule": ["Dhule", "Shirpur", "Dondaicha", "Sakri", "Shindkheda"],
    "Gadchiroli": ["Gadchiroli", "Desaiganj", "Aheri", "Chamorshi", "Armori"],
    "Gondia": ["Gondia", "Tirora", "Arjuni Morgaon", "Deori", "Amgaon"],
    "Hingoli": ["Hingoli", "Basmat", "Kalamnuri", "Sengon", "Aundha Nagnath"],
    "Jalgaon": ["Jalgaon", "Bhusawal", "Chalisgaon", "Amalner", "Chopda", "Pachora", "Jamner", "Raver"],
    "Jalna": ["Jalna", "Ambad", "Partur", "Bhokardan", "Ghansawangi"],
    "Kolhapur": ["Kolhapur", "Ichalkaranji", "Jaysingpur", "Gadhinglaj", "Kagal", "Panhala", "Shirol"],
    "Latur": ["Latur", "Udgir", "Ahmedpur", "Nilanga", "Ausa", "Chakaur"],
    "Mumbai City": ["Colaba", "Dadar", "Worli", "Fort", "Byculla", "Mahim"],
    "Mumbai Suburban": ["Andheri", "Bandra", "Borivali", "Kurla", "Malad", "Ghatkopar", "Mulund", "Juhu", "Vile Parle"],
    "Nagpur": ["Nagpur", "Kamptee", "Umred", "Katol", "Savner", "Ramtek", "Kalmeshwar"],
    "Nanded": ["Nanded", "Deglur", "Hadgaon", "Kandhar", "Mudkhed", "Kinwat", "Loha"],
    "Nandurbar": ["Nandurbar", "Shahada", "Navapur", "Taloda", "Akkalkuwa"],
    "Nashik": ["Nashik", "Malegaon", "Manmad", "Sinnar", "Yeola", "Igatpuri", "Nandgaon", "Satana"],
    "Palghar": ["Palghar", "Virar", "Vasai", "Dahanu", "Jawhar", "Wada", "Boisar", "Nallasopara"],
    "Parbhani": ["Parbhani", "Gangakhed", "Sailu", "Jintur", "Purna"],
    "Pune": ["Pune", "Pimpri-Chinchwad", "Baramati", "Lonavala", "Junnar", "Indapur", "Saswad", "Bhor", "Chakan"],
    "Raigad": ["Alibag", "Panvel", "Karjat", "Mahad", "Roha", "Pen", "Uran", "Mangaon", "Shrivardhan"],
    "Ratnagiri": ["Ratnagiri", "Chiplun", "Khed", "Guhagar", "Lanja", "Rajapur", "Sangameshwar"],
    "Sangli": ["Sangli", "Miraj", "Vita", "Islampur", "Tasgaon", "Ashta", "Palus"],
    "Satara": ["Satara", "Karad", "Phaltan", "Wai", "Koregaon", "Mahabaleshwar", "Patan"],
    "Sindhudurg": ["Oros", "Malvan", "Sawantwadi", "Kudal", "Kankavli", "Vengurla"],
    "Solapur": ["Solapur", "Pandharpur", "Barshi", "Akkalkot", "Sangola", "Mangalwedha", "Karmala"],
    "Thane": ["Thane", "Kalyan-Dombivli", "Mira-Bhayandar", "Ulhasnagar", "Bhiwandi", "Ambarnath", "Badlapur", "Murbad", "Shahapur"],
    "Wardha": ["Wardha", "Hinganghat", "Arvi", "Pulgaon", "Deoli"],
    "Washim": ["Washim", "Risod", "Karanja", "Mangrulpir", "Manora"],
    "Yavatmal": ["Yavatmal", "Digras", "Pusad", "Wani", "Umarkhed", "Darwha", "Arni"]
  },
  "Manipur": {
    "Bishnupur": ["Bishnupur", "Moirang"],
    "Churachandpur": ["Churachandpur"],
    "Imphal East": ["Imphal", "Porompat"],
    "Imphal West": ["Imphal", "Lamphelpat"],
    "Thoubal": ["Thoubal", "Lilong"]
  },
  "Meghalaya": {
    "East Jaintia Hills": ["Khliehriat"],
    "East Khasi Hills": ["Shillong", "Cherrapunji"],
    "Ri Bhoi": ["Nongpoh"],
    "West Garo Hills": ["Tura"],
    "West Khasi Hills": ["Nongstoin"]
  },
  "Mizoram": {
    "Aizawl": ["Aizawl"],
    "Champhai": ["Champhai"],
    "Kolasib": ["Kolasib"],
    "Lunglei": ["Lunglei"],
    "Serchhip": ["Serchhip"]
  },
  "Nagaland": {
    "Dimapur": ["Dimapur", "Chumukedima"],
    "Kohima": ["Kohima", "Tseminyu"],
    "Mokokchung": ["Mokokchung"],
    "Tuensang": ["Tuensang"],
    "Wokha": ["Wokha"]
  },
  "Odisha": {
    "Balasore": ["Balasore", "Jaleswar"],
    "Bhadrak": ["Bhadrak"],
    "Cuttack": ["Cuttack", "Athagarh", "Choudwar"],
    "Ganjam": ["Berhampur", "Hinjilicut", "Chatrapur"],
    "Khurda": ["Bhubaneswar", "Khurda", "Jatni"],
    "Puri": ["Puri", "Konark"],
    "Sambalpur": ["Sambalpur", "Burla"]
  },
  "Puducherry": {
    "Karaikal": ["Karaikal"],
    "Mahe": ["Mahe"],
    "Puducherry": ["Puducherry", "Oulgaret"],
    "Yanam": ["Yanam"]
  },
  "Punjab": {
    "Amritsar": ["Amritsar", "Ajnala"],
    "Bathinda": ["Bathinda", "Mansa"],
    "Jalandhar": ["Jalandhar", "Nakodar", "Phillaur"],
    "Ludhiana": ["Ludhiana", "Khanna", "Jagraon", "Samrala"],
    "Patiala": ["Patiala", "Nabha", "Rajpura"],
    "SAS Nagar (Mohali)": ["Mohali", "Kharar", "Zirakpur", "Dera Bassi"]
  },
  "Rajasthan": {
    "Ajmer": ["Ajmer", "Beawar", "Kishangarh"],
    "Alwar": ["Alwar", "Bhiwadi", "Tijara"],
    "Bikaner": ["Bikaner"],
    "Jaipur": ["Jaipur", "Chomu", "Amer", "Sanganer"],
    "Jodhpur": ["Jodhpur", "Phalodi"],
    "Kota": ["Kota"],
    "Udaipur": ["Udaipur"]
  },
  "Sikkim": {
    "East Sikkim": ["Gangtok", "Singtam", "Rangpo"],
    "North Sikkim": ["Mangan"],
    "South Sikkim": ["Namchi"],
    "West Sikkim": ["Geyzing"]
  },
  "Tamil Nadu": {
    "Chennai": ["Chennai", "Adyar", "Ambattur", "Anna Nagar", "T. Nagar", "Velachery"],
    "Coimbatore": ["Coimbatore", "Pollachi", "Mettupalayam"],
    "Kanchipuram": ["Kanchipuram", "Sriperumbudur"],
    "Madurai": ["Madurai", "Melur", "Thirumangalam"],
    "Salem": ["Salem", "Mettur"],
    "Tiruchirappalli": ["Trichy", "Srirangam"],
    "Tirunelveli": ["Tirunelveli", "Palayamkottai"]
  },
  "Telangana": {
    "Hyderabad": ["Hyderabad", "Secunderabad", "Gachibowli", "Madhapur", "Kukatpally"],
    "Karimnagar": ["Karimnagar"],
    "Khammam": ["Khammam"],
    "Mahbubnagar": ["Mahbubnagar"],
    "Nizamabad": ["Nizamabad"],
    "Rangareddy": ["Cyberabad", "L.B. Nagar", "Rajendranagar"],
    "Warangal": ["Warangal", "Hanamkonda", "Kazipet"]
  },
  "Tripura": {
    "Dhalai": ["Ambassa"],
    "Gomati": ["Udaipur"],
    "North Tripura": ["Dharmanagar"],
    "South Tripura": ["Belonia"],
    "West Tripura": ["Agartala"]
  },
  "Uttar Pradesh": {
    "Agra": ["Agra", "Fatehabad", "Kheragarh"],
    "Aligarh": ["Aligarh"],
    "Ayodhya": ["Ayodhya", "Faizabad"],
    "Bareilly": ["Bareilly"],
    "Gautam Buddha Nagar": ["Noida", "Greater Noida", "Dadri", "Jewar"],
    "Ghaziabad": ["Ghaziabad", "Loni", "Modinagar"],
    "Gorakhpur": ["Gorakhpur"],
    "Jhansi": ["Jhansi"],
    "Kanpur Nagar": ["Kanpur", "Bilhaur"],
    "Lucknow": ["Lucknow", "Malihabad"],
    "Meerut": ["Meerut"],
    "Prayagraj": ["Prayagraj", "Phulpur"],
    "Varanasi": ["Varanasi", "Ramnagar"]
  },
  "Uttarakhand": {
    "Dehradun": ["Dehradun", "Mussoorie", "Rishikesh", "Vikas Nagar"],
    "Haridwar": ["Haridwar", "Roorkee", "Laksar"],
    "Nainital": ["Nainital", "Haldwani", "Ramnagar"],
    "Udham Singh Nagar": ["Rudrapur", "Kashipur"]
  },
  "West Bengal": {
    "Asansol": ["Asansol", "Raniganj"],
    "Darjeeling": ["Siliguri", "Darjeeling", "Kurseong"],
    "Howrah": ["Howrah", "Bally", "Uluberia"],
    "Kolkata": ["Kolkata", "Alipore", "Salt Lake", "New Town", "Behala"],
    "North 24 Parganas": ["Bidhannagar", "Rajarhat", "Barasat", "Barrackpore", "Naihati"],
    "South 24 Parganas": ["Baruipur", "Sonarpur", "Diamond Harbour"]
  }
};
