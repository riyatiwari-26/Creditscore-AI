import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts'
import {
  ArrowRight, BarChart3, Calculator, CheckCircle2, ChevronRight, Languages,
  LockKeyhole, LogOut, Menu, MessageCircle, Send, ShieldCheck, Sparkles,
  TrendingUp, User, Users, X, Zap
} from 'lucide-react'
import jsPDF from 'jspdf'
import './App.css'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const translations = {
  hi: {
    tagline: 'ऋण इतिहास से आगे, वित्तीय समावेशन की ओर।',
    heroTitle: 'आपकी वित्तीय संभावना का भी है एक स्कोर।',
    heroText: 'पारंपरिक क्रेडिट हिस्ट्री के बिना भी AI-संचालित वैकल्पिक वित्तीय अंतर्दृष्टि के साथ अपनी प्रोफाइल बनाएं।',
    getStarted: 'शुरू करें', explore: 'यह कैसे काम करता है', dashboard: 'डैशबॉर्ड',
    profile: 'वित्तीय प्रोफाइल', calculator: 'EMI कैलकुलेटर', history: 'इतिहास',
    login: 'लॉगिन', register: 'पंजीकरण', logout: 'लॉगआउट', admin: 'एडमिन',
    howItWorks: 'यह कैसे काम करता है', about: 'हमारे बारे में',
    privacyFirst: 'गोपनीयता प्राथमिकता', secureAssessment: 'सुरक्षित आकलन', noCibil: 'CIBIL आवश्यक नहीं',
    alternativeReadiness: 'वैकल्पिक तैयारी', live: 'लाइव', scorePotential: 'स्कोर की संभावना',
    readinessScale: 'तैयारी पैमाना', transparentFactors: 'पारदर्शी कारण', inclusiveAccess: 'सामावेशी सुविधा',
    educationalUse: 'विश्वसनीय जानकारी', smartAssessment: 'स्मार्ट वित्तीय आकलन',
    capabilityTitle: 'अपनी वित्तीय क्षमता स्पष्ट रूप से देखें।',
    alternativeScore: 'वैकल्पिक क्रेडिट स्कोर', alternativeScoreText: 'आय, बचत, खर्च और देनदारियों से वित्तीय तैयारी समझें।',
    privateTitle: 'डिज़ाइन में निजी', privateText: 'आपकी वित्तीय जानकारी सहमति से सुरक्षित प्रमाणीकरण के साथ प्रोसेस होती है।',
    aiTitle: 'AI स्पष्टीकरण', aiText: 'अपने स्कोर को बढ़ाने या सीमित करने वाले कारण स्पष्ट सिफारिशों के साथ देखें।',
    learnMore: 'और जानें',
    simpleTransparent: 'सरल और पारदर्शी',
    mission: 'हमारा मिशन',
    missionTitle: 'पारंपरिक क्रेडिट हिस्ट्री से परे वित्तीय समावेशन।',
    missionText: 'CreditScore-AI वैकल्पिक संकेतकों से आपकी वित्तीय तैयारी को स्पष्ट, सुलभ और उपयोगी रूप में प्रस्तुत करता है। यह विश्लेषण निर्णय सहयोग के लिए है; अंतिम लोन निर्णय संबंधित वित्तीय संस्थान पर निर्भर करता है।',
    createAccount: 'अपना अकाउंट बनाएं', welcomeBack: 'वापसी पर स्वागत है',
    registerText: 'अपनी वित्तीय प्रोफाइल बनाना शुरू करें।', loginText: 'अपने CreditScore-AI डैशबॉर्ड तक पहुंचें।',
    fullName: 'पूरा नाम', email: 'ईमेल', mobile: 'मोबाइल नंबर', password: 'पासवर्ड',
    confirmPassword: 'पासवर्ड की पुष्टि करें', consentText: 'इस वित्तीय आकलन और सिफारिशों के लिए अपनी जानकारी के उपयोग की सहमति देता हूं।',
    pleaseWait: 'कृपया प्रतीक्षा करें...', createAccountButton: 'अकाउंट बनाएं', loginButton: 'लॉगिन',
    alreadyAccount: 'पहले से अकाउंट है?', newHere: 'CreditScore-AI पर नए हैं?',
    passwordsMismatch: 'पासवर्ड मेल नहीं खाते', consentRequired: 'सहमति आवश्यक है',
    assessing: 'आकलन हो रहा है...', generateAssessment: 'आकलन तैयार करें',
    financialProfile: 'वित्तीय प्रोफाइल', tellFinances: 'अपनी वित्तीय स्थिति बताएं',
    profileText: 'यह जानकारी आपकी वित्तीय तैयारी और लोन क्षमता का स्पष्ट, व्यक्तिगत प्रोफाइल तैयार करने में मदद करती है।',
    income: 'आय', monthlyIncome: 'मासिक आय (₹)', takeHome: 'कर के बाद कुल आय',
    employmentType: 'रोजगार का प्रकार', employmentDuration: 'रोजगार अवधि (महीने)',
    monthlyFinances: 'मासिक वित्त', essentialExpenses: 'अनिवार्य मासिक खर्च (₹)',
    monthlySavings: 'मासिक बचत (₹)', existingLoan: 'मौजूदा लोन मूलधन (₹)',
    existingEmi: 'मौजूदा मासिक EMI (₹)', otherObligations: 'अन्य देनदारियां (₹)',
    emergencySavings: 'आपातकालीन बचत (₹)', stability: 'स्थिरता',
    incomeStability: 'आय की स्थिरता', incomeConsistency: 'आय की निरंतरता',
    repaymentHistory: 'वैकल्पिक पुनर्भुगतान इतिहास', requestedLoan: 'अनुरोधित लोन',
    loanAmount: 'लोन राशि (₹)', tenure: 'अवधि (वर्ष)', annualRate: 'अनुमानित वार्षिक ब्याज (%)',
    indicativeRate: 'लेंडर की अनुमानित दर दर्ज करें', supportingDocuments: 'सहायक दस्तावेज',
    incomeProof: 'आय प्रमाण', bankStatement: 'बैंक विवरण', expenseStatement: 'खर्च विवरण',
    obligationProof: 'लोन दायित्व प्रमाण', identityDocument: 'पहचान पत्र', savingsProof: 'बचत प्रमाण',
    uploadedDocuments: 'अपलोड किए गए दस्तावेज', privacyTitle: 'आपकी गोपनीयता महत्वपूर्ण है',
    privacyText: 'केवल वही डेटा साझा करें जिसे साझा करना आप चाहते हैं। स्कोरिंग के लिए संरक्षित विशेषताएं एकत्र नहीं की जातीं।',
    secureProcessing: 'सुरक्षित प्रोसेसिंग', consentRequiredList: 'सहमति आवश्यक', noCibilRequired: 'CIBIL आवश्यक नहीं',
    assessmentReport: 'आकलन रिपोर्ट', yourReadiness: 'आपकी वित्तीय तैयारी',
    downloadPdf: 'PDF डाउनलोड करें', monthlySnapshot: 'मासिक वित्तीय सारांश',
    incomeLabel: 'आय', expensesLabel: 'खर्च', savingsLabel: 'बचत',
    positiveFactors: 'सकारात्मक कारक', improvementAreas: 'सुधार के क्षेत्र',
    loanReadiness: 'लोन तैयारी', estimatedEmi: 'अनुमानित मासिक EMI',
    educationalOnly: 'वित्तीय मार्गदर्शन।', disclaimer: 'यह परिणाम वैकल्पिक वित्तीय संकेतक है; लोन स्वीकृति संस्थान की नीतियों और सत्यापन पर निर्भर करती है।',
    noAssessment: 'अभी कोई आकलन नहीं', createProfile: 'अपनी प्रोफाइल बनाएं',
    planResponsibly: 'जिम्मेदारी से योजना बनाएं', emiCalculator: 'लोन EMI कैलकुलेटर',
    loanAmountShort: 'लोन राशि (₹)', annualInterest: 'वार्षिक ब्याज दर (%)',
    monthlyIncomeShort: 'मासिक आय (₹)', totalInterest: 'कुल ब्याज', totalRepayment: 'कुल पुनर्भुगतान',
    withinIncome: 'अनुमानित बची हुई आय के भीतर', smallerLoan: 'कम लोन या लंबी अवधि आवश्यक हो सकती है',
    borrowerDashboard: 'उधारकर्ता डैशबॉर्ड', welcomeDashboard: 'वापसी पर स्वागत है', updateProfile: 'प्रोफाइल अपडेट करें',
    latestScore: 'नवीनतम वैकल्पिक स्कोर', outOf: '1000 में से', repaymentRisk: 'पुनर्भुगतान जोखिम',
    estimated: 'अनुमानित, गारंटी नहीं', currentProfile: 'वर्तमान प्रोफाइल',
    profileCompletion: 'प्रोफाइल पूर्णता', ready: 'आकलन के लिए तैयार', completeDetails: 'बाकी विवरण पूरा करें',
    readinessTrend: 'तैयारी का ट्रेंड', quickActions: 'त्वरित कार्य',
    updateInformation: 'अपनी जानकारी अपडेट करें', planRepayments: 'लोन पुनर्भुगतान की योजना बनाएं',
    reviewResults: 'पिछले परिणाम देखें', yourProgress: 'आपकी प्रगति', assessmentHistory: 'आकलन इतिहास',
    date: 'तारीख', score: 'स्कोर', category: 'श्रेणी', risk: 'जोखिम', noAssessments: 'कोई आकलन नहीं मिला।',
    administration: 'प्रबंधन', platformOverview: 'प्लेटफॉर्म सारांश', registeredUsers: 'पंजीकृत उपयोगकर्ता',
    assessments: 'आकलन', averageScore: 'औसत स्कोर', systemStatus: 'सिस्टम स्थिति',
    environment: 'पर्यावरण', mlModel: 'ML मॉडल', loadingAdmin: 'एडमिन डैशबॉर्ड लोड हो रहा है...',
    menu: 'मेन्यू',
  },
  en: {
    tagline: 'Beyond Credit History, Towards Financial Inclusion.',
    heroTitle: 'Your Financial Potential Deserves a Score.',
    heroText: 'Build your alternative credit profile with AI-powered financial insights, even without traditional credit history.',
    getStarted: 'Get Started', explore: 'Explore How It Works', dashboard: 'Dashboard',
    profile: 'Financial Profile', calculator: 'EMI Calculator', history: 'History',
    login: 'Login', register: 'Register', logout: 'Logout', admin: 'Admin',
    howItWorks: 'How It Works', about: 'About',
    privacyFirst: 'Privacy-first', secureAssessment: 'Secure assessment', noCibil: 'No CIBIL required',
    alternativeReadiness: 'Alternative readiness', live: 'Live', scorePotential: 'score potential',
    readinessScale: 'Readiness scale', transparentFactors: 'Transparent factors', inclusiveAccess: 'Inclusive access',
    educationalUse: 'Reliable insights', smartAssessment: 'Smart financial assessment',
    capabilityTitle: 'See your financial capability clearly.',
    alternativeScore: 'Alternative Credit Score', alternativeScoreText: 'Understand financial readiness using income, savings, expenses and obligations.',
    privateTitle: 'Private by Design', privateText: 'Your financial data is processed with consent and protected with secure authentication.',
    aiTitle: 'AI Explanations', aiText: 'See which factors help or limit your score with clear, practical recommendations.',
    learnMore: 'Learn more',
    simpleTransparent: 'Simple & transparent',
    mission: 'Our mission',
    missionTitle: 'Financial inclusion beyond traditional credit history.',
    missionText: 'CreditScore-AI presents your financial readiness clearly and accessibly using alternative indicators. This analysis supports informed decisions; the final lending decision remains with the financial institution.',
    createAccount: 'Create your account', welcomeBack: 'Welcome back',
    registerText: 'Start building your financial profile.', loginText: 'Access your CreditScore-AI dashboard.',
    fullName: 'Full name', email: 'Email', mobile: 'Mobile number', password: 'Password',
    confirmPassword: 'Confirm password', consentText: 'I consent to using my financial information for this assessment and recommendations.',
    pleaseWait: 'Please wait...', createAccountButton: 'Create account', loginButton: 'Login',
    alreadyAccount: 'Already have an account?', newHere: 'New to CreditScore-AI?',
    passwordsMismatch: 'Passwords do not match', consentRequired: 'Consent is required',
    assessing: 'Assessing...', generateAssessment: 'Generate assessment',
    financialProfile: 'Financial profile', tellFinances: 'Tell us about your finances',
    profileText: 'This information helps create a clear, personalized profile of your financial readiness and loan capacity.',
    income: 'Income', monthlyIncome: 'Monthly income (₹)', takeHome: 'Take-home income after taxes',
    employmentType: 'Employment type', employmentDuration: 'Employment duration (months)',
    monthlyFinances: 'Monthly finances', essentialExpenses: 'Essential monthly expenses (₹)',
    monthlySavings: 'Monthly savings (₹)', existingLoan: 'Existing loan principal (₹)',
    existingEmi: 'Existing monthly EMI (₹)', otherObligations: 'Other obligations (₹)',
    emergencySavings: 'Emergency savings (₹)', stability: 'Stability',
    incomeStability: 'Income stability', incomeConsistency: 'Income consistency',
    repaymentHistory: 'Optional repayment history', requestedLoan: 'Requested loan',
    loanAmount: 'Loan amount (₹)', tenure: 'Tenure (years)', annualRate: 'Estimated annual interest (%)',
    indicativeRate: 'Enter an indicative lender rate', supportingDocuments: 'Supporting documents',
    incomeProof: 'Income proof', bankStatement: 'Bank statement', expenseStatement: 'Expense statement',
    obligationProof: 'Loan obligation proof', identityDocument: 'Identity document', savingsProof: 'Savings proof',
    uploadedDocuments: 'Uploaded documents', privacyTitle: 'Your privacy matters',
    privacyText: 'Only use data you are comfortable sharing. We do not collect protected characteristics for scoring.',
    secureProcessing: 'Secure processing', consentRequiredList: 'Consent required', noCibilRequired: 'No CIBIL required',
    assessmentReport: 'Assessment report', yourReadiness: 'Your financial readiness',
    downloadPdf: 'Download PDF', monthlySnapshot: 'Monthly financial snapshot',
    incomeLabel: 'Income', expensesLabel: 'Expenses', savingsLabel: 'Savings',
    positiveFactors: 'Positive factors', improvementAreas: 'Areas for improvement',
    loanReadiness: 'Loan readiness', estimatedEmi: 'Estimated monthly EMI',
    educationalOnly: 'Financial guidance.', disclaimer: 'This result is an alternative financial indicator; loan approval depends on institutional policies and verification.',
    noAssessment: 'No assessment yet', createProfile: 'Create your profile',
    planResponsibly: 'Plan responsibly', emiCalculator: 'Loan EMI calculator',
    loanAmountShort: 'Loan amount (₹)', annualInterest: 'Annual interest rate (%)',
    monthlyIncomeShort: 'Monthly income (₹)', totalInterest: 'Total interest', totalRepayment: 'Total repayment',
    withinIncome: 'Within estimated disposable income', smallerLoan: 'May need a smaller loan or longer tenure',
    borrowerDashboard: 'Borrower dashboard', welcomeDashboard: 'Welcome back', updateProfile: 'Update profile',
    latestScore: 'Latest alternative score', outOf: 'Out of 1000', repaymentRisk: 'Repayment risk',
    estimated: 'Estimated, not guaranteed', currentProfile: 'Current profile',
    profileCompletion: 'Profile completion', ready: 'Ready for assessment', completeDetails: 'Complete remaining details',
    readinessTrend: 'Readiness trend', quickActions: 'Quick actions',
    updateInformation: 'Update your information', planRepayments: 'Plan loan repayments',
    reviewResults: 'Review previous results', yourProgress: 'Your progress', assessmentHistory: 'Assessment history',
    date: 'Date', score: 'Score', category: 'Category', risk: 'Risk', noAssessments: 'No assessments found.',
    administration: 'Administration', platformOverview: 'Platform overview', registeredUsers: 'Registered users',
    assessments: 'Assessments', averageScore: 'Average score', systemStatus: 'System status',
    environment: 'Environment', mlModel: 'ML model', loadingAdmin: 'Loading admin dashboard...',
    menu: 'Menu',
  }
}

