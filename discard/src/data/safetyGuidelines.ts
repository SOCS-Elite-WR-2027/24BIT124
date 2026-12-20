import { SafetyGuideline } from '../types';

/**
 * Offline-available Disaster Safety Guidelines (all 8 required categories).
 * Always accessible even when the device has no internet connection.
 */
export const SAFETY_GUIDELINES: SafetyGuideline[] = [
  {
    id: 'flood',
    category: 'Flood',
    icon: 'waves',
    color: '#1E88E5',
    title: {
      en: 'Flood Safety',
      ta: 'வெள்ளப் பாதுகாப்பு',
      hi: 'बाढ़ सुरक्षा',
    },
    summary: {
      en: 'Move to higher ground early and never walk or drive through moving floodwater.',
      ta: 'முன்கூட்டியே உயரமான இடத்திற்குச் செல்லுங்கள்; வெள்ள நீரில் நடக்கவோ வாகனம் ஓட்டவோ வேண்டாம்.',
      hi: 'समय रहते ऊंचे स्थान पर जाएं और बहते बाढ़ के पानी में कभी न चलें या वाहन न चलाएं।',
    },
    before: [
      'Identify the nearest high-ground evacuation route and safe shelter.',
      'Store important documents, medicines, and electronics in waterproof bags.',
      'Keep emergency lighting, power bank, drinking water, and dry food ready.',
      'Clear household drains and move electrical appliances above floor level.',
    ],
    during: [
      'Move immediately to higher floors or elevated ground if water rises.',
      'Turn off main electricity and gas supply if instructed or if water enters.',
      'Never walk through moving water deeper than 15 cm (6 inches).',
      'Do not drive through flooded roads—turn around and take an alternate route.',
    ],
    after: [
      'Wait for official clearance before returning to flooded buildings.',
      'Check for structural damage, downed power lines, and gas leaks.',
      'Boil or purify water before drinking; discard contaminated food.',
      'Wear boots and gloves during cleanup to avoid infection or injury.',
    ],
    precautions: [
      'Avoid contact with floodwater—it may contain sewage, chemicals, or live wires.',
      'Keep children, elderly, and persons with disabilities away from drains and culverts.',
      'Listen to official weather updates and DISCARD critical alerts.',
    ],
    checklist: [
      { id: 'fl-1', label: { en: 'Waterproof bag for IDs & documents', ta: 'ஆவணங்களுக்கான நீர்புகா பை', hi: 'दस्तावेजों के लिए वाटरप्रूफ बैग' } },
      { id: 'fl-2', label: { en: '3 days of clean drinking water', ta: '3 நாட்கள் குடிநீர்', hi: '3 दिन का स्वच्छ पीने का पानी' } },
      { id: 'fl-3', label: { en: 'Charged power bank & torch', ta: 'பவர் பேங்க் & டார்ச்', hi: 'चार्ज्ड पावर बैंक और टॉर्च' } },
      { id: 'fl-4', label: { en: 'First aid & essential medicines', ta: 'முதலுதவி & மருந்துகள்', hi: 'प्राथमिक चिकित्सा और दवाएं' } },
    ],
  },
  {
    id: 'earthquake',
    category: 'Earthquake',
    icon: 'waveform',
    color: '#8D6E63',
    title: {
      en: 'Earthquake Safety',
      ta: 'நிலநடுக்கப் பாதுகாப்பு',
      hi: 'भूकंप सुरक्षा',
    },
    summary: {
      en: 'Drop, Cover, and Hold On during shaking. Stay clear of glass, shelves, and facades.',
      ta: 'அதிர்வின் போது கீழே படுத்து, தலையை மூடி, உறுதியாகப் பிடித்துக் கொள்ளுங்கள்.',
      hi: 'कंपन के दौरान झुकें, ढकें और पकड़ें। कांच, अलमारी और बाहरी दीवारों से दूर रहें।',
    },
    before: [
      'Secure heavy bookshelves, TVs, water heaters, and cabinets to wall studs.',
      'Identify safe spots in each room (under sturdy tables, away from windows).',
      'Practice Drop, Cover, and Hold On drills with all family members.',
      'Keep shoes and a flashlight beside your bed.',
    ],
    during: [
      'DROP to your hands and knees, take COVER under sturdy furniture, and HOLD ON.',
      'Stay indoors until shaking stops—do not run outside while debris may fall.',
      'Do not use elevators; if outdoors, move to an open area away from buildings and poles.',
      'If in a vehicle, pull over safely away from bridges, overpasses, and trees.',
    ],
    after: [
      'Expect aftershocks and be ready to Drop, Cover, and Hold On again.',
      'Inspect for gas leaks, cracked walls, and damaged electrical wiring.',
      'Evacuate damaged buildings calmly using stairs.',
      'Keep phone lines open for emergencies; use SMS or DISCARD SOS if trapped.',
    ],
    precautions: [
      'Do not light matches or lighters if you suspect a gas leak.',
      'Stay away from coastal areas immediately after a strong quake (tsunami risk).',
      'Assist elderly and mobility-impaired neighbors safely.',
    ],
    checklist: [
      { id: 'eq-1', label: { en: 'Heavy furniture anchored to walls', ta: 'கனமான தளபாடங்கள் நிலைப்படுத்தல்', hi: 'भारी फर्नीचर दीवार से बंधा हुआ' } },
      { id: 'eq-2', label: { en: 'Whistle to signal rescuers', ta: 'உதவி அழைக்க விசில்', hi: 'बचाव के लिए सीटी' } },
      { id: 'eq-3', label: { en: 'Sturdy shoes & flashlight near bed', ta: 'காலணி & டார்ச் படுக்கை அருகில்', hi: 'बिस्तर के पास जूते और टॉर्च' } },
      { id: 'eq-4', label: { en: 'Family reunification point agreed', ta: 'குடும்ப சந்திப்பு இடம் நிர்ணயம்', hi: 'परिवार मिलन बिंदु तय' } },
    ],
  },
  {
    id: 'cyclone',
    category: 'Cyclone',
    icon: 'weather-hurricane',
    color: '#5E35B1',
    title: {
      en: 'Cyclone Safety',
      ta: 'புயல் பாதுகாப்பு',
      hi: 'चक्रवात सुरक्षा',
    },
    summary: {
      en: 'Secure your home, charge devices early, and evacuate coastal zones when ordered.',
      ta: 'வீட்டைப் பாதுகாக்கவும், சாதனங்களை முன்பே சார்ஜ் செய்யவும், அறிவுறுத்தும்போது வெளியேறவும்.',
      hi: 'घर सुरक्षित करें, डिवाइस पहले चार्ज करें और आदेश मिलने पर तटीय क्षेत्र खाली करें।',
    },
    before: [
      'Monitor official IMD / disaster authority warnings closely.',
      'Trim loose branches and secure outdoor furniture, sheets, and water tanks.',
      'Fully charge phones, emergency lights, and power banks before power outages.',
      'Stock non-perishable food, drinking water, batteries, and essential medicines.',
    ],
    during: [
      'Stay indoors in the strongest interior room away from windows and glass doors.',
      'Disconnect non-essential electrical appliances to prevent surge damage.',
      'Do not go outside during the calm "eye" of the cyclone—strong winds return abruptly.',
      'Use battery radio or offline alerts if mobile networks fail.',
    ],
    after: [
      'Stay indoors until authorities declare the cyclone threat has passed.',
      'Watch out for fallen trees, broken glass, flooded roads, and snapped power lines.',
      'Report damaged poles, blocked roads, or stranded persons via DISCARD.',
      'Avoid using contaminated tap water until declared safe.',
    ],
    precautions: [
      'Never venture into the sea or coastal areas during storm surge warnings.',
      'If evacuating, lock doors, switch off mains, and carry your Go-Bag.',
    ],
    checklist: [
      { id: 'cy-1', label: { en: 'Windows & doors reinforced', ta: 'ஜன்னல் & கதவு பாதுகாப்பு', hi: 'खिड़कियां व दरवाजे सुरक्षित' } },
      { id: 'cy-2', label: { en: 'Extra batteries & AM/FM radio', ta: 'கூடுதல் பேட்டரி & ரேடியோ', hi: 'अतिरिक्त बैटरी व रेडियो' } },
      { id: 'cy-3', label: { en: 'Dry food & 3-day water supply', ta: 'உலர் உணவு & குடிநீர்', hi: 'सूखा भोजन व 3 दिन का पानी' } },
      { id: 'cy-4', label: { en: 'Evacuation shelter identified', ta: 'பாதுகாப்பு முகாம் அடையாளம்', hi: 'नजदीकी आश्रय स्थल की पहचान' } },
    ],
  },
  {
    id: 'fire',
    category: 'Fire',
    icon: 'fire',
    color: '#F4511E',
    title: {
      en: 'Fire Safety',
      ta: 'தீ விபத்துப் பாதுகாப்பு',
      hi: 'अग्नि सुरक्षा',
    },
    summary: {
      en: 'Stay low under smoke, use stairs only, and evacuate immediately before calling 101.',
      ta: 'புகையின் கீழ் தாழ்ந்து நகருங்கள், படிக்கட்டைப் பயன்படுத்துங்கள், வெளியேறிய பின் 101 அழைக்கவும்.',
      hi: 'धुएं से नीचे झुककर निकलें, केवल सीढ़ियों का उपयोग करें और बाहर आकर 101 पर कॉल करें।',
    },
    before: [
      'Install and test smoke detectors on every floor monthly.',
      'Keep exits, staircases, and hallways completely clear of clutter.',
      'Know the location of fire extinguishers and how to use PASS (Pull, Aim, Squeeze, Sweep).',
      'Inspect LPG hoses, regulators, and overloaded power strips regularly.',
    ],
    during: [
      'Alert others loudly and activate the nearest fire alarm.',
      'Stay low to the floor to avoid inhaling toxic smoke.',
      'Feel closed doors with the back of your hand before opening; if hot, use an alternate exit.',
      'Never use elevators. Once outside, call 101 / 112 immediately.',
    ],
    after: [
      'Do not re-enter the building until fire officials confirm it is safe.',
      'Seek immediate medical care for smoke inhalation or burns.',
      'Cool minor burns with clean running water for 10–20 minutes; do not apply ice or butter.',
      'Notify electricity/gas authorities before restoring utilities.',
    ],
    precautions: [
      'If clothing catches fire: STOP, DROP to the ground, and ROLL to smother flames.',
      'Never pour water on grease or electrical fires.',
    ],
    checklist: [
      { id: 'fr-1', label: { en: 'Working smoke detector checked', ta: 'புகை கண்டறி கருவி சரிபார்ப்பு', hi: 'स्मोक डिटेक्टर जांचा हुआ' } },
      { id: 'fr-2', label: { en: 'ABC fire extinguisher accessible', ta: 'தீயணைப்பான் தயார்நிலை', hi: 'अग्निशामक यंत्र उपलब्ध' } },
      { id: 'fr-3', label: { en: 'Two exit routes known', ta: 'இரண்டு வெளியேறும் வழிகள்', hi: 'दो निकास मार्ग पता हैं' } },
      { id: 'fr-4', label: { en: 'Gas knob & main switch location known', ta: 'எரிவாயு & மின் இணைப்பு நிறுத்தி', hi: 'गैस व मेन स्विच की जानकारी' } },
    ],
  },
  {
    id: 'tsunami',
    category: 'Tsunami',
    icon: 'tsunami',
    color: '#0097A7',
    title: {
      en: 'Tsunami Safety',
      ta: 'சுனாமி பாதுகாப்பு',
      hi: 'सुनामी सुरक्षा',
    },
    summary: {
      en: 'Strong coastal earthquake or receding sea = run inland to high ground immediately.',
      ta: 'கடற்கரை நிலநடுக்கம் அல்லது கடல் உள்வாங்கினால் உடனே உயரமான இடத்திற்கு ஓடுங்கள்.',
      hi: 'तटीय भूकंप या समुद्र पीछे हटे तो तुरंत ऊंचे स्थान और अंदरूनी इलाके में जाएं।',
    },
    before: [
      'Know tsunami hazard zones and vertical/inland evacuation routes.',
      'Sign up for critical alerts and keep location services enabled near coasts.',
      'Plan evacuation on foot—roads quickly jam during coastal alerts.',
    ],
    during: [
      'If you feel a strong coastal quake or see water receding rapidly, do NOT wait for an alarm.',
      'Move inland and to high ground (30+ meters elevation or upper floors of sturdy concrete buildings).',
      'Never go to the beach to watch incoming waves.',
    ],
    after: [
      'Stay on high ground for several hours—the first wave is rarely the largest.',
      'Wait for official "All Clear" from disaster authorities before returning.',
      'Avoid floodwater, damaged bridges, and exposed electrical cables.',
    ],
    precautions: [
      'A tsunami is a series of dangerous waves arriving minutes to hours apart.',
      'Boats should head to deep water only if instructed and safe to do so.',
    ],
    checklist: [
      { id: 'ts-1', label: { en: 'High-ground route mapped on foot', ta: 'உயரமான இட நடைவழி வரைபடம்', hi: 'ऊंचे स्थान का पैदल रास्ता तय' } },
      { id: 'ts-2', label: { en: 'Critical alerts enabled on phone', ta: 'முக்கிய எச்சரிக்கை இயக்கப்பட்டது', hi: 'महत्वपूर्ण अलर्ट चालू' } },
      { id: 'ts-3', label: { en: 'Lightweight Go-Bag ready', ta: 'அவசர பை தயார்', hi: 'हल्का आपातकालीन बैग तैयार' } },
    ],
  },
  {
    id: 'landslide',
    category: 'Landslide',
    icon: 'landslide',
    color: '#6D4C41',
    title: {
      en: 'Landslide Safety',
      ta: 'நிலச்சரிவு பாதுகாப்பு',
      hi: 'भूस्खलन सुरक्षा',
    },
    summary: {
      en: 'Watch for cracks, tilting trees, and muddy streams during heavy rain; evacuate slopes early.',
      ta: 'கனமழையில் விரிசல், சாயும் மரங்கள், சேற்று நீரோடை தெரிந்தால் உடனே வெளியேறுங்கள்.',
      hi: 'भारी बारिश में दरारें, झुकते पेड़ या मटमैले झरने दिखें तो तुरंत ढलान खाली करें।',
    },
    before: [
      'Learn whether your area has a history of slope failures or debris flows.',
      'Keep hillside drainage channels clear before monsoon season.',
      'Watch for warning signs: new ground cracks, sticking doors, leaning poles, rumbling sounds.',
    ],
    during: [
      'Leave the slope immediately if heavy rain persists or warning signs appear.',
      'Move sideways away from the path of debris—never stay in valleys or stream channels.',
      'If trapped inside a building, curl into a tight ball and protect your head.',
    ],
    after: [
      'Stay away from the slide area—secondary landslides often follow.',
      'Check for injured/trapped persons from a safe distance and call rescue teams.',
      'Report blocked roads and utility damage using DISCARD Disaster Report.',
    ],
    precautions: [
      'Driving on mountain roads during intense rainfall significantly increases rockfall risk.',
      'Do not attempt to cross fast-moving mud or debris streams.',
    ],
    checklist: [
      { id: 'ls-1', label: { en: 'Escape route away from gullies planned', ta: 'பாதுகாப்பான வெளியேறும் வழி', hi: 'घाटियों से दूर निकास योजना' } },
      { id: 'ls-2', label: { en: 'Emergency contacts written on paper', ta: 'அவசர எண்கள் குறிப்பேட்டில்', hi: 'आपातकालीन नंबर कागज पर' } },
      { id: 'ls-3', label: { en: 'Raincoat, torch & boots handy', ta: 'மழைக்கோட், டார்ச் & காலணி', hi: 'रेनकोट, टॉर्च व बूट उपलब्ध' } },
    ],
  },
  {
    id: 'first_aid',
    category: 'First Aid',
    icon: 'medical-bag',
    color: '#2EAD65',
    title: {
      en: 'First Aid Basics',
      ta: 'முதலுதவி அடிப்படைகள்',
      hi: 'प्राथमिक चिकित्सा मूल बातें',
    },
    summary: {
      en: 'Control bleeding, maintain breathing, immobilize fractures, and call 108 immediately.',
      ta: 'ரத்தப்போக்கைக் கட்டுப்படுத்தி, சுவாசத்தைக் கண்காணித்து, உடனே 108 அழைக்கவும்.',
      hi: 'रक्तस्राव रोकें, श्वास जांचें, फ्रैक्चर को स्थिर रखें और तुरंत 108 पर कॉल करें।',
    },
    before: [
      'Keep a fully stocked first aid kit at home and in your vehicle.',
      'Learn hands-only CPR (100–120 chest compressions per minute).',
      'Store emergency medical info and allergies for every family member.',
    ],
    during: [
      'Check scene safety first before approaching an injured person.',
      'For severe bleeding: apply firm, direct pressure with a clean cloth.',
      'For burns: cool with clean running water for 10–20 minutes; cover loosely with sterile dressing.',
      'For suspected spine/neck injury: do not move the person unless in immediate danger.',
    ],
    after: [
      'Keep the injured warm, calm, and monitor breathing until ambulance arrives.',
      'Record time of injury and any first aid given for paramedics.',
      'Restock any used items in your first aid kit.',
    ],
    precautions: [
      'Do not give food or water to an unconscious or severely injured person.',
      'Wear disposable gloves if available to prevent infection.',
    ],
    checklist: [
      { id: 'fa-1', label: { en: 'Sterile gauze, bandages & tape', ta: 'சுத்தமான கட்டு & டேப்', hi: 'स्टेराइल गॉज, पट्टी व टेप' } },
      { id: 'fa-2', label: { en: 'Antiseptic solution & wipes', ta: 'கிருமி நாசினி', hi: 'एंटीसेप्टिक घोल व वाइप्स' } },
      { id: 'fa-3', label: { en: 'ORS packets & pain reliever', ta: 'ORS பாக்கெட் & வலி நிவாரணி', hi: 'ओआरएस पैकेट व दर्द निवारक' } },
      { id: 'fa-4', label: { en: 'Scissors, tweezers & gloves', ta: 'கத்தரிக்கோல் & கையுறை', hi: 'कैंची, चिमटी व दस्ताने' } },
    ],
  },
  {
    id: 'emergency_kit',
    category: 'Emergency Kit',
    icon: 'bag-personal',
    color: '#FF9800',
    title: {
      en: 'Emergency Kit Preparation',
      ta: 'அவசரத் தொகுப்பு தயாரிப்பு',
      hi: 'आपातकालीन किट तैयारी',
    },
    summary: {
      en: 'Keep a grab-and-go 72-hour survival bag packed for every household.',
      ta: 'ஒவ்வொரு வீட்டிலும் 72 மணிநேர அவசரத் தொகுப்பு பையை எப்போதும் தயாராக வைத்திருங்கள்.',
      hi: 'हर घर में 72 घंटे का तैयार आपातकालीन बैग हमेशा रखें।',
    },
    before: [
      'Pack items in a sturdy, easy-to-carry waterproof backpack.',
      'Include enough supplies to survive independently for at least 72 hours.',
      'Review and replace expired water, food, batteries, and medicines every 6 months.',
    ],
    during: [
      'Grab the kit immediately when an evacuation order is issued.',
      'Keep ID cards, cash, prescriptions, and essential chargers on your person.',
    ],
    after: [
      'Inventory what was used and replenish supplies right away.',
      'Note any special items needed for infants, elderly, pets, or disability needs.',
    ],
    precautions: [
      'Store the kit near an exit door known to every household member.',
      'Keep small denominations of cash in case digital payments go offline.',
    ],
    checklist: [
      { id: 'ek-1', label: { en: 'Drinking water (3L per person/day)', ta: 'குடிநீர் (நபருக்கு 3லி/நாள்)', hi: 'पीने का पानी (3L प्रति व्यक्ति/दिन)' } },
      { id: 'ek-2', label: { en: 'Non-perishable ready food', ta: 'கெடாத உலர் உணவு', hi: 'खराब न होने वाला सूखा भोजन' } },
      { id: 'ek-3', label: { en: 'Copies of IDs, insurance & cash', ta: 'அடையாள அட்டை & பணம்', hi: 'पहचान पत्र की कॉपी व नकद' } },
      { id: 'ek-4', label: { en: '7-day personal medication', ta: '7 நாட்கள் தனிப்பட்ட மருந்துகள்', hi: '7 दिन की आवश्यक दवाएं' } },
      { id: 'ek-5', label: { en: 'Torch, spare batteries & whistle', ta: 'டார்ச், பேட்டரி & விசில்', hi: 'टॉर्च, बैटरी व सीटी' } },
      { id: 'ek-6', label: { en: 'Sanitizer, masks & hygiene items', ta: 'மாஸ்க் & சுகாதாரப் பொருட்கள்', hi: 'मास्क व स्वच्छता सामग्री' } },
    ],
  },
];
