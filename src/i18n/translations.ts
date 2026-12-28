import { EvaluationScenarioId, Language } from '../types/freshmatch';

export interface Translations {
  brand: string;
  nav: {
    market: string;
    add: string;
    matches: string;
    evaluate: string;
    about: string;
  };
  toolbar: {
    roleLabel: string;
    farmer: string;
    buyer: string;
    online: string;
    offline: string;
    goOffline: string;
    goOnline: string;
    syncNow: string;
    pendingCount: string;
    syncedMsg: string;
    clockLabel: string;
    advance1h: string;
  };
  market: {
    heroTitle: string;
    heroSub: string;
    addSupplyCta: string;
    addDemandCta: string;
    runMatchCta: string;
    statActiveSupply: string;
    statMatched: string;
    statUrgent: string;
    statRecheck: string;
    supplyHeading: string;
    demandHeading: string;
    noSupply: string;
    noDemand: string;
    available: string;
    sellBy: string;
    neededBy: string;
    maxPrice: string;
    minGrade: string;
    statusActive: string;
    statusNeedsRecheck: string;
    statusExpired: string;
    statusSoldOut: string;
    statusPendingSync: string;
    confirmStillAvail: string;
    updateQty: string;
    saveQty: string;
    cancel: string;
    qtyUpdatedNote: string;
    recheckClearedNote: string;
    expiredRemovedNote: string;
    kirana: string;
    restaurant: string;
  };
  form: {
    farmerTitle: string;
    buyerTitle: string;
    farmerSub: string;
    buyerSub: string;
    aiBoxTitle: string;
    aiBoxHint: string;
    aiPlaceholderFarmer: string;
    aiPlaceholderBuyer: string;
    sampleLabel: string;
    parseBtn: string;
    parsingBtn: string;
    micStart: string;
    micStop: string;
    micRecording: string;
    micTranscribing: string;
    aiOfflineNote: string;
    reviewNotice: string;
    missingBannerTitle: string;
    nameLabelFarmer: string;
    nameLabelBuyer: string;
    buyerTypeLabel: string;
    qtyLabel: string;
    zoneLabel: string;
    priceLabelFarmer: string;
    priceLabelBuyer: string;
    gradeLabelFarmer: string;
    gradeLabelBuyer: string;
    gradeA: string;
    gradeB: string;
    gradeC: string;
    availFromLabel: string;
    availUntilLabel: string;
    sellByLabel: string;
    neededByLabel: string;
    selectOption: string;
    saveSupplyBtn: string;
    saveDemandBtn: string;
    saveOfflineBtn: string;
    savedOnlineToast: string;
    savedOfflineToast: string;
    requiredFieldMsg: string;
    timeOrderErr: string;
    voiceError: string;
  };
  matches: {
    title: string;
    subtitle: string;
    recalculateBtn: string;
    emptyTitle: string;
    emptyBody: string;
    statusProposed: string;
    statusFarmerConfirmed: string;
    statusBuyerConfirmed: string;
    statusBothConfirmed: string;
    statusPickupDone: string;
    statusDeclined: string;
    statusReconfirm: string;
    pickupSlotLabel: string;
    reasonLabel: string;
    scoreLabel: string;
    distanceScore: string;
    priceScore: string;
    urgencyScore: string;
    confirmAsFarmer: string;
    confirmAsBuyer: string;
    reconfirmBtn: string;
    markPickupDone: string;
    declineBtn: string;
    declineReleaseNote: string;
    rejectedTitle: string;
    rejectedToggleShow: string;
    rejectedToggleHide: string;
    rejectedEmpty: string;
    filterAll: string;
    filterOpen: string;
    filterDone: string;
    filterDeclined: string;
    completeRuleNote: string;
  };
  eval: {
    title: string;
    subtitle: string;
    runAllBtn: string;
    freshmatchLabel: string;
    baselineLabel: string;
    baselineExplain: string;
    definitionsTitle: string;
    defUnsoldTitle: string;
    defUnsoldBody: string;
    defQualityTitle: string;
    defQualityBody: string;
    defTimeTitle: string;
    defTimeBody: string;
    defUrgentTitle: string;
    defUrgentBody: string;
    scenarios: Record<EvaluationScenarioId, { name: string; summary: string }>;
    colUnsold: string;
    colQuality: string;
    colComputeMs: string;
    colUrgent: string;
    colAvgDist: string;
    colSavings: string;
    colPartial: string;
    colStaleHeld: string;
    inspectTitle: string;
    honestyNote: string;
  };
  about: {
    title: string;
    subtitle: string;
    howTitle: string;
    howSteps: Array<{ title: string; body: string }>;
    modelsTitle: string;
    modelsItems: Array<{ label: string; value: string }>;
    dataTitle: string;
    dataBody: string;
    limitsTitle: string;
    limitsItems: string[];
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'FreshMatch',
    nav: {
      market: 'Market',
      add: 'Add Entry',
      matches: 'Matches',
      evaluate: 'Evaluate',
      about: 'About',
    },
    toolbar: {
      roleLabel: 'Role',
      farmer: 'Farmer',
      buyer: 'Buyer',
      online: 'Online',
      offline: 'Offline',
      goOffline: 'Test offline',
      goOnline: 'Back online',
      syncNow: 'Sync',
      pendingCount: 'saved on device',
      syncedMsg: 'All entries synced',
      clockLabel: 'Market clock',
      advance1h: '+1 hour',
    },
    market: {
      heroTitle: 'Move ripe tomatoes before they spoil.',
      heroSub: 'Match nearby farmers, kirana stores, and restaurants in one local market with clear prices, grades, and pickup slots.',
      addSupplyCta: 'Add supply',
      addDemandCta: 'Post demand',
      runMatchCta: 'Run matching',
      statActiveSupply: 'Active supply',
      statMatched: 'Allocated',
      statUrgent: 'Expiring ≤ 3h',
      statRecheck: 'Needs re-check',
      supplyHeading: 'Tomato supply',
      demandHeading: 'Buyer demand',
      noSupply: 'No supply listings yet. Add your first tomato lot.',
      noDemand: 'No buyer demand requests yet. Post what you need.',
      available: 'Available',
      sellBy: 'Sell by',
      neededBy: 'Needed by',
      maxPrice: 'Max price',
      minGrade: 'Min grade',
      statusActive: 'Active',
      statusNeedsRecheck: 'Needs re-check',
      statusExpired: 'Expired',
      statusSoldOut: 'Fully matched',
      statusPendingSync: 'Saved offline',
      confirmStillAvail: 'Still available',
      updateQty: 'Change kg',
      saveQty: 'Save kg',
      cancel: 'Cancel',
      qtyUpdatedNote: 'Quantity updated. Matches recalculated and confirmation requested again.',
      recheckClearedNote: 'Listing confirmed and returned to matching.',
      expiredRemovedNote: 'Market clock moved forward. Expired stock removed from matching.',
      kirana: 'Kirana store',
      restaurant: 'Restaurant',
    },
    form: {
      farmerTitle: 'Add tomato supply',
      buyerTitle: 'Post buyer demand',
      farmerSub: 'Fill the form below, or type or speak in English, Hindi, or Odia.',
      buyerSub: 'Enter what you need, or type or speak in English, Hindi, or Odia.',
      aiBoxTitle: 'Quick text or voice message',
      aiBoxHint: 'AI only fills fields you clearly mention. Anything missing will be left blank for you to enter.',
      aiPlaceholderFarmer: 'Example: 80 kg Grade A tomatoes at Unit 1 Mandi for ₹25/kg, available 8 AM to 1 PM, sell by 3 PM.',
      aiPlaceholderBuyer: 'Example: Need 50 kg Grade B tomatoes in Saheed Nagar by 11 AM, max ₹26 per kg.',
      sampleLabel: 'Try sample',
      parseBtn: 'Fill form from message',
      parsingBtn: 'Reading message...',
      micStart: 'Speak',
      micStop: 'Stop',
      micRecording: 'Listening... tap Stop when done',
      micTranscribing: 'Transcribing speech...',
      aiOfflineNote: 'You are offline. Message parsing needs a connection, so please fill the form below. Your entry will save on this device and sync later.',
      reviewNotice: 'Check every field carefully before saving. Edit anything if needed.',
      missingBannerTitle: 'Please fill these missing details before saving:',
      nameLabelFarmer: 'Farmer name',
      nameLabelBuyer: 'Shop or restaurant name',
      buyerTypeLabel: 'Buyer type',
      qtyLabel: 'Quantity (kg)',
      zoneLabel: 'Location in market',
      priceLabelFarmer: 'Price per kg (₹)',
      priceLabelBuyer: 'Maximum price per kg (₹)',
      gradeLabelFarmer: 'Quality grade',
      gradeLabelBuyer: 'Minimum grade',
      gradeA: 'Grade A — Firm & ripe (table quality)',
      gradeB: 'Grade B — Standard cooking grade',
      gradeC: 'Grade C — Soft / urgent puree grade',
      availFromLabel: 'Available from',
      availUntilLabel: 'Available until',
      sellByLabel: 'Sell-by time (expiry)',
      neededByLabel: 'Needed by',
      selectOption: 'Select...',
      saveSupplyBtn: 'Save supply & match',
      saveDemandBtn: 'Save demand & match',
      saveOfflineBtn: 'Save on device (offline)',
      savedOnlineToast: 'Entry saved and matching updated.',
      savedOfflineToast: 'Saved on this device. Will sync when back online.',
      requiredFieldMsg: 'Please fill all required fields with valid values.',
      timeOrderErr: 'Check times: Available until and Sell-by must be after Available from.',
      voiceError: 'Could not transcribe voice right now. Please type or use the form.',
    },
    matches: {
      title: 'Matches & pickup flow',
      subtitle: 'Proposed matches come from plain scoring code — never from the AI model.',
      recalculateBtn: 'Recalculate',
      emptyTitle: 'No matches yet',
      emptyBody: 'Add active supply and demand, then recalculate to see proposals.',
      statusProposed: 'Proposed',
      statusFarmerConfirmed: 'Farmer confirmed',
      statusBuyerConfirmed: 'Buyer confirmed',
      statusBothConfirmed: 'Both confirmed · pickup scheduled',
      statusPickupDone: 'Pickup done',
      statusDeclined: 'Declined',
      statusReconfirm: 'Quantity changed · confirm again',
      pickupSlotLabel: 'Pickup slot',
      reasonLabel: 'Why matched',
      scoreLabel: 'Score',
      distanceScore: 'Distance',
      priceScore: 'Price',
      urgencyScore: 'Urgency',
      confirmAsFarmer: 'Farmer confirm',
      confirmAsBuyer: 'Buyer confirm',
      reconfirmBtn: 'Confirm updated kg',
      markPickupDone: 'Mark pickup done',
      declineBtn: 'Decline',
      declineReleaseNote: 'Match declined. Quantity released and next eligible buyer suggested.',
      rejectedTitle: 'Rejected pairs check',
      rejectedToggleShow: 'Show rejected pairs',
      rejectedToggleHide: 'Hide rejected pairs',
      rejectedEmpty: 'No pairs were rejected in this run.',
      filterAll: 'All',
      filterOpen: 'Open',
      filterDone: 'Completed',
      filterDeclined: 'Declined',
      completeRuleNote: 'A match is complete only after both farmer and buyer confirm and pickup is marked done.',
    },
    eval: {
      title: 'Evaluation scenarios',
      subtitle: 'Five preloaded local-market days comparing FreshMatch against a first-come, nearest eligible buyer baseline. Every number is computed live from scenario data.',
      runAllBtn: 'Run all 5 scenarios',
      freshmatchLabel: 'FreshMatch',
      baselineLabel: 'Baseline (first-come, nearest)',
      baselineExplain: 'Processes supply in arrival order and allocates to the closest eligible buyer passing price, grade, time, and distance limits — ignoring expiry urgency and price savings.',
      definitionsTitle: 'How each measure is defined',
      defUnsoldTitle: 'Unsold kg',
      defUnsoldBody: 'Total kg of supply not matched to any buyer (includes held stale and expired stock so nothing is hidden). Active unsold kg is also shown.',
      defQualityTitle: 'Match quality (0–100)',
      defQualityBody: 'Quantity-weighted average of one shared score: 35% shorter distance, 30% price savings below buyer max, and 35% expiry urgency rescued.',
      defTimeTitle: 'Time to match',
      defTimeBody: 'Actual wall-clock algorithm runtime averaged over 50 runs (ms), alongside average minutes until the simulated pickup slot midpoint.',
      defUrgentTitle: 'Urgent stock rescued',
      defUrgentBody: 'Share (%) of active supply expiring within 3.5 hours that received a valid buyer allocation.',
      scenarios: {
        normal: {
          name: 'Normal day',
          summary: 'Balanced supply and demand across zones with mixed grades and expiry times.',
        },
        oversupply: {
          name: 'Oversupply',
          summary: 'More tomato kg than buyers need. Fresh-longer lots arrive first; urgent lots arrive later.',
        },
        stale: {
          name: 'Stale listing',
          summary: 'Two morning listings have not been confirmed for over 4 hours and are held as Needs re-check.',
        },
        reduced_qty: {
          name: 'Reduced quantity',
          summary: 'A 180 kg lot drops to 60 kg after sorting. Matches recalculate and ask for confirmation again.',
        },
        declined: {
          name: 'Declined match',
          summary: 'Top buyer and farmer decline initial pairs. Kg is released and next eligible buyers are matched.',
        },
      },
      colUnsold: 'Unsold kg',
      colQuality: 'Quality score',
      colComputeMs: 'Compute ms',
      colUrgent: 'Urgent rescued',
      colAvgDist: 'Avg distance',
      colSavings: 'Avg buyer saving',
      colPartial: 'Partial matches',
      colStaleHeld: 'Stale held kg',
      inspectTitle: 'Inspect allocations',
      honestyNote: 'Neither algorithm is hard-coded or favored. When supply is balanced or constrained, both algorithms can tie on unsold kg or runtime.',
    },
    about: {
      title: 'About FreshMatch',
      subtitle: 'A lightweight, offline-friendly tool to help local tomato growers sell perishable lots quickly to nearby kirana stores and restaurants.',
      howTitle: 'How to use it',
      howSteps: [
        {
          title: '1. Switch role & language',
          body: 'Use the Farmer / Buyer toggle without logging in. Switch between English, Hindi, and Odia at any time.',
        },
        {
          title: '2. Add supply or demand',
          body: 'Use the large form directly, or speak/type a short message. AI extracts only the details you stated and asks for any missing field.',
        },
        {
          title: '3. Review proposed matches',
          body: 'Plain matching code filters out invalid pairs (price, grade, time, distance, stale, expired) and scores the rest by distance, price, and expiry.',
        },
        {
          title: '4. Confirm & complete pickup',
          body: 'Both sides confirm the match to lock a simulated pickup slot. You can decline to release kg or mark pickup done when collected.',
        },
      ],
      modelsTitle: 'Models, data & tools used',
      modelsItems: [
        { label: 'AI text extraction', value: 'Gemini (gemini-helium) on the server only to convert messages into form fields.' },
        { label: 'AI voice transcription', value: 'Gemini (gemini-3.5-transcribe) on the server when recording audio, plus browser SpeechRecognition when supported.' },
        { label: 'Matching engine', value: 'Plain deterministic TypeScript code — no AI model decides prices, rankings, or allocations.' },
        { label: 'Market data', value: '100% synthetic neighborhood zones, prices, farmers, kirana stores, and restaurants.' },
        { label: 'Offline storage', value: 'Browser localStorage plus a service worker shell cache and sync queue to /api/sync.' },
        { label: 'API key handling', value: 'GEMINI_API_KEY lives strictly on the server process environment and is never sent to frontend code.' },
      ],
      dataTitle: 'Synthetic data disclaimer',
      dataBody: 'All names, quantities, locations, prices, and pickup times in FreshMatch are synthetic examples created for testing one local tomato market. No real personal or commercial data is stored.',
      limitsTitle: 'Current limits',
      limitsItems: [
        'One crop (tomatoes) and one local market grid using road-factor distance approximations instead of live traffic maps.',
        'Simulated pickup slots and role switching — no real payments, SMS notifications, or user authentication yet.',
        'No live cold-chain or spoilage sensors; sell-by times are self-reported by farmers.',
        'Voice and AI parsing require internet; when offline, manual forms still save to the device and sync later.',
      ],
    },
  },
  hi: {
    brand: 'FreshMatch',
    nav: {
      market: 'मंडी',
      add: 'जोड़ें',
      matches: 'मिलान',
      evaluate: 'मूल्यांकन',
      about: 'परिचय',
    },
    toolbar: {
      roleLabel: 'भूमिका',
      farmer: 'किसान',
      buyer: 'खरीदार',
      online: 'ऑनलाइन',
      offline: 'ऑफलाइन',
      goOffline: 'ऑफलाइन जांचें',
      goOnline: 'ऑनलाइन हों',
      syncNow: 'सिंक करें',
      pendingCount: 'फोन में सहेजे गए',
      syncedMsg: 'सभी प्रविष्टियां सिंक हो गईं',
      clockLabel: 'मंडी समय',
      advance1h: '+1 घंटा',
    },
    market: {
      heroTitle: 'टमाटर खराब होने से पहले पास के खरीदार खोजें।',
      heroSub: 'एक स्थानीय मंडी में किसानों, किराना दुकानों और रेस्तरां को साफ़ भाव, ग्रेड और पिकअप समय के साथ जोड़ें।',
      addSupplyCta: 'आपूर्ति जोड़ें',
      addDemandCta: 'मांग जोड़ें',
      runMatchCta: 'मिलान चलाएं',
      statActiveSupply: 'सक्रिय आपूर्ति',
      statMatched: 'आवंटित',
      statUrgent: '≤ 3 घंटे में खराब',
      statRecheck: 'फिर जांचें',
      supplyHeading: 'टमाटर आपूर्ति',
      demandHeading: 'खरीदार मांग',
      noSupply: 'अभी कोई आपूर्ति नहीं है। पहला लॉट जोड़ें।',
      noDemand: 'अभी कोई मांग नहीं है। अपनी जरूरत जोड़ें।',
      available: 'उपलब्ध',
      sellBy: 'तक बेचें',
      neededBy: 'तक चाहिए',
      maxPrice: 'अधिकतम भाव',
      minGrade: 'न्यूनतम ग्रेड',
      statusActive: 'सक्रिय',
      statusNeedsRecheck: 'फिर से जांच जरूरी',
      statusExpired: 'समय समाप्त',
      statusSoldOut: 'पूरा आवंटित',
      statusPendingSync: 'ऑफलाइन सहेजा',
      confirmStillAvail: 'अभी उपलब्ध है',
      updateQty: 'मात्रा बदलें',
      saveQty: 'सेव करें',
      cancel: 'रद्द करें',
      qtyUpdatedNote: 'मात्रा बदली गई। मिलान दोबारा हुआ और फिर से पुष्टि मांगी गई।',
      recheckClearedNote: 'लिस्टिंग की पुष्टि हो गई और मिलान में वापस जुड़ी।',
      expiredRemovedNote: 'समय आगे बढ़ा। खराब/समाप्त स्टॉक हटाया गया।',
      kirana: 'किराना दुकान',
      restaurant: 'रेस्तरां',
    },
    form: {
      farmerTitle: 'टमाटर आपूर्ति जोड़ें',
      buyerTitle: 'खरीदार मांग जोड़ें',
      farmerSub: 'नीचे फॉर्म भरें या हिंदी, अंग्रेज़ी या ओड़िया में लिखें/बोलें।',
      buyerSub: 'अपनी जरूरत भरें या हिंदी, अंग्रेज़ी या ओड़िया में लिखें/बोलें।',
      aiBoxTitle: 'टेक्स्ट या आवाज़ से भरें',
      aiBoxHint: 'AI केवल वही जानकारी भरेगा जो आपने साफ़ कही है। बाकी खाली रहेगा ताकि आप खुद भर सकें।',
      aiPlaceholderFarmer: 'उदाहरण: यूनिट 1 मंडी में 80 किलो ग्रेड A टमाटर, ₹25 प्रति किलो, सुबह 8 से दोपहर 1 बजे तक उपलब्ध, 3 बजे तक बेचना है।',
      aiPlaceholderBuyer: 'उदाहरण: शहीद नगर में सुबह 11 बजे तक 50 किलो ग्रेड B टमाटर चाहिए, अधिकतम ₹26 प्रति किलो।',
      sampleLabel: 'उदाहरण लें',
      parseBtn: 'संदेश से फॉर्म भरें',
      parsingBtn: 'पढ़ रहे हैं...',
      micStart: 'बोलें',
      micStop: 'रोकें',
      micRecording: 'सुन रहे हैं... पूरा होने पर रोकें दबाएं',
      micTranscribing: 'आवाज़ लिख रहे हैं...',
      aiOfflineNote: 'आप ऑफलाइन हैं। कृपया नीचे फॉर्म सीधे भरें — यह आपके डिवाइस पर सहेजा जाएगा और ऑनलाइन होने पर सिंक होगा।',
      reviewNotice: 'सेव करने से पहले हर जानकारी जांच लें और जरूरत हो तो सुधारें।',
      missingBannerTitle: 'सेव करने से पहले ये छूटी हुई जानकारी भरें:',
      nameLabelFarmer: 'किसान का नाम',
      nameLabelBuyer: 'दुकान या रेस्तरां का नाम',
      buyerTypeLabel: 'खरीदार का प्रकार',
      qtyLabel: 'मात्रा (किलो)',
      zoneLabel: 'मंडी स्थान',
      priceLabelFarmer: 'भाव प्रति किलो (₹)',
      priceLabelBuyer: 'अधिकतम भाव प्रति किलो (₹)',
      gradeLabelFarmer: 'गुणवत्ता ग्रेड',
      gradeLabelBuyer: 'न्यूनतम ग्रेड',
      gradeA: 'ग्रेड A — सख्त और ताज़ा',
      gradeB: 'ग्रेड B — सामान्य पकाने योग्य',
      gradeC: 'ग्रेड C — नरम / ग्रेवी व तुरंत उपयोग',
      availFromLabel: 'उपलब्ध समय (से)',
      availUntilLabel: 'उपलब्ध समय (तक)',
      sellByLabel: 'अंतिम बिक्री समय',
      neededByLabel: 'कब तक चाहिए',
      selectOption: 'चुनें...',
      saveSupplyBtn: 'आपूर्ति सेव करें',
      saveDemandBtn: 'मांग सेव करें',
      saveOfflineBtn: 'डिवाइस में सेव करें (ऑफलाइन)',
      savedOnlineToast: 'प्रविष्टि सेव हुई और मिलान अपडेट हुआ।',
      savedOfflineToast: 'डिवाइस पर सेव हो गया। ऑनलाइन होने पर सिंक होगा।',
      requiredFieldMsg: 'कृपया सभी जरूरी खाने सही मान के साथ भरें।',
      timeOrderErr: 'समय जांचें: अंतिम समय शुरुआती समय के बाद होना चाहिए।',
      voiceError: 'आवाज़ नहीं समझ आई। कृपया टाइप करें या फॉर्म भरें।',
    },
    matches: {
      title: 'मिलान और पिकअप',
      subtitle: 'सभी मिलान साधारण कोड स्कोरिंग से बनते हैं — AI मॉडल से नहीं।',
      recalculateBtn: 'फिर से मिलान करें',
      emptyTitle: 'अभी कोई मिलान नहीं',
      emptyBody: 'आपूर्ति और मांग जोड़ने के बाद फिर से मिलान चलाएं।',
      statusProposed: 'प्रस्तावित',
      statusFarmerConfirmed: 'किसान ने पुष्टि की',
      statusBuyerConfirmed: 'खरीदार ने पुष्टि की',
      statusBothConfirmed: 'दोनों की पुष्टि · पिकअप तय',
      statusPickupDone: 'पिकअप पूरा हुआ',
      statusDeclined: 'अस्वीकृत',
      statusReconfirm: 'मात्रा बदली · फिर से पुष्टि करें',
      pickupSlotLabel: 'पिकअप समय',
      reasonLabel: 'मिलान का कारण',
      scoreLabel: 'स्कोर',
      distanceScore: 'दूरी',
      priceScore: 'भाव',
      urgencyScore: 'जल्दी बिक्री',
      confirmAsFarmer: 'किसान पुष्टि करें',
      confirmAsBuyer: 'खरीदार पुष्टि करें',
      reconfirmBtn: 'नई मात्रा की पुष्टि',
      markPickupDone: 'पिकअप पूरा लिखें',
      declineBtn: 'अस्वीकार करें',
      declineReleaseNote: 'मिलान अस्वीकृत हुआ। मात्रा वापस खुला और अगला खरीदार सुझाया गया।',
      rejectedTitle: 'अस्वीकृत जोड़ियों की जांच',
      rejectedToggleShow: 'अस्वीकृत जोड़ियां दिखाएं',
      rejectedToggleHide: 'छुपाएं',
      rejectedEmpty: 'कोई जोड़ी खारिज नहीं हुई।',
      filterAll: 'सभी',
      filterOpen: 'खुले',
      filterDone: 'पूरे हुए',
      filterDeclined: 'अस्वीकृत',
      completeRuleNote: 'दोनों की पुष्टि और पिकअप पूरा चिह्नित होने के बाद ही मिलान पूरा माना जाएगा।',
    },
    eval: {
      title: 'मूल्यांकन परिदृश्य',
      subtitle: '5 पहले से लोड स्थितियों में FreshMatch की तुलना साधारण (पहले आओ, सबसे नज़दीक खरीदार) तरीके से। हर संख्या डेटा से निकाली जाती है।',
      runAllBtn: 'सभी 5 स्थितियां चलाएं',
      freshmatchLabel: 'FreshMatch',
      baselineLabel: 'आधार (पहले आओ, नज़दीक)',
      baselineExplain: 'आपूर्ति को आने के क्रम में सबसे नज़दीकी योग्य खरीदार को देता है — खराब होने की जल्दी या भाव बचत नहीं देखता।',
      definitionsTitle: 'हर माप का अर्थ',
      defUnsoldTitle: 'बिना बिका (किलो)',
      defUnsoldBody: 'कुल आपूर्ति का वह भाग जो किसी खरीदार से नहीं मिला (पुराना रुका और खराब स्टॉक सहित)।',
      defQualityTitle: 'मिलान गुणवत्ता (0–100)',
      defQualityBody: 'मात्रा-भारित साझा स्कोर: 35% कम दूरी, 30% अधिकतम भाव से बचत, 35% जल्दी खराब होने वाले टमाटर बचाना।',
      defTimeTitle: 'मिलान का समय',
      defTimeBody: '50 बार चलाकर मापा गया वास्तविक समय (ms) और पिकअप स्लॉट तक औसत मिनट।',
      defUrgentTitle: 'जल्दी खराब स्टॉक बचा',
      defUrgentBody: '3.5 घंटे में खराब होने वाली सक्रिय आपूर्ति का कितना % खरीदार को मिला।',
      scenarios: {
        normal: { name: 'सामान्य दिन', summary: 'अलग-अलग ग्रेड और समय के साथ संतुलित आपूर्ति और मांग।' },
        oversupply: { name: 'अधिक आपूर्ति', summary: 'मांग से ज्यादा टमाटर। जल्दी खराब होने वाले लॉट बाद में आते हैं।' },
        stale: { name: 'पुरानी लिस्टिंग', summary: 'दो सुबह की लिस्टिंग 4 घंटे से बिना पुष्टि के हैं और रुकी हुई हैं।' },
        reduced_qty: { name: 'मात्रा घटी', summary: 'छंटाई के बाद 180 किलो घटकर 60 किलो रह जाता है। फिर से मिलान होता है।' },
        declined: { name: 'मिलान अस्वीकृत', summary: 'खरीदार और किसान पहले मिलान से मना करते हैं, मात्रा अगले को मिलती है।' },
      },
      colUnsold: 'बिना बिका (किलो)',
      colQuality: 'गुणवत्ता स्कोर',
      colComputeMs: 'समय (ms)',
      colUrgent: 'बचा हुआ जरूरी %',
      colAvgDist: 'औसत दूरी',
      colSavings: 'औसत बचत',
      colPartial: 'आंशिक मिलान',
      colStaleHeld: 'रुका पुराना (किलो)',
      inspectTitle: 'आवंटन देखें',
      honestyNote: 'कोई भी परिणाम तयशुदा नहीं है। हर स्थिति का आंकड़ा सीधे मिलान इंजन से गणना होता है।',
    },
    about: {
      title: 'FreshMatch के बारे में',
      subtitle: 'स्थानीय टमाटर किसानों को पास की किराना दुकानों और रेस्तरां से जल्दी जोड़ने वाला ऑफलाइन-सक्षम ऐप।',
      howTitle: 'उपयोग कैसे करें',
      howSteps: [
        { title: '1. भूमिका और भाषा चुनें', body: 'बिना लॉगिन के किसान या खरीदार चुनें और कभी भी भाषा बदलें।' },
        { title: '2. आपूर्ति या मांग जोड़ें', body: 'बड़े फॉर्म में लिखें या आवाज़/संदेश दें। AI केवल कही गई जानकारी भरता है।' },
        { title: '3. मिलान देखें', body: 'साधारण कोड गलत जोड़ियां हटाता है और बाकी को दूरी, भाव और समय के आधार पर रैंक करता है।' },
        { title: '4. पुष्टि और पिकअप', body: 'दोनों की पुष्टि पर पिकअप स्लॉट तय होता है और अंत में पिकअप पूरा चिह्नित होता है।' },
      ],
      modelsTitle: 'मॉडल, डेटा और उपकरण',
      modelsItems: [
        { label: 'टेक्स्ट समझना (AI)', value: 'सर्वर पर Gemini (gemini-helium) केवल संदेश को फॉर्म के खानों में बदलने के लिए।' },
        { label: 'आवाज़ से टेक्स्ट', value: 'सर्वर पर Gemini (gemini-3.5-transcribe) और ब्राउज़र SpeechRecognition।' },
        { label: 'मिलान इंजन', value: 'साधारण TypeScript कोड — कोई AI मॉडल भाव या रैंकिंग तय नहीं करता।' },
        { label: 'बाज़ार डेटा', value: '100% काल्पनिक (सिंथेटिक) स्थान, किसान और खरीदार।' },
        { label: 'ऑफलाइन सुविधा', value: 'localStorage कतार और सर्विस वर्कर कैशिंग, /api/sync से सिंक।' },
        { label: 'API कुंजी सुरक्षा', value: 'GEMINI_API_KEY केवल सर्वर पर रहती है, ब्राउज़र में कभी नहीं जाती।' },
      ],
      dataTitle: 'सिंथेटिक डेटा सूचना',
      dataBody: 'इस ऐप के सभी नाम, मात्रा, स्थान और भाव परीक्षण के लिए बनाए गए काल्पनिक उदाहरण हैं।',
      limitsTitle: 'वर्तमान सीमाएं',
      limitsItems: [
        'केवल एक फसल (टमाटर) और अनुमानित सड़क दूरी।',
        'नकली पिकअप स्लॉट; अभी असली भुगतान, SMS या लॉगिन नहीं है।',
        'खराब होने का समय किसान खुद लिखते हैं, कोई सेंसर जुड़ा नहीं है।',
        'AI संदेश पढ़ने के लिए इंटरनेट जरूरी है; ऑफलाइन होने पर फॉर्म फिर भी सेव होता है।',
      ],
    },
  },
  or: {
    brand: 'FreshMatch',
    nav: {
      market: 'ମଣ୍ଡି',
      add: 'ଯୋଡ଼ନ୍ତୁ',
      matches: 'ମେଳ',
      evaluate: 'ମୂଲ୍ୟାଙ୍କନ',
      about: 'ବିଷୟରେ',
    },
    toolbar: {
      roleLabel: 'ଭୂମିକା',
      farmer: 'ଚାଷୀ',
      buyer: 'କ୍ରେତା',
      online: 'ଅନଲାଇନ୍',
      offline: 'ଅଫଲାଇନ୍',
      goOffline: 'ଅଫଲାଇନ୍ ପରୀକ୍ଷା',
      goOnline: 'ଅନଲାଇନ୍ ହୁଅନ୍ତୁ',
      syncNow: 'ସିଙ୍କ୍',
      pendingCount: 'ଡିଭାଇସ୍‌ରେ ସଞ୍ଚିତ',
      syncedMsg: 'ସବୁ ତଥ୍ୟ ସିଙ୍କ୍ ହେଲା',
      clockLabel: 'ମଣ୍ଡି ସମୟ',
      advance1h: '+1 ଘଣ୍ଟା',
    },
    market: {
      heroTitle: 'ଟମାଟୋ ନଷ୍ଟ ହେବା ପୂର୍ବରୁ ପାଖ କ୍ରେତା ଖୋଜନ୍ତୁ।',
      heroSub: 'ଗୋଟିଏ ସ୍ଥାନୀୟ ବଜାରରେ ଚାଷୀ, କିରାନା ଦୋକାନ ଓ ରେଷ୍ଟୁରାଣ୍ଟକୁ ସ୍ପଷ୍ଟ ଦର, ଗ୍ରେଡ୍ ଓ ପିକଅପ୍ ସମୟ ସହ ଯୋଡ଼ନ୍ତୁ।',
      addSupplyCta: 'ଯୋଗାଣ ଯୋଡ଼ନ୍ତୁ',
      addDemandCta: 'ଚାହିଦା ଦିଅନ୍ତୁ',
      runMatchCta: 'ମେଳ ଚଲାନ୍ତୁ',
      statActiveSupply: 'ସକ୍ରିୟ ଯୋଗାଣ',
      statMatched: 'ବଣ୍ଟିତ',
      statUrgent: '≤ 3 ଘଣ୍ଟାରେ ନଷ୍ଟ',
      statRecheck: 'ପୁନଃ ଯାଞ୍ଚ',
      supplyHeading: 'ଟମାଟୋ ଯୋଗାଣ',
      demandHeading: 'କ୍ରେତା ଚାହିଦା',
      noSupply: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଯୋଗାଣ ନାହିଁ।',
      noDemand: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଚାହିଦା ନାହିଁ।',
      available: 'ଉପଲବ୍ଧ',
      sellBy: 'ସୁଦ୍ଧା ବିକ୍ରି',
      neededBy: 'ସୁଦ୍ଧା ଦରକାର',
      maxPrice: 'ସର୍ବାଧିକ ଦର',
      minGrade: 'ସର୍ବନିମ୍ନ ଗ୍ରେଡ୍',
      statusActive: 'ସକ୍ରିୟ',
      statusNeedsRecheck: 'ପୁନଃ ଯାଞ୍ଚ ଦରକାର',
      statusExpired: 'ସମୟ ଶେଷ',
      statusSoldOut: 'ସମ୍ପୂର୍ଣ୍ଣ ବଣ୍ଟିତ',
      statusPendingSync: 'ଅଫଲାଇନ୍ ସଞ୍ଚିତ',
      confirmStillAvail: 'ଏବେବି ଉପଲବ୍ଧ',
      updateQty: 'କିଗ୍ରା ବଦଳାନ୍ତୁ',
      saveQty: 'ସେଭ୍',
      cancel: 'ବାତିଲ୍',
      qtyUpdatedNote: 'ପରିମାଣ ବଦଳିଲା। ପୁନର୍ବାର ମେଳ କରାଯାଇ ନିଶ୍ଚିତକରଣ ମଗାଗଲା।',
      recheckClearedNote: 'ଲିଷ୍ଟିଂ ନିଶ୍ଚିତ ହେଲା ଓ ମେଳକୁ ଫେରିଲା।',
      expiredRemovedNote: 'ସମୟ ଆଗକୁ ଗଲା। ସମୟ ଶେଷ ଷ୍ଟକ୍ ହଟାଗଲା।',
      kirana: 'କିରାନା ଦୋକାନ',
      restaurant: 'ରେଷ୍ଟୁରାଣ୍ଟ',
    },
    form: {
      farmerTitle: 'ଟମାଟୋ ଯୋଗାଣ ଯୋଡ଼ନ୍ତୁ',
      buyerTitle: 'କ୍ରେତା ଚାହିଦା ଯୋଡ଼ନ୍ତୁ',
      farmerSub: 'ଫର୍ମ ପୂରଣ କରନ୍ତୁ, କିମ୍ବା ଇଂରାଜୀ, ହିନ୍ଦୀ ବା ଓଡ଼ିଆରେ ଲେଖନ୍ତୁ/କୁହନ୍ତୁ।',
      buyerSub: 'ଆବଶ୍ୟକତା ଲେଖନ୍ତୁ, କିମ୍ବା ଇଂରାଜୀ, ହିନ୍ଦୀ ବା ଓଡ଼ିଆରେ ଲେଖନ୍ତୁ/କୁହନ୍ତୁ।',
      aiBoxTitle: 'ବାର୍ତ୍ତା ବା କଥାରେ ପୂରଣ କରନ୍ତୁ',
      aiBoxHint: 'AI କେବଳ ଆପଣ ସ୍ପଷ୍ଟ ଭାବେ କହିଥିବା ତଥ୍ୟ ଭରିବ। ବାକି ଖାଲି ରହିବ।',
      aiPlaceholderFarmer: 'ଉଦାହରଣ: ୟୁନିଟ୍ ୧ ମଣ୍ଡିରେ 80 କିଗ୍ରା ଗ୍ରେଡ୍ A ଟମାଟୋ, ₹25/କିଗ୍ରା, ସକାଳ 8ରୁ 1ଟା ଉପଲବ୍ଧ, 3ଟା ସୁଦ୍ଧା ବିକ୍ରି।',
      aiPlaceholderBuyer: 'ଉଦାହରଣ: ସହିଦ ନଗରରେ 11ଟା ସୁଦ୍ଧା 50 କିଗ୍ରା ଗ୍ରେଡ୍ B ଟମାଟୋ ଦରକାର, ସର୍ବାଧିକ ₹26/କିଗ୍ରା।',
      sampleLabel: 'ଉଦାହରଣ ନିଅନ୍ତୁ',
      parseBtn: 'ବାର୍ତ୍ତାରୁ ଫର୍ମ ଭରନ୍ତୁ',
      parsingBtn: 'ପଢ଼ାଯାଉଛି...',
      micStart: 'କୁହନ୍ତୁ',
      micStop: 'ବନ୍ଦ କରନ୍ତୁ',
      micRecording: 'ଶୁଣାଯାଉଛି... ସରିଲେ ବନ୍ଦ କରନ୍ତୁ ଦବାନ୍ତୁ',
      micTranscribing: 'କଥା ଲେଖାଯାଉଛି...',
      aiOfflineNote: 'ଆପଣ ଅଫଲାଇନ୍ ଅଛନ୍ତି। ତଳେ ଫର୍ମ ପୂରଣ କରନ୍ତୁ; ଏହା ଫୋନ୍‌ରେ ସଞ୍ଚିତ ରହି ପରେ ସିଙ୍କ୍ ହେବ।',
      reviewNotice: 'ସେଭ୍ କରିବା ପୂର୍ବରୁ ସବୁ ତଥ୍ୟ ଯାଞ୍ଚ କରିନିଅନ୍ତୁ।',
      missingBannerTitle: 'ସେଭ୍ ପୂର୍ବରୁ ଏହି ଖାଲି ତଥ୍ୟ ପୂରଣ କରନ୍ତୁ:',
      nameLabelFarmer: 'ଚାଷୀଙ୍କ ନାମ',
      nameLabelBuyer: 'ଦୋକାନ ବା ରେଷ୍ଟୁରାଣ୍ଟ ନାମ',
      buyerTypeLabel: 'କ୍ରେତା ପ୍ରକାର',
      qtyLabel: 'ପରିମାଣ (କିଗ୍ରା)',
      zoneLabel: 'ବଜାର ସ୍ଥାନ',
      priceLabelFarmer: 'କିଗ୍ରା ପିଛା ଦର (₹)',
      priceLabelBuyer: 'ସର୍ବାଧିକ ଦର (₹/କିଗ୍ରା)',
      gradeLabelFarmer: 'ମାନ ଗ୍ରେଡ୍',
      gradeLabelBuyer: 'ସର୍ବନିମ୍ନ ଗ୍ରେଡ୍',
      gradeA: 'ଗ୍ରେଡ୍ A — ଟାଣ ଓ ତାଜା',
      gradeB: 'ଗ୍ରେଡ୍ B — ସାଧାରଣ ରୋଷେଇ ମାନ',
      gradeC: 'ଗ୍ରେଡ୍ C — ନରମ / ତୁରନ୍ତ ବ୍ୟବହାର',
      availFromLabel: 'ଉପଲବ୍ଧ (ଠାରୁ)',
      availUntilLabel: 'ଉପଲବ୍ଧ (ପର୍ଯ୍ୟନ୍ତ)',
      sellByLabel: 'ବିକ୍ରି ଶେଷ ସମୟ',
      neededByLabel: 'କେବେ ସୁଦ୍ଧା ଦରକାର',
      selectOption: 'ବାଛନ୍ତୁ...',
      saveSupplyBtn: 'ଯୋଗାଣ ସେଭ୍ କରନ୍ତୁ',
      saveDemandBtn: 'ଚାହିଦା ସେଭ୍ କରନ୍ତୁ',
      saveOfflineBtn: 'ଡିଭାଇସ୍‌ରେ ସେଭ୍ (ଅଫଲାଇନ୍)',
      savedOnlineToast: 'ତଥ୍ୟ ସେଭ୍ ହେଲା ଓ ମେଳ ଅପଡେଟ୍ ହେଲା।',
      savedOfflineToast: 'ଡିଭାଇସ୍‌ରେ ସଞ୍ଚିତ ହେଲା। ଅନଲାଇନ୍ ହେଲେ ସିଙ୍କ୍ ହେବ।',
      requiredFieldMsg: 'ଦୟାକରି ସମସ୍ତ ଆବଶ୍ୟକ ଘର ସଠିକ୍ ଭାବେ ପୂରଣ କରନ୍ତୁ।',
      timeOrderErr: 'ସମୟ ଯାଞ୍ଚ କରନ୍ତୁ: ଶେଷ ସମୟ ଆରମ୍ଭ ପରେ ହେବା ଦରକାର।',
      voiceError: 'କଥା ବୁଝାପଡ଼ିଲା ନାହିଁ। ଦୟାକରି ଟାଇପ୍ କରନ୍ତୁ ବା ଫର୍ମ ଭରନ୍ତୁ।',
    },
    matches: {
      title: 'ମେଳ ଓ ପିକଅପ୍',
      subtitle: 'ସମସ୍ତ ମେଳ ସାଧାରଣ କୋଡ୍ ସ୍କୋରିଂରେ ହୁଏ — AI ମଡେଲ୍‌ରେ ନୁହେଁ।',
      recalculateBtn: 'ପୁନଃ ମେଳ କରନ୍ତୁ',
      emptyTitle: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ମେଳ ନାହିଁ',
      emptyBody: 'ଯୋଗାଣ ଓ ଚାହିଦା ଯୋଡ଼ି ମେଳ ଚଲାନ୍ତୁ।',
      statusProposed: 'ପ୍ରସ୍ତାବିତ',
      statusFarmerConfirmed: 'ଚାଷୀ ନିଶ୍ଚିତ କଲେ',
      statusBuyerConfirmed: 'କ୍ରେତା ନିଶ୍ଚିତ କଲେ',
      statusBothConfirmed: 'ଉଭୟ ନିଶ୍ଚିତ · ପିକଅପ୍ ସ୍ଥିର',
      statusPickupDone: 'ପିକଅପ୍ ସମ୍ପୂର୍ଣ୍ଣ',
      statusDeclined: 'ପ୍ରତ୍ୟାଖ୍ୟାନ',
      statusReconfirm: 'ପରିମାଣ ବଦଳିଲା · ପୁନଃ ନିଶ୍ଚିତ କରନ୍ତୁ',
      pickupSlotLabel: 'ପିକଅପ୍ ସମୟ',
      reasonLabel: 'ମେଳର କାରଣ',
      scoreLabel: 'ସ୍କୋର',
      distanceScore: 'ଦୂରତା',
      priceScore: 'ଦର',
      urgencyScore: 'ଜରୁରୀ ବିକ୍ରି',
      confirmAsFarmer: 'ଚାଷୀ ନିଶ୍ଚିତ',
      confirmAsBuyer: 'କ୍ରେତା ନିଶ୍ଚିତ',
      reconfirmBtn: 'ନୂଆ ପରିମାଣ ନିଶ୍ଚିତ',
      markPickupDone: 'ପିକଅପ୍ ସମ୍ପୂର୍ଣ୍ଣ କରନ୍ତୁ',
      declineBtn: 'ପ୍ରତ୍ୟାଖ୍ୟାନ',
      declineReleaseNote: 'ମେଳ ପ୍ରତ୍ୟାଖ୍ୟାନ ହେଲା। ପରିମାଣ ମୁକ୍ତ କରି ପରବର୍ତ୍ତୀ କ୍ରେତା ଦିଆଗଲା।',
      rejectedTitle: 'ବାଦ୍ ପଡ଼ିଥିବା ଯୋଡ଼ି ଯାଞ୍ଚ',
      rejectedToggleShow: 'ବାଦ୍ ଯୋଡ଼ି ଦେଖାନ୍ତୁ',
      rejectedToggleHide: 'ଲୁଚାନ୍ତୁ',
      rejectedEmpty: 'କୌଣସି ଯୋଡ଼ି ବାଦ୍ ପଡ଼ିନାହିଁ।',
      filterAll: 'ସବୁ',
      filterOpen: 'ଖୋଲା',
      filterDone: 'ସମ୍ପୂର୍ଣ୍ଣ',
      filterDeclined: 'ପ୍ରତ୍ୟାଖ୍ୟାନ',
      completeRuleNote: 'ଉଭୟ ପକ୍ଷ ନିଶ୍ଚିତ କଲେ ଓ ପିକଅପ୍ ସମ୍ପୂର୍ଣ୍ଣ ଚିହ୍ନିତ ହେଲେ ହିଁ ମେଳ ସମ୍ପୂର୍ଣ୍ଣ ହେବ।',
    },
    eval: {
      title: 'ମୂଲ୍ୟାଙ୍କନ ପରିସ୍ଥିତି',
      subtitle: '5ଟି ପୂର୍ବ-ଲୋଡ୍ ପରିସ୍ଥିତିରେ FreshMatch ଓ ସାଧାରଣ ବେସଲାଇନ୍‌ର ତୁଳନା। ସମସ୍ତ ସଂଖ୍ୟା ଡାଟାରୁ ହିସାବ ହୁଏ।',
      runAllBtn: 'ସବୁ 5ଟି ଚଲାନ୍ତୁ',
      freshmatchLabel: 'FreshMatch',
      baselineLabel: 'ବେସଲାଇନ୍ (ପ୍ରଥମେ ଆସ, ପାଖ କ୍ରେତା)',
      baselineExplain: 'ଆସିବା କ୍ରମରେ ସବୁଠୁ ପାଖ ଯୋଗ୍ୟ କ୍ରେତାକୁ ଦିଏ — ଶୀଘ୍ର ନଷ୍ଟ ହେବା ବା ଦର ସଞ୍ଚୟ ଦେଖେନାହିଁ।',
      definitionsTitle: 'ପ୍ରତିଟି ମାପର ଅର୍ଥ',
      defUnsoldTitle: 'ଅବିକ୍ରିତ କିଗ୍ରା',
      defUnsoldBody: 'କୌଣସି କ୍ରେତା ସହ ମେଳ ନହୋଇଥିବା ମୋଟ ଟମାଟୋ (ପୁନଃ ଯାଞ୍ଚ ଓ ସମୟ ଶେଷ ଷ୍ଟକ୍ ସହ)।',
      defQualityTitle: 'ମେଳ ମାନ (0–100)',
      defQualityBody: 'ସମାନ ସୂତ୍ରରେ ହିସାବ: 35% କମ୍ ଦୂରତା, 30% ଦର ସଞ୍ଚୟ, 35% ଶୀଘ୍ର ନଷ୍ଟ ହେଉଥିବା ଟମାଟୋ ରକ୍ଷା।',
      defTimeTitle: 'ମେଳ ସମୟ',
      defTimeBody: '50 ଥର ଚଲାଇ ମପାଯାଇଥିବା ପ୍ରକୃତ ସମୟ (ms) ଓ ପିକଅପ୍ ସ୍ଲଟ୍ ପର୍ଯ୍ୟନ୍ତ ହାରାହାରି ମିନିଟ୍।',
      defUrgentTitle: 'ଜରୁରୀ ଷ୍ଟକ୍ ରକ୍ଷା',
      defUrgentBody: '3.5 ଘଣ୍ଟା ମଧ୍ୟରେ ନଷ୍ଟ ହେଉଥିବା ସକ୍ରିୟ ଯୋଗାଣର କେତେ % ମେଳ ହେଲା।',
      scenarios: {
        normal: { name: 'ସାଧାରଣ ଦିନ', summary: 'ସନ୍ତୁଳିତ ଯୋଗାଣ ଓ ଚାହିଦା।' },
        oversupply: { name: 'ଅଧିକ ଯୋଗାଣ', summary: 'ଚାହିଦାରୁ ଅଧିକ ଟମାଟୋ; ଜରୁରୀ ଲଟ୍ ପରେ ଆସେ।' },
        stale: { name: 'ପୁରୁଣା ଲିଷ୍ଟିଂ', summary: '4 ଘଣ୍ଟାରୁ ଅଧିକ ସମୟ ଧରି ନିଶ୍ଚିତ ହୋଇନଥିବା 2ଟି ଲିଷ୍ଟିଂ ଅଟକି ରହିଛି।' },
        reduced_qty: { name: 'କମିଥିବା ପରିମାଣ', summary: '180 କିଗ୍ରାରୁ 60 କିଗ୍ରାକୁ କମିଲା; ପୁନଃ ମେଳ ଓ ନିଶ୍ଚିତକରଣ।' },
        declined: { name: 'ପ୍ରତ୍ୟାଖ୍ୟାନ ମେଳ', summary: 'ପ୍ରଥମ କ୍ରେତା ମନା କଲେ, ପରବର୍ତ୍ତୀ କ୍ରେତାକୁ ପରିମାଣ ମିଳିଲା।' },
      },
      colUnsold: 'ଅବିକ୍ରିତ କିଗ୍ରା',
      colQuality: 'ମାନ ସ୍କୋର',
      colComputeMs: 'ସମୟ (ms)',
      colUrgent: 'ଜରୁରୀ ରକ୍ଷା %',
      colAvgDist: 'ହାରାହାରି ଦୂରତା',
      colSavings: 'ହାରାହାରି ସଞ୍ଚୟ',
      colPartial: 'ଆଂଶିକ ମେଳ',
      colStaleHeld: 'ଅଟକିଥିବା କିଗ୍ରା',
      inspectTitle: 'ବଣ୍ଟନ ଦେଖନ୍ତୁ',
      honestyNote: 'କୌଣସି ଫଳାଫଳ ପୂର୍ବରୁ ସ୍ଥିର ହୋଇନାହିଁ; ସବୁ ଡାଟାରୁ ହିସାବ ହୁଏ।',
    },
    about: {
      title: 'FreshMatch ବିଷୟରେ',
      subtitle: 'ସ୍ଥାନୀୟ ଟମାଟୋ ଚାଷୀଙ୍କୁ ପାଖ କିରାନା ଦୋକାନ ଓ ରେଷ୍ଟୁରାଣ୍ଟ ସହ ଶୀଘ୍ର ଯୋଡ଼ିବାର ଅଫଲାଇନ୍-ସହାୟକ ଆପ୍।',
      howTitle: 'କିପରି ବ୍ୟବହାର କରିବେ',
      howSteps: [
        { title: '1. ଭୂମିକା ଓ ଭାଷା ବାଛନ୍ତୁ', body: 'ଲଗଇନ୍ ବିନା ଚାଷୀ/କ୍ରେତା ଓ ଇଂରାଜୀ/ହିନ୍ଦୀ/ଓଡ଼ିଆ ବାଛନ୍ତୁ।' },
        { title: '2. ଯୋଗାଣ ବା ଚାହିଦା ଯୋଡ଼ନ୍ତୁ', body: 'ଫର୍ମ ପୂରଣ କରନ୍ତୁ ବା କଥା/ବାର୍ତ୍ତା ଦିଅନ୍ତୁ। AI କେବଳ କହିଥିବା ତଥ୍ୟ ଭରିବ।' },
        { title: '3. ମେଳ ଦେଖନ୍ତୁ', body: 'ସାଧାରଣ କୋଡ୍ ଅବୈଧ ଯୋଡ଼ି ବାଦ୍ ଦେଇ ଦୂରତା, ଦର ଓ ସମୟ ଅନୁସାରେ ସ୍କୋର କରେ।' },
        { title: '4. ନିଶ୍ଚିତ ଓ ପିକଅପ୍', body: 'ଉଭୟ ନିଶ୍ଚିତ କଲେ ପିକଅପ୍ ସମୟ ମିଳେ ଓ ସଂଗ୍ରହ ପରେ ସମ୍ପୂର୍ଣ୍ଣ ଚିହ୍ନିତ ହୁଏ।' },
      ],
      modelsTitle: 'ମଡେଲ୍, ଡାଟା ଓ ଉପକରଣ',
      modelsItems: [
        { label: 'ବାର୍ତ୍ତା ବୁଝିବା (AI)', value: 'ସର୍ଭରରେ Gemini (gemini-helium) କେବଳ ବାର୍ତ୍ତାରୁ ଫର୍ମ ତଥ୍ୟ କାଢ଼ିବାକୁ।' },
        { label: 'କଥା ଲେଖା (AI)', value: 'ସର୍ଭରରେ Gemini (gemini-3.5-transcribe) ଓ ବ୍ରାଉଜର୍ SpeechRecognition।' },
        { label: 'ମେଳ ଇଞ୍ଜିନ୍', value: 'ସାଧାରଣ TypeScript କୋଡ୍ — କୌଣସି AI ମଡେଲ୍ ଦର ବା କ୍ରମ ଠିକ୍ କରେନାହିଁ।' },
        { label: 'ଡାଟା', value: '100% କାଳ୍ପନିକ (ସିନ୍ଥେଟିକ୍) ସ୍ଥାନୀୟ ଟମାଟୋ ବଜାର ତଥ୍ୟ।' },
        { label: 'ଅଫଲାଇନ୍ ସଞ୍ଚୟ', value: 'localStorage ଓ ସର୍ଭିସ୍ ୱର୍କର୍ କ୍ୟାଶ୍ ସହ /api/sync।' },
        { label: 'API କି ସୁରକ୍ଷା', value: 'GEMINI_API_KEY କେବଳ ସର୍ଭରରେ ରହେ, ଫ୍ରଣ୍ଟଏଣ୍ଡରେ ନୁହେଁ।' },
      ],
      dataTitle: 'କାଳ୍ପନିକ ଡାଟା ସୂଚନା',
      dataBody: 'ଏହି ଆପ୍‌ରେ ଥିବା ସମସ୍ତ ନାମ, ପରିମାଣ, ସ୍ଥାନ ଓ ଦର ପରୀକ୍ଷା ପାଇଁ ତିଆରି କାଳ୍ପନିକ ତଥ୍ୟ।',
      limitsTitle: 'ବର୍ତ୍ତମାନର ସୀମା',
      limitsItems: [
        'କେବଳ ଗୋଟିଏ ଫସଲ (ଟମାଟୋ) ଓ ଆନୁମାନିକ ସଡ଼କ ଦୂରତା।',
        'କାଳ୍ପନିକ ପିକଅପ୍ ସ୍ଲଟ୍; ପ୍ରକୃତ ପେମେଣ୍ଟ, SMS ବା ଲଗଇନ୍ ନାହିଁ।',
        'କୋଲ୍ଡ-ଚେନ୍ ସେନ୍ସର୍ ନାହିଁ; ବିକ୍ରି ସମୟ ଚାଷୀ ନିଜେ ଦିଅନ୍ତି।',
        'AI ବାର୍ତ୍ତା ପଢ଼ିବାକୁ ଇଣ୍ଟରନେଟ୍ ଦରକାର; ଅଫଲାଇନ୍‌ରେ ଫର୍ମ କାମ କରେ।',
      ],
    },
  },
};