function translateText(text, lang) {
  if (lang !== 'hi' || !text) return text
  const map = {
    'Strong Financial Readiness': 'मजबूत वित्तीय तैयारी',
    'Good Financial Readiness': 'अच्छी वित्तीय तैयारी',
    'Moderate Financial Readiness': 'मध्यम वित्तीय तैयारी',
    'Needs Improvement': 'सुधार आवश्यक',
    'Limited Financial Readiness': 'सीमित वित्तीय तैयारी',
    'Low': 'कम', 'Medium': 'मध्यम', 'High': 'उच्च',
    'Low-Medium': 'कम-मध्यम',
    'Likely eligible': 'संभावित रूप से पात्र',
    'Needs review': 'समीक्षा आवश्यक',
    'Low readiness': 'कम तैयारी',
    'Not requested': 'अनुरोध नहीं किया गया',
    'Strong monthly savings ratio': 'मजबूत मासिक बचत अनुपात',
    'Healthy monthly savings': 'स्वस्थ मासिक बचत',
    'Increase monthly savings toward at least 10% of income': 'मासिक बचत को आय के कम से कम 10% तक बढ़ाएं',
    'Add a verifiable income source': 'सत्यापन योग्य आय स्रोत जोड़ें',
    'Manageable existing debt obligations': 'प्रबंधनीय मौजूदा ऋण दायित्व',
    'Reduce existing EMI and other obligations': 'मौजूदा EMI और अन्य देनदारियां कम करें',
    'Emergency fund covers 3+ months of income': 'आपातकालीन फंड 3+ महीने की आय को कवर करता है',
    'An emergency fund is being maintained': 'आपातकालीन फंड बनाए रखा जा रहा है',
    'Build an emergency fund covering several months': 'कई महीनों के खर्च को कवर करने वाला आपातकालीन फंड बनाएं',
    'Stable or consistent income profile': 'स्थिर या निरंतर आय प्रोफाइल',
    'Build a record of consistent income': 'निरंतर आय का रिकॉर्ड बनाएं',
    'Positive optional repayment history': 'सकारात्मक वैकल्पिक पुनर्भुगतान इतिहास',
    'No CIBIL or repayment history is not treated as negative evidence': 'CIBIL या पुनर्भुगतान इतिहास की अनुपस्थिति को नकारात्मक प्रमाण नहीं माना जाता',
    'The estimated profile has sufficient residual income and an acceptable obligation ratio.': 'अनुमानित प्रोफाइल में पर्याप्त बची हुई आय और स्वीकार्य देनदारी अनुपात है।',
    'A lender may consider the application after verifying income and repayment capacity.': 'आय और पुनर्भुगतान क्षमता सत्यापित होने पर लेंडर आवेदन पर विचार कर सकता है।',
    'The estimated loan EMI may be difficult to support based on current finances.': 'वर्तमान वित्तीय स्थिति में अनुमानित लोन EMI वहन करना कठिन हो सकता है।',
    'Add a requested loan amount to estimate eligibility.': 'पात्रता का अनुमान लगाने के लिए लोन राशि जोड़ें।',
  }
  return map[text] || text
}

