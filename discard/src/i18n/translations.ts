import { LanguageCode } from '../types';

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  tabs: {
    home: string;
    map: string;
    report: string;
    alerts: string;
    profile: string;
  };
  common: {
    demoMode: string;
    demoBanner: string;
    cancel: string;
    confirm: string;
    save: string;
    close: string;
    retry: string;
    search: string;
    all: string;
    verified: string;
    unverified: string;
    pending: string;
    rejected: string;
    loading: string;
    callNow: string;
    directions: string;
    viewAll: string;
    noData: string;
    offlineAvailable: string;
    kmAway: string;
  };
  home: {
    greeting: string;
    emergencySos: string;
    sosSubtitle: string;
    tapForHelp: string;
    quickActions: string;
    reportDisaster: string;
    findShelter: string;
    requestRescue: string;
    disasterUpdates: string;
    safetyGuidelines: string;
    activeAlerts: string;
    nearbyShelters: string;
    nearbyHospitals: string;
    emergencyContacts: string;
    recentReports: string;
    safetyNotifications: string;
    currentWeather: string;
  };
  sos: {
    title: string;
    subtitle: string;
    selectCategory: string;
    yourLocation: string;
    locationDenied: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    sendSos: string;
    confirmTitle: string;
    confirmBody: string;
    callHelpline: string;
    emergencyWarning: string;
    notDeliveredWarning: string;
    deliveredConfirmed: string;
    statusTracker: string;
    shareLocation: string;
  };
  report: {
    title: string;
    subtitle: string;
    category: string;
    severity: string;
    description: string;
    media: string;
    takePhoto: string;
    pickMedia: string;
    location: string;
    submitReport: string;
    submittedTitle: string;
    myReports: string;
  };
  shelters: {
    title: string;
    nearest: string;
    available: string;
    medical: string;
    familyFriendly: string;
    bedsOpen: string;
  };
  alerts: {
    title: string;
    safetyInstructions: string;
    source: string;
    affectedArea: string;
    criticalLocked: string;
  };
  safety: {
    title: string;
    before: string;
    during: string;
    after: string;
    precautions: string;
    checklist: string;
  };
  settings: {
    title: string;
    appearance: string;
    light: string;
    dark: string;
    system: string;
    language: string;
    accessibility: string;
    largeText: string;
    notifications: string;
    privacy: string;
    backendStatus: string;
    resetDemoData: string;
  };
  roles: {
    rescueDashboard: string;
    volunteerDashboard: string;
    adminDashboard: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    appName: 'DISCARD',
    tagline: 'Smart Disaster Management & Emergency Response',
    tabs: {
      home: 'Home',
      map: 'Map',
      report: 'Report',
      alerts: 'Alerts',
      profile: 'Profile',
    },
    common: {
      demoMode: 'DEMO MODE',
      demoBanner: 'Demo Mode: Data is stored locally on this device. Backend is not connected.',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      close: 'Close',
      retry: 'Retry',
      search: 'Search',
      all: 'All',
      verified: 'Verified',
      unverified: 'Unverified',
      pending: 'Pending',
      rejected: 'Rejected',
      loading: 'Loading...',
      callNow: 'Call Now',
      directions: 'Directions',
      viewAll: 'View All',
      noData: 'No items to display',
      offlineAvailable: 'Available Offline',
      kmAway: 'km away',
    },
    home: {
      greeting: 'Stay Safe',
      emergencySos: 'Emergency SOS',
      sosSubtitle: 'Capture GPS location and alert responders immediately',
      tapForHelp: 'TAP FOR SOS',
      quickActions: 'Quick Actions',
      reportDisaster: 'Report Disaster',
      findShelter: 'Find Shelter',
      requestRescue: 'Request Rescue',
      disasterUpdates: 'Updates',
      safetyGuidelines: 'Safety Guides',
      activeAlerts: 'Active Disaster Alerts',
      nearbyShelters: 'Nearby Safe Shelters',
      nearbyHospitals: 'Nearby Hospitals',
      emergencyContacts: 'Emergency Contacts',
      recentReports: 'Recent Disaster Reports',
      safetyNotifications: 'Safety Notifications',
      currentWeather: 'Current Weather',
    },
    sos: {
      title: 'Emergency SOS',
      subtitle: 'Select emergency type and verify your location before sending.',
      selectCategory: 'Emergency Category',
      yourLocation: 'Your GPS Location',
      locationDenied: 'Location permission denied. Enable GPS or enter your address manually.',
      descriptionLabel: 'Additional Details (Optional)',
      descriptionPlaceholder: 'Number of people, injuries, landmark, water depth...',
      sendSos: 'SEND SOS REQUEST',
      confirmTitle: 'Confirm Emergency Request',
      confirmBody: 'Are you sure you want to submit this SOS request? For immediate life-threatening danger, call emergency services directly.',
      callHelpline: 'Call Local Emergency Services',
      emergencyWarning: 'In life-threatening emergencies, always call 112 / 108 / 101 directly.',
      notDeliveredWarning: 'NOT SENT TO AUTHORITIES — Backend is not configured. Saved locally in Demo Mode only. Please call emergency services directly.',
      deliveredConfirmed: 'Backend received and stored your SOS request. This does not confirm responder dispatch; continue following local emergency instructions.',
      statusTracker: 'SOS Status Tracker',
      shareLocation: 'Share Location',
    },
    report: {
      title: 'Report a Disaster',
      subtitle: 'Help others and authorities by reporting verified hazards around you.',
      category: 'Disaster Category',
      severity: 'Severity Level',
      description: 'Description',
      media: 'Photos & Videos',
      takePhoto: 'Camera',
      pickMedia: 'Gallery',
      location: 'Location & Timestamp',
      submitReport: 'Submit Report',
      submittedTitle: 'Report Submitted',
      myReports: 'Recent Reports',
    },
    shelters: {
      title: 'Emergency Shelters',
      nearest: 'Nearest',
      available: 'Open Space',
      medical: 'Medical',
      familyFriendly: 'Family Friendly',
      bedsOpen: 'open',
    },
    alerts: {
      title: 'Disaster Alerts',
      safetyInstructions: 'Safety Instructions',
      source: 'Source',
      affectedArea: 'Affected Area',
      criticalLocked: 'Critical life-safety alerts cannot be disabled.',
    },
    safety: {
      title: 'Safety Guidelines',
      before: 'Before',
      during: 'During',
      after: 'After',
      precautions: 'Key Precautions',
      checklist: 'Emergency Checklist',
    },
    settings: {
      title: 'Settings',
      appearance: 'Appearance',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
      language: 'Language',
      accessibility: 'Accessibility',
      largeText: 'Larger Emergency Text',
      notifications: 'Notification Preferences',
      privacy: 'Privacy & Consent',
      backendStatus: 'Backend Connection Status',
      resetDemoData: 'Reset Demo Data',
    },
    roles: {
      rescueDashboard: 'Rescue Team Dashboard',
      volunteerDashboard: 'Volunteer Dashboard',
      adminDashboard: 'Administrator Dashboard',
    },
  },
  ta: {
    appName: 'DISCARD',
    tagline: 'ஸ்மார்ட் பேரிடர் மேலாண்மை & அவசர மீட்பு',
    tabs: {
      home: 'முகப்பு',
      map: 'வரைபடம்',
      report: 'புகார்',
      alerts: 'எச்சரிக்கை',
      profile: 'சுயவிவரம்',
    },
    common: {
      demoMode: 'டெமோ நிலை',
      demoBanner: 'டெமோ நிலை: தரவு இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படுகிறது. சர்வர் இணைக்கப்படவில்லை.',
      cancel: 'ரத்து',
      confirm: 'உறுதிப்படுத்தவும்',
      save: 'சேமி',
      close: 'மூடு',
      retry: 'மீண்டும் முயலவும்',
      search: 'தேடு',
      all: 'அனைத்தும்',
      verified: 'சரிபார்க்கப்பட்டது',
      unverified: 'சரிபார்க்கப்படவில்லை',
      pending: 'நிலுவையில்',
      rejected: 'நிராகரிக்கப்பட்டது',
      loading: 'ஏற்றுகிறது...',
      callNow: 'அழைக்கவும்',
      directions: 'வழிகாட்டி',
      viewAll: 'அனைத்தையும் காண்க',
      noData: 'தகவல் இல்லை',
      offlineAvailable: 'இணையமின்றி கிடைக்கும்',
      kmAway: 'கி.மீ தூரம்',
    },
    home: {
      greeting: 'பாதுகாப்பாக இருங்கள்',
      emergencySos: 'அவசர SOS',
      sosSubtitle: 'உங்கள் இருப்பிடத்தை அனுப்பி உடனடி உதவி கோருங்கள்',
      tapForHelp: 'SOS அழுத்தவும்',
      quickActions: 'விரைவு செயல்கள்',
      reportDisaster: 'பேரிடர் புகார்',
      findShelter: 'பாதுகாப்பு மையம்',
      requestRescue: 'மீட்பு கோரிக்கை',
      disasterUpdates: 'புதுப்பிப்புகள்',
      safetyGuidelines: 'பாதுகாப்பு வழிகள்',
      activeAlerts: 'நடப்பு எச்சரிக்கைகள்',
      nearbyShelters: 'அருகிலுள்ள முகாம்கள்',
      nearbyHospitals: 'அருகிலுள்ள மருத்துவமனைகள்',
      emergencyContacts: 'அவசர எண்கள்',
      recentReports: 'சமீபத்திய புகார்கள்',
      safetyNotifications: 'பாதுகாப்பு அறிவிப்புகள்',
      currentWeather: 'வானிலை நிலை',
    },
    sos: {
      title: 'அவசர SOS உதவி',
      subtitle: 'அவசர வகையைத் தேர்ந்தெடுத்து உங்கள் இருப்பிடத்தைச் சரிபார்க்கவும்.',
      selectCategory: 'அவசர வகை',
      yourLocation: 'உங்கள் GPS இருப்பிடம்',
      locationDenied: 'இருப்பிட அனுமதி மறுக்கப்பட்டது. GPS இயக்கவும் அல்லது முகவரியை உள்ளிடவும்.',
      descriptionLabel: 'கூடுதல் விவரம் (விருப்பம்)',
      descriptionPlaceholder: 'நபர்களின் எண்ணிக்கை, காயங்கள், அடையாளம்...',
      sendSos: 'SOS கோரிக்கை அனுப்பு',
      confirmTitle: 'அவசர கோரிக்கை உறுதிப்படுத்தல்',
      confirmBody: 'இந்த SOS கோரிக்கையை அனுப்ப விரும்புகிறீர்களா? உடனடி ஆபத்தில் 112 / 108 என்ற எண்ணை நேரடியாக அழைக்கவும்.',
      callHelpline: 'உள்ளூர் அவசர சேவையை அழைக்கவும்',
      emergencyWarning: 'உயிர் ஆபத்தான நிலையில் உடனே 112 / 108 / 101 அழைக்கவும்.',
      notDeliveredWarning: 'அதிகாரிகளுக்கு அனுப்பப்படவில்லை — சர்வர் இணைக்கப்படவில்லை. டெமோ நிலையில் மட்டுமே சேமிக்கப்பட்டது. நேரடியாக 112 அழைக்கவும்.',
      deliveredConfirmed: 'உங்கள் SOS கோரிக்கை சர்வரால் பெறப்பட்டது.',
      statusTracker: 'SOS நிலை கண்காணிப்பு',
      shareLocation: 'இருப்பிடம் பகிர்',
    },
    report: {
      title: 'பேரிடர் புகார்',
      subtitle: 'உங்கள் பகுதியில் உள்ள பேரிடரைத் தெரிவித்து உதவுங்கள்.',
      category: 'பேரிடர் வகை',
      severity: 'தீவிர நிலை',
      description: 'விவரம்',
      media: 'புகைப்படம் & வீடியோ',
      takePhoto: 'கேமரா',
      pickMedia: 'கேலரி',
      location: 'இருப்பிடம் & நேரம்',
      submitReport: 'புகாரைச் சமர்ப்பி',
      submittedTitle: 'புகார் சமர்ப்பிக்கப்பட்டது',
      myReports: 'சமீபத்திய புகார்கள்',
    },
    shelters: {
      title: 'பாதுகாப்பு முகாம்கள்',
      nearest: 'அருகிலுள்ளவை',
      available: 'காலி இடம்',
      medical: 'மருத்துவம்',
      familyFriendly: 'குடும்பம்',
      bedsOpen: 'காலி',
    },
    alerts: {
      title: 'பேரிடர் எச்சரிக்கைகள்',
      safetyInstructions: 'பாதுகாப்பு அறிவுறுத்தல்கள்',
      source: 'மூலம்',
      affectedArea: 'பாதிக்கப்பட்ட பகுதி',
      criticalLocked: 'முக்கிய பாதுகாப்பு எச்சரிக்கைகளை அணைக்க முடியாது.',
    },
    safety: {
      title: 'பாதுகாப்பு வழிகாட்டிகள்',
      before: 'முன்பு',
      during: 'போது',
      after: 'பின்பு',
      precautions: 'முக்கிய முன்னெச்சரிக்கைகள்',
      checklist: 'அவசர சரிபார்ப்பு பட்டியல்',
    },
    settings: {
      title: 'அமைப்புகள்',
      appearance: 'தோற்றம்',
      light: 'வெளிச்சம்',
      dark: 'இருள்',
      system: 'கணினி',
      language: 'மொழி',
      accessibility: 'அணுகல்தன்மை',
      largeText: 'பெரிய அவசர எழுத்து',
      notifications: 'அறிவிப்பு விருப்பங்கள்',
      privacy: 'தனியுரிமை & ஒப்புதல்',
      backendStatus: 'சர்வர் இணைப்பு நிலை',
      resetDemoData: 'டெமோ தரவை மீட்டமை',
    },
    roles: {
      rescueDashboard: 'மீட்பு குழு பலகை',
      volunteerDashboard: 'தன்னார்வலர் பலகை',
      adminDashboard: 'நிர்வாக பலகை',
    },
  },
  hi: {
    appName: 'DISCARD',
    tagline: 'स्मार्ट आपदा प्रबंधन और आपातकालीन प्रतिक्रिया',
    tabs: {
      home: 'होम',
      map: 'मैप',
      report: 'रिपोर्ट',
      alerts: 'अलर्ट',
      profile: 'प्रोफ़ाइल',
    },
    common: {
      demoMode: 'डेमो मोड',
      demoBanner: 'डेमो मोड: डेटा केवल इस डिवाइस पर सहेजा जाता है। बैकएंड जुड़ा नहीं है।',
      cancel: 'रद्द करें',
      confirm: 'पुष्टि करें',
      save: 'सहेजें',
      close: 'बंद करें',
      retry: 'पुनः प्रयास करें',
      search: 'खोजें',
      all: 'सभी',
      verified: 'सत्यापित',
      unverified: 'असत्यापित',
      pending: 'लंबित',
      rejected: 'अस्वीकृत',
      loading: 'लोड हो रहा है...',
      callNow: 'कॉल करें',
      directions: 'दिशा-निर्देश',
      viewAll: 'सभी देखें',
      noData: 'कोई जानकारी नहीं',
      offlineAvailable: 'ऑफ़लाइन उपलब्ध',
      kmAway: 'किमी दूर',
    },
    home: {
      greeting: 'सुरक्षित रहें',
      emergencySos: 'आपातकालीन SOS',
      sosSubtitle: 'GPS स्थान भेजें और तुरंत सहायता मांगें',
      tapForHelp: 'SOS दबाएं',
      quickActions: 'त्वरित कार्य',
      reportDisaster: 'आपदा रिपोर्ट',
      findShelter: 'सुरक्षित आश्रय',
      requestRescue: 'बचाव अनुरोध',
      disasterUpdates: 'अपडेट्स',
      safetyGuidelines: 'सुरक्षा गाइड',
      activeAlerts: 'सक्रिय आपदा अलर्ट',
      nearbyShelters: 'नजदीकी आश्रय स्थल',
      nearbyHospitals: 'नजदीकी अस्पताल',
      emergencyContacts: 'आपातकालीन नंबर',
      recentReports: 'हाल की रिपोर्ट',
      safetyNotifications: 'सुरक्षा सूचनाएं',
      currentWeather: 'वर्तमान मौसम',
    },
    sos: {
      title: 'आपातकालीन SOS',
      subtitle: 'आपातकाल का प्रकार चुनें और भेजने से पहले अपना स्थान जांचें।',
      selectCategory: 'आपातकाल श्रेणी',
      yourLocation: 'आपका GPS स्थान',
      locationDenied: 'स्थान अनुमति अस्वीकृत। GPS चालू करें या पता मैन्युअल लिखें।',
      descriptionLabel: 'अतिरिक्त जानकारी (वैकल्पिक)',
      descriptionPlaceholder: 'लोगों की संख्या, चोटें, नजदीकी पहचान...',
      sendSos: 'SOS अनुरोध भेजें',
      confirmTitle: 'आपातकालीन अनुरोध पुष्टि',
      confirmBody: 'क्या आप यह SOS अनुरोध भेजना चाहते हैं? गंभीर खतरे में सीधे 112 / 108 पर कॉल करें।',
      callHelpline: 'स्थानीय आपातकालीन सेवा को कॉल करें',
      emergencyWarning: 'गंभीर आपात स्थिति में हमेशा 112 / 108 / 101 पर कॉल करें।',
      notDeliveredWarning: 'अधिकारियों तक नहीं पहुँचा — बैकएंड कॉन्फ़िगर नहीं है। केवल डेमो मोड में सहेजा गया। कृपया सीधे 112 पर कॉल करें।',
      deliveredConfirmed: 'बैकएंड ने आपका SOS अनुरोध प्राप्त कर लिया है। इससे बचाव दल को सूचित होने की पुष्टि नहीं होती; स्थानीय आपदा निर्देशों का पालन करते रहें।',
      statusTracker: 'SOS स्थिति ट्रैकर',
      shareLocation: 'स्थान साझा करें',
    },
    report: {
      title: 'आपदा की रिपोर्ट करें',
      subtitle: 'अपने क्षेत्र के खतरों की रिपोर्ट करके दूसरों और प्रशासन की मदद करें।',
      category: 'आपदा श्रेणी',
      severity: 'गंभीरता स्तर',
      description: 'विवरण',
      media: 'फ़ोटो और वीडियो',
      takePhoto: 'कैमरा',
      pickMedia: 'गैलरी',
      location: 'स्थान और समय',
      submitReport: 'रिपोर्ट जमा करें',
      submittedTitle: 'रिपोर्ट जमा हुई',
      myReports: 'हाल की रिपोर्ट',
    },
    shelters: {
      title: 'आपातकालीन आश्रय',
      nearest: 'सबसे नजदीक',
      available: 'उपलब्ध स्थान',
      medical: 'चिकित्सा',
      familyFriendly: 'परिवार अनुकूल',
      bedsOpen: 'उपलब्ध',
    },
    alerts: {
      title: 'आपदा अलर्ट',
      safetyInstructions: 'सुरक्षा निर्देश',
      source: 'स्रोत',
      affectedArea: 'प्रभावित क्षेत्र',
      criticalLocked: 'महत्वपूर्ण सुरक्षा अलर्ट बंद नहीं किए जा सकते।',
    },
    safety: {
      title: 'सुरक्षा दिशानिर्देश',
      before: 'पहले',
      during: 'दौरान',
      after: 'बाद में',
      precautions: 'मुख्य सावधानियाँ',
      checklist: 'आपातकालीन चेकलिस्ट',
    },
    settings: {
      title: 'सेटिंग्स',
      appearance: 'थीम',
      light: 'लाइट',
      dark: 'डार्क',
      system: 'सिस्टम',
      language: 'भाषा',
      accessibility: 'सुगम्यता',
      largeText: 'बड़ा आपातकालीन टेक्स्ट',
      notifications: 'सूचना प्राथमिकताएं',
      privacy: 'गोपनीयता और सहमति',
      backendStatus: 'बैकएंड कनेक्शन स्थिति',
      resetDemoData: 'डेमो डेटा रीसेट करें',
    },
    roles: {
      rescueDashboard: 'बचाव दल डैशबोर्ड',
      volunteerDashboard: 'स्वयंसेवक डैशबोर्ड',
      adminDashboard: 'प्रशासन डैशबोर्ड',
    },
  },
};