export const SAMPLE_MESSAGES: Record<Language, Record<'farmer' | 'buyer', string[]>> = {
  en: {
    farmer: [
      '80 kg Grade A tomatoes at Unit 1 Mandi, ₹25 per kg, available 08:30 to 13:00, sell by 15:00.',
      'Have 55 kg Grade B tomatoes near Old Town for ₹21/kg.',
    ],
    buyer: [
      'Need 50 kg Grade B tomatoes in Saheed Nagar by 11:30, max ₹26 per kg.',
      'Looking for 35 kg Grade A tomatoes at Jaydev Vihar restaurant.',
    ],
  },
  hi: {
    farmer: [
      'यूनिट 1 मंडी में 80 किलो ग्रेड A टमाटर, ₹25 प्रति किलो, 08:30 से 13:00 तक उपलब्ध, 15:00 तक बेचना है।',
      'ओल्ड टाउन में 45 किलो ग्रेड B टमाटर ₹20 प्रति किलो।',
    ],
    buyer: [
      'शहीद नगर में 11:30 बजे तक 50 किलो ग्रेड B टमाटर चाहिए, अधिकतम ₹26 प्रति किलो।',
      'जयदेव विहार रेस्तरां के लिए 40 किलो ग्रेड A टमाटर चाहिए।',
    ],
  },
  or: {
    farmer: [
      'ୟୁନିଟ୍ ୧ ମଣ୍ଡିରେ 80 କିଗ୍ରା ଗ୍ରେଡ୍ A ଟମାଟୋ, ₹25/କିଗ୍ରା, 08:30 ରୁ 13:00 ଉପଲବ୍ଧ, 15:00 ସୁଦ୍ଧା ବିକ୍ରି।',
      'ପୁରୁଣା ଭୁବନେଶ୍ୱରରେ 50 କିଗ୍ରା ଗ୍ରେଡ୍ B ଟମାଟୋ ₹22/କିଗ୍ରା।',
    ],
    buyer: [
      'ସହିଦ ନଗରରେ 11:30 ସୁଦ୍ଧା 50 କିଗ୍ରା ଗ୍ରେଡ୍ B ଟମାଟୋ ଦରକାର, ସର୍ବାଧିକ ₹26/କିଗ୍ରା।',
      'ଜୟଦେବ ବିହାର ରେଷ୍ଟୁରାଣ୍ଟ ପାଇଁ 40 କିଗ୍ରା ଗ୍ରେଡ୍ A ଟମାଟୋ ଦରକାର।',
    ],
  },
};