function api(path, options = {}) {
  const token = localStorage.getItem('token')
  const isFormData = options.body instanceof FormData
  return fetch(`${API}${path}`, {
    ...options,
    headers: { ...(isFormData ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  }).then(async res => {
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.detail || 'Request failed')
    return data
  })
}

function Logo({ compact = false }) {
  return <Link className="logo" to="/">
    <span className="logo-mark"><TrendingUp size={18}/></span>
    {!compact && <span>CreditScore<span>-AI</span></span>}
  </Link>
}

function Navbar({ lang, setLang }) {
  const [open, setOpen] = useState(false)
  const token = localStorage.getItem('token')
  const t = translations[lang]
  const navigate = useNavigate()
  const logout = () => { localStorage.clear(); navigate('/') }
  return <header className="nav">
    <Logo/>
    <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'}>
      <Link to="/how-it-works">{t.howItWorks}</Link>
      <Link to="/about">{t.about}</Link>
      {token ? <>
        <Link to="/dashboard">{t.dashboard}</Link>
        <button className="text-button" onClick={logout}>{t.logout}</button>
      </> : <>
        <Link to="/login">{t.login}</Link>
        <Link className="nav-cta" to="/register">{t.register}</Link>
      </>}
      <button className="lang" onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')} title="Switch language">
        <Languages size={16}/> {lang === 'hi' ? 'हिंदी' : 'English'}
      </button>
    </nav>
  </header>
}

function PageShell({ children }) { return <main className="page-shell">{children}</main> }

function Home({ lang }) {
  const t = translations[lang]
  return <>
    <section className="hero-section">
      <div className="hero-copy">
        <div className="eyebrow"><Sparkles size={15}/> {lang === 'hi' ? 'AI-संचालित वित्तीय तैयारी' : 'AI-powered financial readiness'}</div>
        <h1>{t.heroTitle}</h1>
        <p>{t.heroText}</p>
        <div className="hero-actions">
          <Link className="primary-button" to="/register">{t.getStarted}<ArrowRight size={18}/></Link>
          <Link className="secondary-button" to="/how-it-works">{t.explore}</Link>
        </div>
        <div className="trust-row">
          <span><ShieldCheck size={17}/> {t.privacyFirst}</span>
          <span><LockKeyhole size={17}/> {t.secureAssessment}</span>
          <span><CheckCircle2 size={17}/> {t.noCibil}</span>
        </div>
      </div>
      <div className="hero-visual">
        <div className="glow"/>
        <div className="score-card">
          <div className="score-card-head"><span>{t.alternativeReadiness}</span><span className="live-dot">{t.live}</span></div>
          <div className="score-ring">
            <div><strong>742</strong><small>/1000</small></div>
          </div>
          <div className="score-status"><Zap size={16}/> {translateText('Good Financial Readiness', lang)}</div>
          <div className="mini-chart">
            {[42,58,51,68,62,78,74].map((v,i)=><span key={i} style={{height:`${v}%`}} />)}
          </div>
        </div>
        <div className="floating-stat"><TrendingUp size={20}/><div><strong>+18%</strong><span>{t.scorePotential}</span></div></div>
      </div>
    </section>
    <section className="stats-strip">
      <div><strong>0–1000</strong><span>{t.readinessScale}</span></div>
      <div><strong>100%</strong><span>{t.transparentFactors}</span></div>
      <div><strong>Hindi / English</strong><span>{t.inclusiveAccess}</span></div>
      <div><strong>{lang === 'hi' ? 'विश्वसनीय प्लेटफॉर्म' : 'Trusted platform'}</strong><span>{t.educationalUse}</span></div>
    </section>
    <section className="feature-section">
      <div className="section-heading"><span>{t.smartAssessment}</span><h2>{t.capabilityTitle}</h2></div>
      <div className="feature-grid">
        {[
          [BarChart3,t.alternativeScore,t.alternativeScoreText],
          [ShieldCheck,t.privateTitle,t.privateText],
          [Zap,t.aiTitle,t.aiText],
        ].map(([Icon,title,text]) => <article className="feature-card" key={title}>
          <div className="feature-icon"><Icon size={23}/></div><h3>{title}</h3><p>{text}</p><Link to="/how-it-works">{t.learnMore} <ChevronRight size={16}/></Link>
        </article>)}
      </div>
    </section>
  </>
}

function HowItWorks({ lang }) {
  const t = translations[lang]
  const steps = lang === 'hi'
    ? [['1','अपनी प्रोफाइल बनाएं','आय, खर्च, बचत और देनदारी की मूल जानकारी साझा करें।'],['2','सहमति की समीक्षा','अपनी जानकारी के सुरक्षित विश्लेषण की सहमति दें।'],['3','अपना वित्तीय स्कोर देखें','0–1000 तैयारी स्कोर और स्पष्ट कारण प्राप्त करें।'],['4','अपने लोन विकल्प सुधारें','व्यक्तिगत और व्यावहारिक वित्तीय सिफारिशें अपनाएं।']]
    : [['1','Build your profile','Share basic income, expenses, savings and obligation details.'],['2','Review consent','Choose to securely analyze your financial information.'],['3','View your financial score','Receive a 0–1000 readiness score and clear factors.'],['4','Improve your loan options','Follow personalized, practical financial recommendations.']]
  return <PageShell><div className="section-heading centered"><span>{t.simpleTransparent}</span><h2>{t.howItWorks}</h2></div>
    <div className="steps">
      {steps.map(([n,t,d]) =>
        <article key={n}><b>{n}</b><h3>{t}</h3><p>{d}</p></article>)}
    </div>
  </PageShell>
}
function About({ lang }) { const t=translations[lang]; return <PageShell><div className="content-card"><span className="eyebrow">{t.mission}</span><h1>{t.missionTitle}</h1><p>{t.missionText}</p></div></PageShell> }

function Auth({ mode, lang }) {
  const t=translations[lang]
  const [form,setForm] = useState({full_name:'',email:'',mobile:'',password:'',confirm_password:'',consent:false})
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const navigate=useNavigate()
  const submit=async(e)=>{
    e.preventDefault(); setError(''); setBusy(true)
    try{
      if(mode==='register'){
        if(form.password!==form.confirm_password) throw new Error(t.passwordsMismatch)
        if(!form.consent) throw new Error(t.consentRequired)
        await api('/auth/register',{method:'POST',body:JSON.stringify(form)})
        navigate('/login')
      }else{
        const data=await api('/auth/login',{method:'POST',body:JSON.stringify({email:form.email,password:form.password})})
        localStorage.setItem('token',data.access_token); localStorage.setItem('role',data.role)
        navigate(data.role==='admin'?'/admin':'/dashboard')
      }
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <PageShell><div className="auth-wrap"><div className="auth-card"><Logo/><h1>{mode==='register'?t.createAccount:t.welcomeBack}</h1><p>{mode==='register'?t.registerText:t.loginText}</p>
    {error&&<div className="form-error">{error}</div>}
    <form onSubmit={submit}>
      {mode==='register'&&<label>{t.fullName}<input required value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></label>}
      <label>{t.email}<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
      {mode==='register'&&<label>{t.mobile}<input required value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})}/></label>}
      <label>{t.password}<input type="password" required minLength={8} value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
      {mode==='register'&&<>
        <label>{t.confirmPassword}<input type="password" required value={form.confirm_password} onChange={e=>setForm({...form,confirm_password:e.target.value})}/></label>
        <label className="check"><input type="checkbox" checked={form.consent} onChange={e=>setForm({...form,consent:e.target.checked})}/><span>{t.consentText}</span></label>
      </>}
      <button className="primary-button full" disabled={busy}>{busy?t.pleaseWait:mode==='register'?t.createAccountButton:t.loginButton}<ArrowRight size={17}/></button>
    </form><p className="auth-switch">{mode==='register'?<><span>{t.alreadyAccount}</span> <Link to="/login">{t.loginButton}</Link></>:<><span>{t.newHere}</span> <Link to="/register">{t.createAccountButton}</Link></>}</p>
  </div></div></PageShell>
}

const profileDefaults={monthly_income:'',employment_type:'Salaried',employment_duration:'',income_stability:'Stable',monthly_expenses:'',monthly_savings:'',existing_loan:'',existing_emi:'',other_obligations:'',emergency_savings:'',income_consistency:'Consistent',repayment_history:'Good',requested_loan_amount:'',requested_tenure_years:'',requested_interest_rate:''}

function Profile({ onAssessed, lang }) {
  const t=translations[lang]
  const [form,setForm]=useState(profileDefaults); const [error,setError]=useState(''); const [busy,setBusy]=useState(false); const [documents,setDocuments]=useState([]); const navigate=useNavigate()
  useEffect(()=>{api('/borrower/profile').then(p=>p&&setForm({...profileDefaults,...Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v??'']))})).catch(()=>{})},[])
  useEffect(()=>{api('/borrower/documents').then(setDocuments).catch(()=>{})},[])
  const uploadDocument=async(document_type,file)=>{
    if(!file)return
    const body=new FormData()
    body.append('document_type',document_type)
    body.append('file',file)
    try{
      const uploaded=await api('/borrower/documents',{method:'POST',body})
      setDocuments(items=>[uploaded,...items])
    }catch(e){setError(e.message)}
  }
  const submit=async(e)=>{e.preventDefault();setBusy(true);setError('');
    try{
      const payload=Object.fromEntries(Object.entries(form).map(([k,v])=>[k,typeof v==='string'&&v!==''&&k!=='employment_type'&&k!=='income_stability'&&k!=='income_consistency'&&k!=='repayment_history' ? Number(v):v]))
      await api('/consent',{method:'POST',body:JSON.stringify({purpose:'alternative_credit_assessment',granted:true})})
      await api('/borrower/profile',{method:'POST',body:JSON.stringify(payload)})
      const result=await api('/assessment/score',{method:'POST',body:JSON.stringify(payload)})
      onAssessed(result); navigate('/report')
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  const field=(name,label,type='number',hint='')=> <label>{label}<input type={type} required value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})}/>{hint&&<small>{hint}</small>}</label>
  return <PageShell><div className="form-layout"><div className="form-main"><span className="eyebrow">{t.financialProfile}</span><h1>{t.tellFinances}</h1><p className="muted">{t.profileText}</p>
    {error&&<div className="form-error">{error}</div>}
    <form onSubmit={submit} className="profile-form">
      <fieldset><legend>{t.income}</legend>{field('monthly_income',t.monthlyIncome,'number',t.takeHome)}
        <label>{t.employmentType}<select value={form.employment_type} onChange={e=>setForm({...form,employment_type:e.target.value})}><option value="Salaried">{lang==='hi'?'वेतनभोगी':'Salaried'}</option><option value="Self-employed">{lang==='hi'?'स्वरोजगार':'Self-employed'}</option><option value="Freelancer">{lang==='hi'?'फ्रीलांसर':'Freelancer'}</option><option value="Student">{lang==='hi'?'छात्र':'Student'}</option></select></label>
        {field('employment_duration',t.employmentDuration)}
      </fieldset>
      <fieldset><legend>{t.monthlyFinances}</legend>{field('monthly_expenses',t.essentialExpenses)}{field('monthly_savings',t.monthlySavings)}{field('existing_loan',t.existingLoan)}{field('existing_emi',t.existingEmi)}{field('other_obligations',t.otherObligations)}{field('emergency_savings',t.emergencySavings)}
      </fieldset>
      <fieldset><legend>{t.stability}</legend>
        <label>{t.incomeStability}<select value={form.income_stability} onChange={e=>setForm({...form,income_stability:e.target.value})}><option value="Stable">{lang==='hi'?'स्थिर':'Stable'}</option><option value="Mostly stable">{lang==='hi'?'अधिकांशतः स्थिर':'Mostly stable'}</option><option value="Variable">{lang==='hi'?'परिवर्तनीय':'Variable'}</option></select></label>
        <label>{t.incomeConsistency}<select value={form.income_consistency} onChange={e=>setForm({...form,income_consistency:e.target.value})}><option value="Consistent">{lang==='hi'?'निरंतर':'Consistent'}</option><option value="Moderately consistent">{lang==='hi'?'मध्यम निरंतर':'Moderately consistent'}</option><option value="Inconsistent">{lang==='hi'?'अनियमित':'Inconsistent'}</option></select></label>
        <label>{t.repaymentHistory}<select value={form.repayment_history} onChange={e=>setForm({...form,repayment_history:e.target.value})}><option value="Good">{lang==='hi'?'अच्छा':'Good'}</option><option value="No history">{lang==='hi'?'कोई इतिहास नहीं':'No history'}</option><option value="Late occasionally">{lang==='hi'?'कभी-कभार देरी':'Late occasionally'}</option></select></label>
      </fieldset>
      <fieldset><legend>{t.requestedLoan}</legend>{field('requested_loan_amount',t.loanAmount)}{field('requested_tenure_years',t.tenure)}{field('requested_interest_rate',t.annualRate,'number',t.indicativeRate)}
      </fieldset>
      <fieldset className="document-fields"><legend>{t.supportingDocuments}</legend>
        <label>{t.incomeProof}<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>uploadDocument('income_proof',e.target.files[0])}/></label>
        <label>{t.bankStatement}<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>uploadDocument('bank_statement',e.target.files[0])}/></label>
        <label>{t.expenseStatement}<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>uploadDocument('expense_statement',e.target.files[0])}/></label>
        <label>{t.obligationProof}<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>uploadDocument('obligation_statement',e.target.files[0])}/></label>
        <label>{t.identityDocument}<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>uploadDocument('identity_document',e.target.files[0])}/></label>
        <label>{t.savingsProof}<input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>uploadDocument('savings_proof',e.target.files[0])}/></label>
        {documents.length>0&&<div className="document-list"><strong>{t.uploadedDocuments}</strong>{documents.map(document=><span key={document.id}><CheckCircle2/> {document.file_name}</span>)}</div>}
      </fieldset>
      <button className="primary-button full" disabled={busy}>{busy?t.assessing:t.generateAssessment}<Sparkles size={18}/></button>
    </form></div><aside className="privacy-aside"><ShieldCheck/><h3>{t.privacyTitle}</h3><p>{t.privacyText}</p><ul><li><CheckCircle2/> {t.secureProcessing}</li><li><CheckCircle2/> {t.consentRequiredList}</li><li><CheckCircle2/> {t.noCibilRequired}</li></ul></aside></div></PageShell>
}

function Report({ assessment, lang }) {
  const t=translations[lang]
  const [report,setReport]=useState(assessment)
  useEffect(()=>{if(!report)api('/assessment/history').then(h=>h[0]&&setReport(h[0])).catch(()=>{})},[])
  if(!report) return <PageShell><div className="empty-state"><BarChart3/><h2>{t.noAssessment}</h2><Link className="primary-button" to="/profile">{t.createProfile}</Link></div></PageShell>
  const data=[{name:'Income',value:Math.max(report.monthly_income||0,1)},{name:'Expenses',value:Math.max(report.monthly_expenses||0,1)},{name:'Savings',value:Math.max(report.monthly_savings||0,1)}]
  const download=()=>{const pdf=new jsPDF();pdf.setFontSize(20);pdf.text(lang==='hi'?'CreditScore-AI वित्तीय रिपोर्ट':'CreditScore-AI Financial Report',20,20);pdf.setFontSize(12);pdf.text(`${lang==='hi'?'वैकल्पिक वित्तीय स्कोर':'Alternative financial score'}: ${report.score}/1000`,20,40);pdf.text(`${lang==='hi'?'तैयारी':'Readiness'}: ${translateText(report.category,lang)}`,20,50);pdf.text(`${lang==='hi'?'पुनर्भुगतान जोखिम':'Repayment risk'}: ${translateText(report.risk,lang)}`,20,60);pdf.text(lang==='hi'?'वैकल्पिक वित्तीय मार्गदर्शन। आधिकारिक लोन निर्णय नहीं।':'Alternative financial guidance. Not an official lending decision.',20,80);pdf.save('creditscore-ai-report.pdf')}
  return <PageShell><div className="report-head"><div><span className="eyebrow">{t.assessmentReport}</span><h1>{t.yourReadiness}</h1></div><button className="secondary-button" onClick={download}>{t.downloadPdf}</button></div>
    <div className="report-grid"><section className="score-panel"><div className="score-ring large"><div><strong>{report.score}</strong><small>/1000</small></div></div><h2>{translateText(report.category,lang)}</h2><span className="risk-badge">{translateText(report.risk,lang)} {lang==='hi'?'पुनर्भुगतान जोखिम':'repayment risk'}</span></section>
      <section className="breakdown-panel"><h3>{t.monthlySnapshot}</h3><div className="chart-wrap"><ResponsiveContainer width="100%" height={220}><AreaChart data={[{name:lang==='hi'?'अभी':'Now',income:report.monthly_income,savings:report.monthly_savings,expenses:report.monthly_expenses}]}><defs><linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#67b7ff" stopOpacity={0.8}/><stop offset="95%" stopColor="#b8a7ff" stopOpacity={0}/></linearGradient></defs><XAxis dataKey="name" stroke="#aaa9bd"/><YAxis stroke="#aaa9bd"/><Tooltip/><Area type="monotone" dataKey="income" stroke="#67b7ff" fill="url(#colorIncome)"/></AreaChart></ResponsiveContainer></div><div className="metric-row"><div><span>{t.incomeLabel}</span><strong>₹{report.monthly_income?.toLocaleString()}</strong></div><div><span>{t.expensesLabel}</span><strong>₹{report.monthly_expenses?.toLocaleString()}</strong></div><div><span>{t.savingsLabel}</span><strong>₹{report.monthly_savings?.toLocaleString()}</strong></div></div></section>
    </div>
    <div className="two-col"><section className="detail-card"><h3>{t.positiveFactors}</h3><ul>{(report.positive_factors||[]).map(x=><li key={x}><CheckCircle2/> {translateText(x,lang)}</li>)}</ul></section><section className="detail-card"><h3>{t.improvementAreas}</h3><ul>{(report.improvement_factors||[]).map(x=><li key={x}><TrendingUp/> {translateText(x,lang)}</li>)}</ul></section></div>
    {report.loan_decision&&<section className="loan-decision"><div><span>{t.loanReadiness}</span><strong>{translateText(report.loan_decision,lang)}</strong></div><div><span>{t.estimatedEmi}</span><strong>₹{(report.estimated_requested_emi||0).toLocaleString()}</strong></div><p>{translateText(report.loan_decision_reason,lang)}</p></section>}
    <div className="disclaimer"><ShieldCheck/><p><strong>{t.educationalOnly}</strong> {t.disclaimer}</p></div>
  </PageShell>
}

function CalculatorPage({ lang }) {
  const t=translations[lang]
  const [amount,setAmount]=useState(500000)
  const [rate,setRate]=useState(10)
  const [tenure,setTenure]=useState(5)
  const [income,setIncome]=useState(50000)
  const emiObligation=5000
  const emi=useMemo(()=>{const r=rate/1200,n=tenure*12;return amount*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1)||0},[amount,rate,tenure])
  const total=emi*tenure*12, interest=total-amount
  const disposable=income-(income*.5)-emiObligation
  const affordable=emi<=disposable
  return <PageShell><div className="section-heading"><span>{t.planResponsibly}</span><h2>{t.emiCalculator}</h2></div><div className="calculator-layout"><div className="calc-form">
    <label>{t.loanAmountShort}<input type="number" value={amount} onChange={e=>setAmount(+e.target.value)}/><input type="range" min="10000" max="10000000" step="10000" value={amount} onChange={e=>setAmount(+e.target.value)}/></label>
    <label>{t.annualInterest}<input type="number" step=".1" value={rate} onChange={e=>setRate(+e.target.value)}/></label>
    <label>{t.tenure}<input type="number" value={tenure} onChange={e=>setTenure(+e.target.value)}/></label>
    <label>{t.monthlyIncomeShort}<input type="number" value={income} onChange={e=>setIncome(+e.target.value)}/></label>
  </div><div className="calc-result"><span>{t.estimatedEmi}</span><strong>₹{Math.round(emi).toLocaleString()}</strong><div className="calc-metrics"><div><span>{t.totalInterest}</span><b>₹{Math.round(interest).toLocaleString()}</b></div><div><span>{t.totalRepayment}</span><b>₹{Math.round(total).toLocaleString()}</b></div></div><div className={affordable?'afford good':'afford caution'}>{affordable?t.withinIncome:t.smallerLoan}</div></div></div></PageShell>
}

function Dashboard({ lang }) {
  const t=translations[lang]
  const [assessment,setAssessment]=useState(null)
  useEffect(()=>{api('/assessment/history').then(h=>setAssessment(h[0]||null)).catch(()=>{})},[])
  const chartData=[{month:'Jan',score:420},{month:'Feb',score:510},{month:'Mar',score:620},{month:'Apr',score:assessment?.score||742}]
  return <PageShell><div className="dashboard-head"><div><span className="eyebrow">{t.borrowerDashboard}</span><h1>{t.welcomeDashboard}</h1></div><Link className="primary-button" to="/profile">{t.updateProfile}</Link></div>
    <div className="dashboard-grid">
      <section className="dash-score"><span>{t.latestScore}</span><div className="dash-score-row"><strong>{assessment?.score||742}</strong><div><b>{translateText(assessment?.category||'Good Financial Readiness',lang)}</b><small>{t.outOf}</small></div></div><Link to="/report">{lang==='hi'?'पूरी रिपोर्ट देखें':'View full report'} <ChevronRight size={16}/></Link></section>
      <section className="dash-card"><span>{t.repaymentRisk}</span><strong>{translateText(assessment?.risk||'Low-Medium',lang)}</strong><small>{t.estimated}</small></section>
      <section className="dash-card"><span>{t.monthlySavings}</span><strong>₹{(assessment?.monthly_savings||12500).toLocaleString()}</strong><small>{t.currentProfile}</small></section>
      <section className="dash-card"><span>{t.profileCompletion}</span><strong>{assessment?'100%':'75%'}</strong><small>{assessment?t.ready:t.completeDetails}</small></section>
      <section className="dash-chart"><h3>{t.readinessTrend}</h3><ResponsiveContainer width="100%" height={220}><AreaChart data={chartData}><XAxis dataKey="month" stroke="#aaa9bd"/><YAxis stroke="#aaa9bd"/><Tooltip/><Area type="monotone" dataKey="score" stroke="#67b7ff" fill="#26384b"/></AreaChart></ResponsiveContainer></section>
      <section className="dash-actions"><h3>{t.quickActions}</h3><Link to="/profile"><User/><span>{t.financialProfile}<small>{t.updateInformation}</small></span><ChevronRight/></Link><Link to="/calculator"><Calculator/><span>{t.emiCalculator}<small>{t.planRepayments}</small></span><ChevronRight/></Link><Link to="/history"><BarChart3/><span>{t.assessmentHistory}<small>{t.reviewResults}</small></span><ChevronRight/></Link></section>
    </div>
  </PageShell>
}

function History({ lang }) {
  const t=translations[lang]
  const [rows,setRows]=useState([]);useEffect(()=>{api('/assessment/history').then(setRows).catch(()=>{})},[])
  return <PageShell><div className="section-heading"><span>{t.yourProgress}</span><h2>{t.assessmentHistory}</h2></div><div className="history-table"><div className="history-row header"><span>{t.date}</span><span>{t.score}</span><span>{t.category}</span><span>{t.risk}</span></div>{rows.length?rows.map(r=><div className="history-row" key={r.id}><span>{new Date(r.created_at).toLocaleDateString(lang==='hi'?'hi-IN':'en-IN')}</span><strong>{r.score}</strong><span>{translateText(r.category,lang)}</span><span>{translateText(r.risk,lang)}</span></div>):<div className="history-empty">{t.noAssessments}</div>}</div></PageShell>
}

function Admin({ lang }) {
  const t=translations[lang]
  const [data,setData]=useState(null)
  useEffect(()=>{api('/admin/dashboard').then(setData).catch(e=>setData({error:e.message}))},[])
  if(!data)return <PageShell>{t.loadingAdmin}</PageShell>
  if(data.error)return <PageShell><div className="form-error">{data.error}</div></PageShell>
  return <PageShell><div className="dashboard-head"><div><span className="eyebrow">{t.administration}</span><h1>{t.platformOverview}</h1></div></div><div className="admin-stats"><div><Users/><strong>{data.registered_users}</strong><span>{t.registeredUsers}</span></div><div><BarChart3/><strong>{data.total_assessments}</strong><span>{t.assessments}</span></div><div><TrendingUp/><strong>{data.average_score}</strong><span>{t.averageScore}</span></div></div><div className="content-card"><h3>{t.systemStatus}</h3><p>{t.environment}: <b>{data.environment}</b></p><p>{t.mlModel}: <b>{data.model_version}</b></p></div></PageShell>
}

function LoanChatAssistant({ lang }) {
  const initialMessage = lang==='hi'
    ? 'नमस्ते! मैं आपका लोन सलाह सहायक हूं। EMI, पात्रता, दस्तावेज़ या लोन की तैयारी के बारे में पूछें।'
    : 'Hello! I am your loan guidance assistant. Ask me about EMI, eligibility, documents, or loan readiness.'
  const [open,setOpen]=useState(false)
  const [messages,setMessages]=useState([{role:'assistant',text:initialMessage}])
  const [input,setInput]=useState('')

  useEffect(()=>{
    setMessages([{role:'assistant',text:lang==='hi'
      ? 'नमस्ते! मैं आपका लोन सलाह सहायक हूं। EMI, पात्रता, दस्तावेज़ या लोन की तैयारी के बारे में पूछें।'
      : 'Hello! I am your loan guidance assistant. Ask me about EMI, eligibility, documents, or loan readiness.'}])
  },[lang])

  useEffect(()=>{
    if(!open)return undefined
    const closeOnEscape=(event)=>{
      if(event.key==='Escape')setOpen(false)
    }
    window.addEventListener('keydown',closeOnEscape)
    return ()=>window.removeEventListener('keydown',closeOnEscape)
  },[open])

  const createAnswer=(question)=>{
    const q=question.toLowerCase()
    if(/fixed|floating|fixed interest|फ्लोटिंग|fixed interest|स्थिर ब्याज/.test(q))
      return lang==='hi'
        ? 'Fixed ब्याज दर पूरी अवधि में समान रहती है; Floating/variable दर बाजार-संदर्भ दर के बदलने पर बदल सकती है। Fixed EMI अनुमान लगाना आसान बनाता है, जबकि Floating दर ब्याज में घटाव या बढ़ाव दोनों दे सकती है।'
        : 'Fixed interest stays unchanged for the agreed term, while a floating or variable rate can change when the lender’s benchmark rate changes. Fixed rates offer predictable EMI; floating rates may rise or fall.'
    if(/how.*loan.*tenure|tenure.*loan|कितनी अवधि|लोन.*अवधि|अवधि.*लोन/.test(q))
      return lang==='hi'
        ? 'लोन की अवधि EMI और कुल ब्याज दोनों बदलती है। छोटी अवधि में EMI अधिक, लेकिन कुल ब्याज कम होता है; लंबी अवधि में EMI कम, लेकिन कुल ब्याज अधिक हो सकता है। EMI कैलकुलेटर से दोनों विकल्पों की तुलना करें।'
        : 'A shorter loan tenure usually means higher EMI but lower total interest. A longer tenure lowers EMI but increases total interest. Compare both in the EMI Calculator before choosing.'
    if(/loan.*interest|interest.*loan|ब्याज.*लोन|लोन.*ब्याज/.test(q))
      return lang==='hi'
        ? 'लोन ब्याज की कुल लागत Principal, वार्षिक ब्याज दर और tenure पर निर्भर करती है। EMI राशि, ब्याज दर और processing fee मिलाकर effective cost देखें। तुलना करते समय केवल ब्याज दर नहीं, कुल repayment भी देखें।'
        : 'Total loan cost depends on principal, annual interest rate, tenure, and fees. Compare the effective cost, processing charges, and total repayment—not only the headline interest rate.'
    if(/personal loan|personal.*loan|पर्सनल लोन/.test(q))
      return lang==='hi'
        ? 'Personal loan बिना संपत्ति गिरवी रखा जा सकता है, इसलिए ब्याज दर आमतौर पर secured loan से अधिक होती है। आय, रोजगार इतिहास, मौजूदा EMI और credit profile पात्रता तय करते हैं। इसे अवश्यक खर्च के लिए ही लें।'
        : 'A personal loan is usually unsecured, so it may carry a higher interest rate than secured loans. Eligibility commonly considers income, employment history, existing EMIs, and credit profile.'
    if(/home loan|housing loan|होम लोन|गृह लोन/.test(q))
      return lang==='hi'
        ? 'Home loan आमतौर पर संपत्ति गिरवी पर मिलता है और लंबी अवधि का होता है। EMI के अलावा down payment, processing fee, property charges और insurance लागत जोड़कर affordability जांचें।'
        : 'A home loan is usually secured by the property and may have a long tenure. Besides EMI, consider down payment, processing fees, property charges, and insurance while checking affordability.'
    if(/debt.*income|dti|debt to income|आय.*ऋण|ऋण.*आय/.test(q))
      return lang==='hi'
        ? 'Debt-to-Income अनुपात मौजूदा और प्रस्तावित मासिक EMI को आपकी मासिक आय से जोड़कर निकाला जाता है। सामान्य सुरक्षा के लिए कुल EMI-दायित्व आय के 40–50% से नीचे रखें, हालांकि लेंडर की सीमा अलग हो सकती है।'
        : 'Debt-to-income ratio compares existing and proposed monthly EMI obligations with monthly income. As a general guideline, total EMI obligations are safer below 40–50% of income, subject to lender policy.'
    if(/emi|ईएमआई|मासिक किस्त|monthly instalment|monthly installment/.test(q))
      return lang==='hi'
        ? 'EMI कैलकुलेटर में लोन राशि, वार्षिक ब्याज और अवधि भरें। मासिक EMI पर मूलधन, ब्याज और कुल पुनर्भुगतान अपने आप गणना होगा। आमतौर पर कुल EMI-दायित्व मासिक आय के 40–50% से अधिक न रखने की सलाह दी जाती है।'
        : 'Use the EMI Calculator to enter the loan amount, annual interest rate, and tenure. It calculates monthly EMI, total interest, and total repayment. As a general guideline, keep total EMI obligations below 40–50% of monthly income.'
    if(/eligible|eligibility|पात्रता|पात्र|approval|स्वीकृति/.test(q))
      return lang==='hi'
        ? 'लोन पात्रता आय की स्थिरता, मौजूदा EMI, बचत, डेब्ट-टू-इनकम अनुपात और दस्तावेज़ सत्यापन पर निर्भर करती है। अपनी प्रोफाइल पूरा करें। अंतिम निर्णय संबंधित बैंक या NBFC की नीति पर निर्भर करता है।'
        : 'Loan eligibility typically depends on income stability, existing EMI obligations, savings, debt-to-income ratio, and document verification. Complete your profile for a readiness view. Final approval depends on the lender’s policy.'
    if(/document|documents|proof|दस्तावेज|प्रमाण|पैन|pan|aadhar|आधार/.test(q))
      return lang==='hi'
        ? 'सामान्य दस्तावेजों में पहचान प्रमाण, पता प्रमाण, आय प्रमाण, बैंक विवरण, ITR और मौजूदा लोन दायित्व शामिल हो सकते हैं। लेंडर की अंतिम दस्तावेज़ सूची लोन प्रकार के अनुसार अलग हो सकती है।'
        : 'Common documents include identity and address proof, income proof, bank statements, ITR, and existing loan obligations. The lender may request additional documents based on the loan type.'
    if(/prepayment|foreclose|foreclosure|part payment|prepay|पूर्वभुगतान|अग्रिम/.test(q))
      return lang==='hi'
        ? 'अतिरिक्त भुगतान से ब्याज घट सकता है और लोन अवधि कम हो सकती है। बैंक की प्रीपेमेंट फीस, लॉक-इन अवधि और नियम जांचें। लंबी अवधि वाले उच्च-ब्याज लोन को पहले प्राथमिकता दें।'
        : 'Extra repayment can reduce interest and shorten the tenure. Check the lender’s prepayment fees, lock-in terms, and rules. Prioritize high-interest loans with longer remaining tenures.'
    if(/cibil|सिबिल|credit score|क्रेडिट स्कोर/.test(q))
      return lang==='hi'
        ? 'CIBIL पारंपरिक क्रेडिट इतिहास का संकेत देता है। यह प्लेटफॉर्म आय, खर्च, बचत और दायित्वों के वैकल्पिक संकेतकों का उपयोग करता है। आधिकारिक लोन निर्णय के लिए लेंडर का सत्यापन आवश्यक है।'
        : 'CIBIL reflects traditional credit history. This platform also considers alternative indicators such as income, expenses, savings, and obligations. Official lending decisions require lender verification.'
    if(/improve|better|बढ़|सुधार|score/.test(q))
      return lang==='hi'
        ? 'नियमित बचत रखें, मौजूदा EMI समय पर चुकाएं, अनावश्यक लोन कम करें, 3–6 महीने का आपातकालीन फंड बनाएं और आय व दस्तावेज़ रिकॉर्ड व्यवस्थित रखें।'
        : 'Maintain regular savings, pay existing EMIs on time, reduce avoidable debt, build a 3–6 month emergency fund, and keep income records and documents organized.'
    return lang==='hi'
      ? 'आप लोन EMI, ब्याज दर, पात्रता, आवश्यक दस्तावेज़, क्रेडिट स्कोर या लोन पूर्वभुगतान के बारे में पूछ सकते हैं। अधिक सटीक जानकारी के लिए लोन राशि और मासिक आय बताएं।'
      : 'You can ask about loan EMI, interest rates, eligibility, required documents, credit scores, or prepayment. For more specific guidance, share the loan amount and monthly income.'
  }

  const send=()=>{
    if(!input.trim())return
    const question=input.trim()
    setInput('')
    setMessages(items=>[...items,{role:'user',text:question},{role:'assistant',text:createAnswer(question)}])
  }

  const askSuggestion=(question)=>{
    setMessages(items=>[...items,{role:'user',text:question},{role:'assistant',text:createAnswer(question)}])
  }
  return <>
    {!open&&<button type="button" className="assistant-fab" onClick={()=>setOpen(true)} aria-label={lang==='hi'?'लोन चैट सहायक खोलें':'Open loan chat assistant'} title={lang==='hi'?'चैट खोलें':'Open chat'}><MessageCircle/></button>}
    {open&&<div className="loan-chat" role="dialog" aria-label={lang==='hi'?'लोन चैट सहायक':'Loan chat assistant'}><header><div><span><Sparkles size={16}/></span><div><strong>{lang==='hi'?'लोन सलाह सहायक':'Loan Advisor Assistant'}</strong><small>{lang==='hi'?'लोन से जुड़े प्रश्न पूछें':'Ask questions about loans'}</small></div></div><button type="button" className="chat-close" onClick={()=>setOpen(false)} aria-label={lang==='hi'?'चैट बंद करें':'Close chat'} title={lang==='hi'?'चैट बंद करें':'Close chat'}><X size={16}/><span>{lang==='hi'?'बंद करें':'Close'}</span></button></header>
      <div className="assistant-messages">
        {messages.map((m,i)=><div key={i} className={m.role==='user'?'message user':'message assistant'}>{m.text}</div>)}
        <div className="chat-suggestions">
          {(lang==='hi'
            ? ['EMI कैसे निकालें?', 'लोन के लिए पात्रता?', 'कौनसे दस्तावेज चाहिए?', 'होम लोन या पर्सनल लोन?', 'Fixed vs Floating ब्याज?', 'लोन अवधि कैसे चुनें?', 'DTI अनुपात क्या है?', 'फाइनेंस स्कोर कैसे सुधारें?']
            : ['How is EMI calculated?', 'Am I eligible for a loan?', 'Which documents are required?', 'Home loan or personal loan?', 'Fixed vs floating interest?', 'How to choose loan tenure?', 'What is debt-to-income ratio?', 'How can I improve my score?']
          ).map(suggestion=><button key={suggestion} onClick={()=>askSuggestion(suggestion)}>{suggestion}</button>)}
        </div>
      </div>
      <div className="assistant-actions"><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder={lang==='hi'?'लोन से जुड़ा प्रश्न लिखें...':'Ask a loan-related question...'}/><button className="send" onClick={send} aria-label={lang==='hi'?'भेजें':'Send'}><Send size={17}/></button></div>
    </div>}
  </>
}

function Protected({ children }) { return localStorage.getItem('token')?children:<Navigate to="/login"/> }

export default function App() {
  const [lang,setLang]=useState(localStorage.getItem('lang')||'hi')
  const [assessment,setAssessment]=useState(null)
  useEffect(()=>localStorage.setItem('lang',lang),[lang])
  return <BrowserRouter><Navbar lang={lang} setLang={setLang}/>
    <Routes>
      <Route path="/" element={<Home lang={lang}/>}/>
      <Route path="/about" element={<About lang={lang}/>}/><Route path="/how-it-works" element={<HowItWorks lang={lang}/>}/>
      <Route path="/register" element={<Auth mode="register" lang={lang}/>}/><Route path="/login" element={<Auth mode="login" lang={lang}/>}/>
      <Route path="/dashboard" element={<Protected><Dashboard lang={lang}/></Protected>}/>
      <Route path="/profile" element={<Protected><Profile onAssessed={setAssessment} lang={lang}/></Protected>}/>
      <Route path="/report" element={<Protected><Report assessment={assessment} lang={lang}/></Protected>}/>
      <Route path="/calculator" element={<CalculatorPage lang={lang}/>}/>
      <Route path="/history" element={<Protected><History lang={lang}/></Protected>}/>
      <Route path="/admin" element={<Protected><Admin lang={lang}/></Protected>}/>
    </Routes>
    <LoanChatAssistant lang={lang}/>
  </BrowserRouter>
}
