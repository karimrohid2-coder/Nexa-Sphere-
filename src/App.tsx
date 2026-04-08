import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Rocket, 
  Target, 
  ShoppingBag, 
  Cpu, 
  TrendingUp, 
  Zap, 
  ChevronRight, 
  Youtube, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Smartphone,
  BarChart3,
  Bot,
  Search,
  BookOpen,
  Briefcase,
  Star,
  Mail,
  Phone,
  MessageSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Send,
  Loader2,
  Award,
  Globe,
  Lock,
  Users,
  User as UserIcon
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { auth, db, googleProvider, OperationType, handleFirestoreError } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc,
  deleteDoc,
  updateDoc,
  orderBy,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// --- Types ---
interface Tool {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

interface Course {
  id: string;
  title: string;
  level: string;
  category: string;
  image: string;
}

interface Service {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  fullDescription: string;
  features: string[];
  caseStudies: {
    title: string;
    result: string;
    image: string;
  }[];
  ctaText: string;
}

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  requirements: string[];
}

interface Brand {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  results: string;
}

// --- Data ---
const tools: Tool[] = [
  { id: 'niche', title: "AI Niche Finder", description: "Discover trending sub-niches with low competition.", icon: <Target />, color: "bg-amber-500" },
  { id: 'trends', title: "Trend Analyzer", description: "Real-time product trend analysis for 2026.", icon: <TrendingUp />, color: "bg-slate-500" },
  { id: 'keywords', title: "Keyword Research", description: "Find high-demand, low-competition keywords.", icon: <Search />, color: "bg-purple-500" },
  { id: 'hunting', title: "Product Hunting", description: "Automated product research and validation.", icon: <ShoppingBag />, color: "bg-orange-500" },
];

const courses: Course[] = [
  { id: 'c1', title: "Shopify Mastery 2026", level: "Beginner", category: "Store Setup", image: "https://picsum.photos/seed/shopify/400/250" },
  { id: 'c2', title: "Dropshipping Blueprint", level: "Intermediate", category: "Business Model", image: "https://picsum.photos/seed/dropship/400/250" },
  { id: 'c3', title: "AI-Driven Marketing", level: "Advanced", category: "Growth", image: "https://picsum.photos/seed/marketing/400/250" },
];

const services: Service[] = [
  { 
    id: 's1', 
    title: "Store Development", 
    description: "Custom Shopify & E-commerce store design.", 
    icon: <LayoutDashboard />,
    fullDescription: "We build high-converting, premium Shopify stores tailored to your brand. From custom themes to complex app integrations, we ensure your store is ready to scale from day one.",
    features: [
      "Custom Shopify Theme Development",
      "Mobile-First Responsive Design",
      "Conversion Rate Optimization (CRO)",
      "App Integration & Automation",
      "Speed & Performance Tuning"
    ],
    caseStudies: [
      { title: "Luxe Decor", result: "240% increase in conversion rate", image: "https://picsum.photos/seed/store1/600/400" },
      { title: "FitGear Pro", result: "Launched from zero to $100k/mo in 90 days", image: "https://picsum.photos/seed/store2/600/400" }
    ],
    ctaText: "Build My Dream Store"
  },
  { 
    id: 's2', 
    title: "Digital Marketing", 
    description: "High-converting Meta & Google ad campaigns.", 
    icon: <TrendingUp />,
    fullDescription: "Our data-driven marketing strategies focus on ROI. We manage your Meta, Google, and TikTok ads using advanced AI targeting to find your most profitable customers.",
    features: [
      "Meta Ads (Facebook & Instagram) Management",
      "Google Search & Shopping Ads",
      "TikTok Ads Strategy",
      "Retargeting Funnel Creation",
      "Creative Strategy & Ad Copy"
    ],
    caseStudies: [
      { title: "Glow Skin", result: "4.5x ROAS on Meta Ads", image: "https://picsum.photos/seed/marketing1/600/400" },
      { title: "TechHub", result: "Reduced CPA by 40% in 30 days", image: "https://picsum.photos/seed/marketing2/600/400" }
    ],
    ctaText: "Scale My Sales"
  },
  { 
    id: 's3', 
    title: "SEO & Growth", 
    description: "Organic growth strategies for long-term success.", 
    icon: <BarChart3 />,
    fullDescription: "Stop relying solely on paid ads. We help you dominate search results and build a sustainable organic traffic machine that brings in sales while you sleep.",
    features: [
      "Technical SEO Audit & Fixes",
      "Keyword Research & Content Strategy",
      "High-Quality Backlink Building",
      "On-Page Optimization",
      "E-commerce SEO for Shopify"
    ],
    caseStudies: [
      { title: "EcoHome", result: "Organic traffic grew from 500 to 25k monthly", image: "https://picsum.photos/seed/seo1/600/400" },
      { title: "Urban Style", result: "Ranked #1 for 50+ high-volume keywords", image: "https://picsum.photos/seed/seo2/600/400" }
    ],
    ctaText: "Get Organic Growth"
  },
];

const jobs: Job[] = [
  {
    id: 'j1',
    title: "Shopify Developer",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    description: "We are looking for a talented Shopify Developer to build high-converting e-commerce experiences.",
    requirements: [
      "3+ years of experience with Liquid and Shopify API",
      "Strong proficiency in JavaScript, HTML, and CSS",
      "Experience with Shopify App development is a plus",
      "Portfolio of successful Shopify store launches"
    ]
  },
  {
    id: 'j2',
    title: "E-commerce Growth Manager",
    department: "Marketing",
    location: "Remote",
    type: "Full-time",
    description: "Lead growth strategies for our high-profile clients and help them scale their sales.",
    requirements: [
      "Proven track record of scaling e-commerce brands",
      "Expertise in Meta Ads and Google Shopping",
      "Strong analytical skills and data-driven mindset",
      "Excellent communication and client management skills"
    ]
  },
  {
    id: 'j3',
    title: "AI Content Strategist",
    department: "Content",
    location: "Remote",
    type: "Contract",
    description: "Leverage AI tools to create high-quality, SEO-optimized content for e-commerce brands.",
    requirements: [
      "Experience with AI writing tools and prompt engineering",
      "Strong understanding of SEO and content marketing",
      "Ability to edit and refine AI-generated content for brand voice",
      "Portfolio of published e-commerce content"
    ]
  }
];

// --- Components ---

const ErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  const [hasError, setHasError] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const handleError = (e: ErrorEvent) => {
      if (e.error?.message?.startsWith('{')) {
        try {
          const info = JSON.parse(e.error.message);
          setErrorMsg(`Firestore Error: ${info.operationType} on ${info.path} failed.`);
          setHasError(true);
        } catch {
          // Fallback
        }
      }
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (hasError) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-600 m-4">
        <h3 className="font-bold mb-2">Something went wrong</h3>
        <p className="text-sm">{errorMsg}</p>
        <button onClick={() => setHasError(false)} className="mt-4 text-sm font-bold underline">Dismiss</button>
      </div>
    );
  }
  return <>{children}</>;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([
    { role: 'bot', text: "Hi! I'm Nexa AI. How can I help you start your eCommerce journey today?" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Form states
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const [testimonialForm, setTestimonialForm] = useState({ name: '', role: '', content: '', rating: 5 });
  const [brandForm, setBrandForm] = useState({ name: '', description: '', image: '', category: '', results: '' });
  const [testimonialStatus, setTestimonialStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  // AI Tool states
  const [nicheInput, setNicheInput] = useState('');
  const [nicheResult, setNicheResult] = useState<string | null>(null);
  const [isNicheLoading, setIsNicheLoading] = useState(false);

  const [trendInput, setTrendInput] = useState('');
  const [trendResult, setTrendResult] = useState<string | null>(null);
  const [isTrendLoading, setIsTrendLoading] = useState(false);

  const [keywordInput, setKeywordInput] = useState('');
  const [keywordResult, setKeywordResult] = useState<string | null>(null);
  const [isKeywordLoading, setIsKeywordLoading] = useState(false);

  const [huntingInput, setHuntingInput] = useState('');
  const [huntingResult, setHuntingResult] = useState<string | null>(null);
  const [isHuntingLoading, setIsHuntingLoading] = useState(false);

  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(true);

  const [confirmRoleChange, setConfirmRoleChange] = useState<{ uid: string, role: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string, type: 'inquiry' | 'course' | 'testimonial' | 'brand', action: () => Promise<void> } | null>(null);

  // Firestore data states
  const [dbCourses, setDbCourses] = useState<Course[]>([]);
  const [dbTestimonials, setDbTestimonials] = useState<any[]>([]);
  const [dbInquiries, setDbInquiries] = useState<any[]>([]);
  const [dbUsers, setDbUsers] = useState<any[]>([]);
  const [dbBrands, setDbBrands] = useState<Brand[]>([]);
  const [userRole, setUserRole] = useState<string>('user');
  const [dbUserData, setDbUserData] = useState<any>(null);

  const [profileForm, setProfileForm] = useState({ displayName: '', photoURL: '' });
  const [profileStatus, setProfileStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setIsAuthReady(true);
      if (u) {
        setTestimonialForm(prev => ({ ...prev, name: u.displayName || '' }));
        setProfileForm({ displayName: u.displayName || '', photoURL: u.photoURL || '' });
        
        // Sync user to Firestore
        const userRef = doc(db, 'users', u.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            const newUser = {
              uid: u.uid,
              email: u.email,
              displayName: u.displayName,
              photoURL: u.photoURL,
              role: 'user',
              savedTools: [],
              courseProgress: {},
              createdAt: serverTimestamp()
            };
            await setDoc(userRef, newUser);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, 'users/' + u.uid);
        }
      } else {
        setDbUserData(null);
        setUserRole('user');
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let userDataUnsub = () => {};
    let coursesUnsub = () => {};
    let testimonialsUnsub = () => {};
    let inquiriesUnsub = () => {};
    let usersUnsub = () => {};
    let brandsUnsub = () => {};

    if (isAuthReady) {
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        userDataUnsub = onSnapshot(userRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            setDbUserData(data);
            // karimrohid2@gmail.com is always admin
            const finalRole = (user.email === 'karimrohid2@gmail.com') ? 'admin' : (data.role || 'user');
            setUserRole(finalRole);
            setProfileForm({ 
              displayName: data.displayName || user.displayName || '', 
              photoURL: data.photoURL || user.photoURL || '' 
            });
          }
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, 'users/' + user.uid);
        });
      }

      // Fetch Courses
      coursesUnsub = onSnapshot(collection(db, 'courses'), (snapshot) => {
        const fetchedCourses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
        if (fetchedCourses.length > 0) {
          setDbCourses(fetchedCourses);
        } else {
          setDbCourses(courses); // Fallback to hardcoded if empty
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'courses');
      });

      // Fetch Testimonials
      testimonialsUnsub = onSnapshot(collection(db, 'testimonials'), (snapshot) => {
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setDbTestimonials(fetched);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'testimonials');
      });

      // Fetch Brands
      brandsUnsub = onSnapshot(collection(db, 'brands'), (snapshot) => {
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Brand));
        setDbBrands(fetched);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'brands');
      });

      // Fetch Inquiries & Users (Admin only)
      if (user && userRole === 'admin') {
        const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
        inquiriesUnsub = onSnapshot(q, (snapshot) => {
          const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setDbInquiries(fetched);
        }, (error) => {
          handleFirestoreError(error, OperationType.LIST, 'inquiries');
        });

        usersUnsub = onSnapshot(collection(db, 'users'), (snapshot) => {
          const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setDbUsers(fetched);
        }, (error) => {
          handleFirestoreError(error, OperationType.LIST, 'users');
        });
      }
    }

    return () => {
      userDataUnsub();
      coursesUnsub();
      testimonialsUnsub();
      inquiriesUnsub();
      usersUnsub();
      brandsUnsub();
    };
  }, [user, userRole, isAuthReady]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setActiveTab('home');
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('submitting');
    try {
      await addDoc(collection(db, 'inquiries'), {
        ...contactForm,
        status: 'new',
        createdAt: serverTimestamp()
      });
      setFormStatus('success');
      setContactForm({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setFormStatus('idle'), 5000);
    } catch (error) {
      setFormStatus('error');
      handleFirestoreError(error, OperationType.CREATE, 'inquiries');
    }
  };

  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please login to submit a testimonial.");
      return;
    }
    setTestimonialStatus('submitting');
    try {
      await addDoc(collection(db, 'testimonials'), {
        ...testimonialForm,
        avatar: user.photoURL || `https://picsum.photos/seed/${user.uid}/100/100`,
        uid: user.uid,
        createdAt: serverTimestamp()
      });
      setTestimonialStatus('success');
      setTestimonialForm({ name: user.displayName || '', role: '', content: '', rating: 5 });
      setTimeout(() => setTestimonialStatus('idle'), 5000);
    } catch (error) {
      setTestimonialStatus('error');
      handleFirestoreError(error, OperationType.CREATE, 'testimonials');
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileStatus('submitting');
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: profileForm.displayName,
        photoURL: profileForm.photoURL
      });
      setProfileStatus('success');
      setTimeout(() => setProfileStatus('idle'), 3000);
    } catch (error) {
      setProfileStatus('error');
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userRole !== 'admin') return;
    try {
      await addDoc(collection(db, 'brands'), {
        ...brandForm,
        createdAt: serverTimestamp()
      });
      setBrandForm({ name: '', description: '', image: '', category: '', results: '' });
      alert("Brand added successfully!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'brands');
    }
  };

  const toggleSaveTool = async (toolId: string) => {
    if (!user) {
      alert("Please login to save tools.");
      return;
    }
    const isSaved = dbUserData?.savedTools?.includes(toolId);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        savedTools: isSaved ? arrayRemove(toolId) : arrayUnion(toolId)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  };

  const startCourse = async (courseId: string) => {
    if (!user) {
      alert("Please login to start courses.");
      return;
    }
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        [`courseProgress.${courseId}`]: 0
      });
      setActiveTab('dashboard');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  };

  const handleChatSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!chatInput.trim() || isTyping) return;

    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction: "You are Nexa AI, a friendly and expert eCommerce assistant for Nexa Sphere. Help users with niche ideas, store setup, marketing, and general business advice. Keep answers concise and professional."
        }
      });
      setChatMessages(prev => [...prev, { role: 'bot', text: response.text || "I'm sorry, I couldn't process that." }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'bot', text: "Error connecting to AI. Please try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleNicheFinder = async () => {
    if (!nicheInput.trim()) return;
    setIsNicheLoading(true);
    setNicheResult(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Suggest 3 trending eCommerce sub-niches for 2026 based on the interest: "${nicheInput}". For each, explain why it's a winner and suggest a potential product.`,
      });
      setNicheResult(response.text || "No results found.");
    } catch (error) {
      setNicheResult("Failed to generate niche ideas. Please try again.");
    } finally {
      setIsNicheLoading(false);
    }
  };

  const handleTrendAnalyzer = async () => {
    if (!trendInput.trim()) return;
    setIsTrendLoading(true);
    setTrendResult(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the current eCommerce trends for the product/category: "${trendInput}" for the year 2026. Provide a trend score (1-10), seasonal outlook, and marketing angle.`,
      });
      setTrendResult(response.text || "No analysis available.");
    } catch (error) {
      setTrendResult("Failed to analyze trends. Please try again.");
    } finally {
      setIsTrendLoading(false);
    }
  };

  const handleKeywordResearch = async () => {
    if (!keywordInput.trim()) return;
    setIsKeywordLoading(true);
    setKeywordResult(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide 5 high-demand, low-competition keywords for an eCommerce store selling: "${keywordInput}". Include estimated search volume and difficulty for each.`,
      });
      setKeywordResult(response.text || "No keywords found.");
    } catch (error) {
      setKeywordResult("Failed to research keywords. Please try again.");
    } finally {
      setIsKeywordLoading(false);
    }
  };

  const handleProductHunting = async () => {
    if (!huntingInput.trim()) return;
    setIsHuntingLoading(true);
    setHuntingResult(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Find 3 high-potential products to sell in the niche: "${huntingInput}" for 2026. For each, provide a product name, target audience, estimated profit margin, and a unique selling proposition (USP).`,
      });
      setHuntingResult(response.text || "No products found.");
    } catch (error) {
      setHuntingResult("Failed to hunt products. Please try again.");
    } finally {
      setIsHuntingLoading(false);
    }
  };

  const deleteInquiry = async (id: string) => {
    setConfirmDelete({ 
      id, 
      type: 'inquiry', 
      action: async () => {
        await deleteDoc(doc(db, 'inquiries', id));
      } 
    });
  };

  const updateInquiryStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'inquiries', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'inquiries');
    }
  };

  const deleteCourse = async (id: string) => {
    setConfirmDelete({ 
      id, 
      type: 'course', 
      action: async () => {
        await deleteDoc(doc(db, 'courses', id));
      } 
    });
  };

  const deleteTestimonial = async (id: string) => {
    setConfirmDelete({ 
      id, 
      type: 'testimonial', 
      action: async () => {
        await deleteDoc(doc(db, 'testimonials', id));
      } 
    });
  };

  const deleteBrand = async (id: string) => {
    setConfirmDelete({ 
      id, 
      type: 'brand', 
      action: async () => {
        await deleteDoc(doc(db, 'brands', id));
      } 
    });
  };

  const updateUserRole = async (uid: string, role: string) => {
    const targetUser = dbUsers.find(u => u.id === uid);
    if (targetUser?.email === 'karimrohid2@gmail.com' && role !== 'admin') {
      return; // Primary admin cannot be demoted
    }
    if (uid === user?.uid && role !== 'admin') {
      setConfirmRoleChange({ uid, role });
      return;
    }
    try {
      await updateDoc(doc(db, 'users', uid), { role });
      if (uid === user?.uid) {
        setUserRole(role);
        if (role !== 'admin') setActiveTab('home');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  };

  const confirmUpdateUserRole = async () => {
    if (!confirmRoleChange) return;
    const { uid, role } = confirmRoleChange;
    try {
      await updateDoc(doc(db, 'users', uid), { role });
      if (uid === user?.uid) {
        setUserRole(role);
        if (role !== 'admin') setActiveTab('home');
      }
      setConfirmRoleChange(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  };
  const seedInitialData = async () => {
    if (userRole !== 'admin') return;
    
    // Seed Courses
    for (const course of courses) {
      const q = query(collection(db, 'courses'), where('title', '==', course.title));
      const snap = await getDoc(doc(db, 'courses', course.id)); // Using ID as doc ID for simplicity in seed
      if (!snap.exists()) {
        await setDoc(doc(db, 'courses', course.id), {
          ...course,
          createdAt: serverTimestamp()
        });
      }
    }

    // Seed Testimonials
    const initialTestimonials = [
      { name: "Sarah J.", role: "Founder of Vora Luxe", content: "Nexa Sphere took Vora Luxe from a concept to a $50k/month brand in just 90 days. Their Shopify expertise is unmatched.", rating: 5, avatar: "https://picsum.photos/seed/sarah/100/100" },
      { name: "Zubair", role: "Owner of SliceElite", content: "The Nexa Sphere team developed SliceElite from scratch into a top brand online. Their strategic approach is world-class.", rating: 5, avatar: "https://picsum.photos/seed/zubair/100/100" },
      { name: "Joseph", role: "Owner of CosmoFactor.com", content: "CosmoFactor's growth has been explosive since we started working with Nexa Sphere. They are true e-commerce partners.", rating: 5, avatar: "https://picsum.photos/seed/joseph/100/100" },
      { name: "Avraham", role: "Owner of dermlane", content: "From concept to a thriving online business, Nexa Sphere handled everything. Dermlane is now a leader in its niche.", rating: 5, avatar: "https://picsum.photos/seed/avraham/100/100" },
      { name: "Wend Sant", role: "Owner of yatchgearsupply.com", content: "Yatch Gear Supply has scaled significantly thanks to the automation and marketing systems implemented by Nexa Sphere.", rating: 5, avatar: "https://picsum.photos/seed/wend/100/100" },
      { name: "Mark T.", role: "CEO of EcoStride", content: "The transition to a fully automated e-commerce system with EcoStride was seamless. We've seen a 300% increase in organic traffic.", rating: 5, avatar: "https://picsum.photos/seed/mark/100/100" }
    ];

    for (const t of initialTestimonials) {
      await addDoc(collection(db, 'testimonials'), {
        ...t,
        uid: user?.uid || 'admin',
        createdAt: serverTimestamp()
      });
    }

    // Seed Brands
    const brandsData = [
      { name: "SliceElite", description: "Premium kitchenware brand built from the ground up.", image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=800", category: "Kitchenware", results: "Top 1% Shopify store" },
      { name: "CosmoFactor.com", description: "Modern cosmetics and beauty brand with AI-driven marketing.", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800", category: "Beauty", results: "4.5x ROAS on launch" },
      { name: "dermlane", description: "Dermatologist-approved skincare line with custom Shopify setup.", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=800", category: "Skincare", results: "Market leader in 4 months" },
      { name: "yatchgearsupply.com", description: "High-end yachting equipment and supplies.", image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800", category: "Marine", results: "Automated $30k/mo revenue" },
      { name: "Vora Luxe", description: "High-end jewelry brand developed from scratch.", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=800", category: "Jewelry", results: "$50k/month in 90 days" },
      { name: "EcoStride", description: "Sustainable footwear brand with organic growth.", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800", category: "Footwear", results: "300% traffic increase" }
    ];

    for (const b of brandsData) {
      await addDoc(collection(db, 'brands'), {
        ...b,
        createdAt: serverTimestamp()
      });
    }
    alert("Initial data seeded successfully!");
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-slate-950 text-slate-50' : 'bg-slate-50 text-slate-900'} selection:bg-amber-100 selection:text-amber-900`}>
        {/* Navigation */}
        <nav className={`fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center transition-all ${darkMode ? 'bg-slate-950/80 border-b border-slate-800' : 'bg-white/80 border-b border-slate-100'} backdrop-blur-xl`}>
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-amber-900/20">
              <Rocket className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-xl tracking-tight leading-none">Nexa Sphere</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">by Rohid</span>
            </div>
          </div>

          <div className="hidden md:flex gap-8 text-sm font-bold text-slate-600">
            {['Home', 'Tools', 'Courses', 'Services', 'Portfolio', 'Careers'].map((item) => (
              <button 
                key={item} 
                onClick={() => setActiveTab(item.toLowerCase())}
                className={`hover:text-amber-500 transition-colors ${activeTab === item.toLowerCase() ? 'text-amber-500' : ''}`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sparkles className="w-5 h-5 text-yellow-400" /> : <Bot className="w-5 h-5 text-slate-600" />}
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`hidden sm:flex items-center gap-2 text-sm font-bold transition-colors ${activeTab === 'dashboard' ? 'text-amber-500' : 'text-slate-700 dark:text-slate-200 hover:text-amber-500'}`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </button>
                <button 
                  onClick={() => setActiveTab('profile')}
                  className={`hidden sm:flex items-center gap-2 text-sm font-bold transition-colors ${activeTab === 'profile' ? 'text-amber-500' : 'text-slate-700 dark:text-slate-200 hover:text-amber-500'}`}
                >
                  <UserIcon className="w-4 h-4" />
                  Profile
                </button>
                {userRole === 'admin' && (
                  <button 
                    onClick={() => setActiveTab('admin')}
                    className="hidden sm:flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-amber-500 transition-colors"
                  >
                    <Lock className="w-4 h-4" />
                    Admin
                  </button>
                )}
                <div className="w-10 h-10 rounded-full border-2 border-white shadow-sm overflow-hidden">
                  <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-full h-full object-cover" />
                </div>
                <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
              >
                Login
              </button>
            )}
            <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed inset-0 z-40 bg-white pt-24 px-6 md:hidden"
            >
              <div className="flex flex-col gap-6 text-2xl font-bold">
                {['Home', 'Tools', 'Courses', 'Services', 'Portfolio', 'Careers', 'Dashboard', 'Profile'].map((item) => (
                  <button 
                    key={item} 
                    onClick={() => { setActiveTab(item.toLowerCase()); setIsMenuOpen(false); }}
                    className={`text-left transition-colors ${activeTab === item.toLowerCase() ? 'text-amber-500' : 'hover:text-amber-500'}`}
                  >
                    {item}
                  </button>
                ))}
                {userRole === 'admin' && (
                  <button 
                    onClick={() => { setActiveTab('admin'); setIsMenuOpen(false); }}
                    className="text-left text-amber-500 transition-colors"
                  >
                    Admin Panel
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="pt-24">
          {activeTab === 'home' && (
            <>
              {/* Hero */}
              <section className="px-6 py-20 md:py-32 overflow-hidden relative">
                <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                  >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 text-sm font-bold mb-6 border border-amber-100 dark:border-amber-800">
                      <Sparkles className="w-4 h-4" />
                      The Future of E-commerce
                    </div>
                    <h1 className="text-6xl md:text-8xl font-extrabold mb-8 leading-[0.9] dark:text-white tracking-tighter">
                      Start Your <span className="gradient-text">eCommerce</span> Journey Today
                    </h1>
                    <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed max-w-lg font-medium">
                      Nexa Sphere provides the tools, knowledge, and services you need to build a 7-figure online business from scratch.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <button 
                        onClick={() => setActiveTab('portfolio')}
                        className="bg-amber-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-amber-700 transition-all shadow-xl shadow-amber-900/40 group"
                      >
                        View Portfolio
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </button>
                      <button 
                        onClick={() => setActiveTab('tools')}
                        className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-200 dark:border-slate-800 px-8 py-4 rounded-2xl font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                      >
                        Explore Tools
                      </button>
                    </div>
                  </motion.div>
                  
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="relative"
                  >
                    <div className="aspect-square bg-gradient-to-br from-amber-100 to-slate-100 dark:from-amber-900/20 dark:to-slate-900/20 rounded-[3rem] overflow-hidden relative shadow-2xl">
                      <img 
                        src="https://picsum.photos/seed/nexa/800/800" 
                        alt="E-commerce Success" 
                        className="w-full h-full object-cover mix-blend-overlay opacity-80"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div 
                          animate={{ y: [0, -20, 0] }}
                          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                          className="glass dark:bg-slate-900/50 p-8 rounded-3xl shadow-2xl max-w-xs"
                        >
                          <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white">
                              <TrendingUp />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-400 uppercase">Revenue Growth</div>
                              <div className="text-2xl font-bold dark:text-white">+420%</div>
                            </div>
                          </div>
                          <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: '80%' }}
                              transition={{ duration: 1.5, delay: 0.5 }}
                              className="h-full bg-amber-500"
                            />
                          </div>
                        </motion.div>
                      </div>
                    </div>
                    {/* Decorative blobs */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-400/20 rounded-full blur-3xl" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-slate-400/20 rounded-full blur-3xl" />
                  </motion.div>
                </div>
              </section>

              {/* Stats */}
              <section className="py-20 bg-white dark:bg-slate-900/50">
                <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
                  {[
                    { label: "Active Users", value: "10K+" },
                    { label: "Stores Built", value: "2.5K+" },
                    { label: "Success Rate", value: "94%" },
                    { label: "AI Tools", value: "12+" },
                  ].map((stat, i) => (
                    <div key={i} className="text-center">
                      <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2">{stat.value}</div>
                      <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Brands Showcase */}
              <section className="py-24 px-6 bg-slate-50 dark:bg-slate-950">
                <div className="max-w-6xl mx-auto">
                  <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
                    <div className="max-w-2xl">
                      <h2 className="text-4xl md:text-5xl font-bold mb-6 dark:text-white tracking-tight">
                        Our team developed brands from <span className="text-amber-500">scratch</span> to top brands online
                      </h2>
                      <p className="text-slate-500 dark:text-slate-400 text-lg">
                        We don't just consult; we build. From initial concept to 7-figure revenue, we are your growth partners.
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('portfolio')}
                      className="text-amber-500 font-bold flex items-center gap-2 hover:gap-3 transition-all"
                    >
                      View Full Portfolio <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                    {['SliceElite', 'CosmoFactor', 'dermlane', 'YatchGear', 'Vora Luxe', 'EcoStride'].map((brand, i) => (
                      <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center justify-center grayscale hover:grayscale-0 transition-all cursor-pointer group">
                        <span className="font-display font-bold text-slate-400 group-hover:text-amber-500 transition-colors">{brand}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Success Blueprint */}
              <section className="py-24 px-6 relative overflow-hidden">
                <div className="max-w-6xl mx-auto">
                  <div className="text-center mb-20">
                    <h2 className="text-4xl font-bold mb-4 dark:text-white">Your 5-Step Success Blueprint</h2>
                    <p className="text-slate-500 dark:text-slate-400">The exact roadmap we use to build profitable online businesses.</p>
                  </div>
                  
                  <div className="grid md:grid-cols-5 gap-4 relative">
                    {/* Connection line */}
                    <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 dark:bg-slate-800 -z-10" />
                    
                    {[
                      { step: "01", title: "Niche Research", icon: <Target className="w-6 h-6" />, desc: "Find high-demand sub-niches." },
                      { step: "02", title: "Product Hunting", icon: <ShoppingBag className="w-6 h-6" />, desc: "Validate winning products." },
                      { step: "03", title: "Store Setup", icon: <LayoutDashboard className="w-6 h-6" />, desc: "Build a high-converting store." },
                      { step: "04", title: "Marketing", icon: <TrendingUp className="w-6 h-6" />, desc: "Scale with AI-driven ads." },
                      { step: "05", title: "Scaling", icon: <Rocket className="w-6 h-6" />, desc: "Automate and grow to 7-figures." },
                    ].map((item, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center relative group hover:border-amber-500 transition-all"
                      >
                        <div className="w-12 h-12 bg-amber-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-amber-900/40 group-hover:scale-110 transition-transform">
                          {item.icon}
                        </div>
                        <div className="text-xs font-bold text-amber-500 mb-2 uppercase tracking-widest">Step {item.step}</div>
                        <h3 className="font-bold mb-3 dark:text-white">{item.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Testimonials */}
              {dbTestimonials.length > 0 && (
                <section className="py-32 bg-slate-50 dark:bg-slate-950 overflow-hidden relative">
                  <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500 rounded-full blur-[120px]" />
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-slate-500 rounded-full blur-[120px]" />
                  </div>
                  <div className="max-w-6xl mx-auto px-6 relative z-10">
                    <div className="text-center mb-20">
                      <h2 className="text-5xl md:text-6xl font-bold mb-6 dark:text-white tracking-tight">What Our Clients Say</h2>
                      <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto">Join thousands of successful entrepreneurs who started with Nexa Sphere.</p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
                      {dbTestimonials.map((t, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1 }}
                          whileHover={{ y: -10 }}
                          className="p-10 rounded-[3rem] bg-white dark:bg-slate-900/50 backdrop-blur-xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all group"
                        >
                          <div className="flex gap-1 text-yellow-400 mb-8">
                            {[...Array(t.rating || 5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 italic mb-10 leading-relaxed text-lg">"{t.content}"</p>
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="font-bold text-lg dark:text-white">{t.name}</div>
                              <div className="text-xs text-amber-500 font-bold uppercase tracking-widest">{t.role}</div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Submit Testimonial Form */}
                    <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl">
                      <div className="text-center mb-10">
                        <h3 className="text-2xl font-bold mb-2 dark:text-white">Share Your Success Story</h3>
                        <p className="text-slate-500 dark:text-slate-400">Your feedback helps us improve and inspires others.</p>
                      </div>

                      <form onSubmit={handleTestimonialSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Your Name</label>
                            <input 
                              type="text" 
                              required
                              placeholder="John Doe"
                              value={testimonialForm.name}
                              onChange={e => setTestimonialForm({...testimonialForm, name: e.target.value})}
                              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all dark:text-white"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Your Role</label>
                            <input 
                              type="text" 
                              required
                              placeholder="e.g. Shopify Store Owner"
                              value={testimonialForm.role}
                              onChange={e => setTestimonialForm({...testimonialForm, role: e.target.value})}
                              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all dark:text-white"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Rating</label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button 
                                key={star}
                                type="button"
                                onClick={() => setTestimonialForm({...testimonialForm, rating: star})}
                                className={`p-2 rounded-xl transition-all ${testimonialForm.rating >= star ? 'text-yellow-400' : 'text-slate-300'}`}
                              >
                                <Star className={`w-6 h-6 ${testimonialForm.rating >= star ? 'fill-current' : ''}`} />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Your Experience</label>
                          <textarea 
                            required
                            rows={4}
                            placeholder="Tell us about your journey with Nexa Sphere..."
                            value={testimonialForm.content}
                            onChange={e => setTestimonialForm({...testimonialForm, content: e.target.value})}
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all dark:text-white resize-none"
                          />
                        </div>

                        <button 
                          type="submit"
                          disabled={testimonialStatus === 'submitting'}
                          className="w-full bg-amber-600 text-white py-4 rounded-2xl font-bold hover:bg-amber-700 transition-all shadow-xl shadow-amber-900/20 flex items-center justify-center gap-2 disabled:bg-slate-400"
                        >
                          {testimonialStatus === 'submitting' ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : testimonialStatus === 'success' ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Send className="w-5 h-5" />
                          )}
                          {testimonialStatus === 'submitting' ? 'Submitting...' : testimonialStatus === 'success' ? 'Submitted!' : 'Submit Testimonial'}
                        </button>
                        
                        {testimonialStatus === 'error' && (
                          <p className="text-center text-red-500 text-sm font-bold">Failed to submit. Please try again.</p>
                        )}
                      </form>
                    </div>
                  </div>
                </section>
              )}

              {/* Careers Teaser */}
              <section className="px-6 py-20">
                <div className="max-w-6xl mx-auto bg-amber-600 rounded-[3rem] p-12 md:p-20 text-white text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-10 left-10 w-40 h-40 bg-white rounded-full blur-3xl" />
                    <div className="absolute bottom-10 right-10 w-60 h-60 bg-white rounded-full blur-3xl" />
                  </div>
                  <div className="relative z-10">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6">Want to join the Nexa Sphere team?</h2>
                    <p className="text-amber-100 text-lg mb-10 max-w-2xl mx-auto">We're looking for talented developers, marketers, and AI enthusiasts to help us shape the future of e-commerce.</p>
                    <button 
                      onClick={() => setActiveTab('careers')}
                      className="px-10 py-4 bg-white text-amber-600 rounded-2xl font-bold hover:bg-amber-50 transition-all shadow-xl shadow-amber-900/20"
                    >
                      View Open Positions
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === 'tools' && (
            <section className="px-6 py-20 max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold mb-4">E-commerce Power Tools</h2>
                <p className="text-slate-500 max-w-xl mx-auto">Everything you need to find, validate, and scale your winning products.</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
                {tools.map((tool) => (
                  <motion.div
                    key={tool.id}
                    whileHover={{ y: -5 }}
                    onClick={() => setActiveTool(tool.id)}
                    className={`p-8 rounded-3xl cursor-pointer border transition-all group ${activeTool === tool.id ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-900/20' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl'}`}
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className={`w-14 h-14 ${tool.color} rounded-2xl flex items-center justify-center text-white shadow-lg shadow-current/20`}>
                        {tool.icon}
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); toggleSaveTool(tool.id); }}
                        className={`p-2 rounded-xl transition-all ${dbUserData?.savedTools?.includes(tool.id) ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                      >
                        <Star className={`w-5 h-5 ${dbUserData?.savedTools?.includes(tool.id) ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <h3 className="text-xl font-bold mb-3">{tool.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">{tool.description}</p>
                    <button className="text-sm font-bold text-amber-600 flex items-center gap-2 group-hover:gap-3 transition-all">
                      {activeTool === tool.id ? 'Tool Active' : 'Launch Tool'} <ChevronRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </div>

              {/* Tool Interfaces */}
              <AnimatePresence mode="wait">
                {activeTool === 'niche' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden"
                  >
                    <div className="max-w-2xl mx-auto relative z-10">
                      <div className="flex items-center gap-3 mb-6 justify-center">
                        <Target className="w-8 h-8 text-amber-400" />
                        <h2 className="text-3xl font-bold">AI Niche Finder</h2>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <input 
                          type="text" 
                          placeholder="Enter an interest (e.g. Fitness, Pets)..."
                          value={nicheInput}
                          onChange={(e) => setNicheInput(e.target.value)}
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all"
                        />
                        <button 
                          onClick={handleNicheFinder}
                          disabled={isNicheLoading}
                          className="bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
                        >
                          {isNicheLoading ? <Loader2 className="animate-spin" /> : <Sparkles className="w-5 h-5" />}
                          Generate
                        </button>
                      </div>
                      {nicheResult && (
                        <div className="p-8 rounded-2xl bg-slate-800 border border-slate-700 whitespace-pre-wrap text-slate-300 text-sm leading-relaxed">
                          {nicheResult}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTool === 'trends' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden"
                  >
                    <div className="max-w-2xl mx-auto relative z-10">
                      <div className="flex items-center gap-3 mb-6 justify-center">
                        <TrendingUp className="w-8 h-8 text-amber-400" />
                        <h2 className="text-3xl font-bold">Trend Analyzer</h2>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <input 
                          type="text" 
                          placeholder="Enter product or category..."
                          value={trendInput}
                          onChange={(e) => setTrendInput(e.target.value)}
                          className="flex-1 bg-slate-800/50 border border-slate-700 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all"
                        />
                        <button 
                          onClick={handleTrendAnalyzer}
                          disabled={isTrendLoading}
                          className="bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
                        >
                          {isTrendLoading ? <Loader2 className="animate-spin" /> : <BarChart3 className="w-5 h-5" />}
                          Analyze
                        </button>
                      </div>
                      {trendResult && (
                        <div className="p-8 rounded-2xl bg-slate-800/30 border border-slate-700 whitespace-pre-wrap text-slate-50 text-sm leading-relaxed">
                          {trendResult}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTool === 'keywords' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-purple-950 rounded-[3rem] p-12 text-white relative overflow-hidden"
                  >
                    <div className="max-w-2xl mx-auto relative z-10">
                      <div className="flex items-center gap-3 mb-6 justify-center">
                        <Search className="w-8 h-8 text-purple-400" />
                        <h2 className="text-3xl font-bold">Keyword Research</h2>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <input 
                          type="text" 
                          placeholder="Enter your product niche..."
                          value={keywordInput}
                          onChange={(e) => setKeywordInput(e.target.value)}
                          className="flex-1 bg-purple-900/50 border border-purple-800 rounded-2xl px-6 py-4 outline-none focus:border-purple-500 transition-all"
                        />
                        <button 
                          onClick={handleKeywordResearch}
                          disabled={isKeywordLoading}
                          className="bg-purple-600 hover:bg-purple-500 disabled:bg-slate-700 text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
                        >
                          {isKeywordLoading ? <Loader2 className="animate-spin" /> : <Search className="w-5 h-5" />}
                          Research
                        </button>
                      </div>
                      {keywordResult && (
                        <div className="p-8 rounded-2xl bg-purple-900/30 border border-purple-800 whitespace-pre-wrap text-purple-50 text-sm leading-relaxed">
                          {keywordResult}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTool === 'hunting' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-orange-950 rounded-[3rem] p-12 text-white relative overflow-hidden"
                  >
                    <div className="max-w-2xl mx-auto relative z-10">
                      <div className="flex items-center gap-3 mb-6 justify-center">
                        <ShoppingBag className="w-8 h-8 text-orange-400" />
                        <h2 className="text-3xl font-bold">Product Hunting</h2>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <input 
                          type="text" 
                          placeholder="Enter your niche or category..."
                          value={huntingInput}
                          onChange={(e) => setHuntingInput(e.target.value)}
                          className="flex-1 bg-orange-900/50 border border-orange-800 rounded-2xl px-6 py-4 outline-none focus:border-orange-500 transition-all"
                        />
                        <button 
                          onClick={handleProductHunting}
                          disabled={isHuntingLoading}
                          className="bg-orange-600 hover:bg-orange-500 disabled:bg-slate-700 text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
                        >
                          {isHuntingLoading ? <Loader2 className="animate-spin" /> : <Zap className="w-5 h-5" />}
                          Hunt
                        </button>
                      </div>
                      {huntingResult && (
                        <div className="p-8 rounded-2xl bg-orange-900/30 border border-orange-800 whitespace-pre-wrap text-orange-50 text-sm leading-relaxed">
                          {huntingResult}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          )}

          {activeTab === 'courses' && (
            <section className="px-6 py-20 max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
                <div>
                  <h2 className="text-4xl font-bold mb-4">Learning Resources</h2>
                  <p className="text-slate-500">Master the art of e-commerce with our expert-led modules.</p>
                </div>
                <div className="flex gap-2">
                  {['All', 'Shopify', 'Marketing', 'Branding'].map(f => (
                    <button key={f} className="px-5 py-2 rounded-full border border-slate-200 text-sm font-bold hover:bg-slate-100 transition-all">{f}</button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {dbCourses.map((course) => (
                  <motion.div 
                    key={course.id}
                    whileHover={{ y: -10 }}
                    className="bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all"
                  >
                    <div className="aspect-video relative">
                      <img src={course.image} alt={course.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute top-4 left-4 px-3 py-1 bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-full text-[10px] font-bold uppercase tracking-widest">{course.category}</div>
                    </div>
                    <div className="p-8">
                      <div className="flex items-center gap-2 text-amber-500 dark:text-amber-400 text-xs font-bold mb-2">
                        <Award className="w-4 h-4" />
                        {course.level}
                      </div>
                      <h3 className="text-xl font-bold mb-4">{course.title}</h3>
                      <button 
                        onClick={() => startCourse(course.id)}
                        className="w-full py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm font-bold hover:bg-amber-600 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        {dbUserData?.courseProgress?.[course.id] !== undefined ? 'Continue Learning' : 'Start Learning'} <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'services' && (
            <section className="px-6 py-20 max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold mb-4 dark:text-white">Our Services</h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">We don't just teach—we build. Let our experts handle the heavy lifting while you focus on scaling.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8 mb-20">
                {services.map((service) => (
                  <div key={service.id} className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm text-center">
                    <div className="w-20 h-20 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-3xl flex items-center justify-center mx-auto mb-8">
                      {React.cloneElement(service.icon as React.ReactElement, { className: "w-10 h-10" })}
                    </div>
                    <h3 className="text-2xl font-bold mb-4 dark:text-white">{service.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-8">{service.description}</p>
                    <button 
                      onClick={() => setSelectedServiceId(service.id)}
                      className="text-amber-600 dark:text-amber-400 font-bold hover:underline"
                    >
                      Learn More
                    </button>
                  </div>
                ))}
              </div>

              {/* Service Detail Modal/Page Overlay */}
              <AnimatePresence>
                {selectedServiceId && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[60] bg-slate-950/90 backdrop-blur-md overflow-y-auto p-6 md:p-12"
                  >
                    <div className="max-w-5xl mx-auto">
                      <button 
                        onClick={() => setSelectedServiceId(null)}
                        className="mb-8 flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-bold"
                      >
                        <X className="w-5 h-5" />
                        Back to Services
                      </button>

                      {(() => {
                        const s = services.find(serv => serv.id === selectedServiceId);
                        if (!s) return null;
                        return (
                          <div className="grid lg:grid-cols-2 gap-16">
                            <motion.div
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                            >
                              <div className="w-16 h-16 bg-amber-600 text-white rounded-2xl flex items-center justify-center mb-8 shadow-xl shadow-amber-500/20">
                                {React.cloneElement(s.icon as React.ReactElement, { className: "w-8 h-8" })}
                              </div>
                              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">{s.title}</h2>
                              <p className="text-xl text-slate-400 mb-10 leading-relaxed">
                                {s.fullDescription}
                              </p>
                              
                              <div className="space-y-4 mb-12">
                                {s.features.map((f, i) => (
                                  <div key={i} className="flex items-center gap-3 text-slate-200">
                                    <CheckCircle2 className="w-5 h-5 text-amber-500" />
                                    <span className="font-medium">{f}</span>
                                  </div>
                                ))}
                              </div>

                              <button 
                                onClick={() => {
                                  setSelectedServiceId(null);
                                  setContactForm(prev => ({ ...prev, message: `I'm interested in ${s.title}.` }));
                                  // Scroll to contact form if needed, but it's on the same tab
                                }}
                                className="bg-amber-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-amber-700 transition-all shadow-xl shadow-amber-500/20"
                              >
                                {s.ctaText}
                              </button>
                            </motion.div>

                            <motion.div
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="space-y-8"
                            >
                              <h3 className="text-2xl font-bold text-white mb-6">Case Studies</h3>
                              {s.caseStudies.map((cs, i) => (
                                <div key={i} className="group relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/50">
                                  <div className="aspect-video">
                                    <img src={cs.image} alt={cs.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" referrerPolicy="no-referrer" />
                                  </div>
                                  <div className="absolute inset-0 p-8 flex flex-col justify-end bg-gradient-to-t from-slate-950 to-transparent">
                                    <h4 className="text-xl font-bold text-white mb-2">{cs.title}</h4>
                                    <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                                      <TrendingUp className="w-4 h-4" />
                                      {cs.result}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </motion.div>
                          </div>
                        );
                      })()}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Contact Form */}
              <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden grid md:grid-cols-2 border dark:border-slate-800">
                <div className="bg-amber-600 p-12 text-white">
                  <h3 className="text-3xl font-bold mb-6">Book a Free Consultation</h3>
                  <p className="text-amber-100 mb-10">Have questions? Our experts are ready to help you map out your success strategy.</p>
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center"><Mail className="w-5 h-5" /></div>
                      <span className="font-bold">karimrohid2@gmail.com</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center"><Phone className="w-5 h-5" /></div>
                      <span className="font-bold">+92 349 853629</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center"><Globe className="w-5 h-5" /></div>
                      <span className="font-bold">www.nexasphere.com</span>
                    </div>
                  </div>
                </div>
                <div className="p-12">
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <input 
                      type="text" 
                      placeholder="Your Name" 
                      required
                      value={contactForm.name}
                      onChange={e => setContactForm({...contactForm, name: e.target.value})}
                      className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-amber-500 transition-all dark:text-white"
                    />
                    <input 
                      type="email" 
                      placeholder="Email Address" 
                      required
                      value={contactForm.email}
                      onChange={e => setContactForm({...contactForm, email: e.target.value})}
                      className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-amber-500 transition-all dark:text-white"
                    />
                    <textarea 
                      placeholder="How can we help?" 
                      rows={4}
                      required
                      value={contactForm.message}
                      onChange={e => setContactForm({...contactForm, message: e.target.value})}
                      className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-amber-500 transition-all resize-none dark:text-white"
                    />
                    <button 
                      type="submit"
                      disabled={formStatus === 'submitting'}
                      className="w-full py-4 bg-slate-900 dark:bg-amber-600 text-white rounded-xl font-bold hover:bg-slate-800 dark:hover:bg-amber-700 transition-all flex items-center justify-center gap-2"
                    >
                      {formStatus === 'submitting' ? <Loader2 className="animate-spin" /> : <Send className="w-4 h-4" />}
                      Send Message
                    </button>
                    {formStatus === 'success' && <p className="text-amber-500 dark:text-amber-400 text-center text-sm font-bold">Message sent successfully!</p>}
                    {formStatus === 'error' && <p className="text-red-600 dark:text-red-400 text-center text-sm font-bold">Failed to send message. Try again.</p>}
                  </form>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'portfolio' && (
            <section className="px-6 py-24 max-w-7xl mx-auto">
              <div className="text-center mb-20">
                <h2 className="text-5xl md:text-6xl font-bold mb-6 dark:text-white tracking-tight">Our Portfolio</h2>
                <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto">Real results for real businesses. See how we've helped others scale to success.</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                {dbBrands.length === 0 ? (
                  <div className="col-span-full text-center py-32 bg-slate-50 dark:bg-slate-900/50 rounded-[4rem] border border-dashed border-slate-200 dark:border-slate-800">
                    <Globe className="w-16 h-16 text-slate-300 mx-auto mb-6" />
                    <p className="text-slate-400 text-lg">No portfolio items yet. Admin can seed initial data.</p>
                  </div>
                ) : (
                  dbBrands.map((brand) => (
                    <motion.div 
                      key={brand.id} 
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      whileHover={{ y: -10 }}
                      className="group cursor-pointer"
                    >
                      <div className="aspect-[4/5] rounded-[3rem] overflow-hidden mb-8 relative border dark:border-slate-800 shadow-lg group-hover:shadow-2xl transition-all duration-500">
                        <img src={brand.image} alt={brand.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                        <div className="absolute inset-0 p-10 flex flex-col justify-end">
                          <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                            <div className="text-xs font-bold text-amber-400 uppercase tracking-[0.2em] mb-3">{brand.category}</div>
                            <h3 className="text-3xl font-bold text-white mb-4">{brand.name}</h3>
                            <div className="flex items-center gap-2 text-amber-400 font-bold text-lg mb-6">
                              <TrendingUp className="w-5 h-5" />
                              {brand.results}
                            </div>
                            <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-2xl font-bold inline-block text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                              View Case Study
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 px-4 line-clamp-2">{brand.description}</p>
                    </motion.div>
                  ))
                )}
              </div>
            </section>
          )}

          {activeTab === 'admin' && userRole === 'admin' && (
            <section className="px-6 py-20 max-w-7xl mx-auto">
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-4xl font-bold mb-2 dark:text-white">Admin Dashboard</h2>
                  <p className="text-slate-500 dark:text-slate-400">Manage your platform's content and inquiries.</p>
                </div>
                <button 
                  onClick={seedInitialData}
                  className="px-6 py-3 bg-amber-600 text-white rounded-xl font-bold text-sm hover:bg-amber-700 transition-all flex items-center gap-2 animate-pulse"
                >
                  <Sparkles className="w-4 h-4" />
                  Seed New Brands & Testimonials
                </button>
              </div>

              <div className="grid lg:grid-cols-3 gap-8">
                {/* Inquiries Management */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
                      <Mail className="w-5 h-5 text-amber-600" />
                      Recent Inquiries ({dbInquiries.length})
                    </h3>
                    <div className="space-y-4">
                      {dbInquiries.length === 0 ? (
                        <p className="text-slate-400 text-center py-8">No inquiries yet.</p>
                      ) : (
                        dbInquiries.map((inq) => (
                          <div key={inq.id} className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <div className="font-bold dark:text-white">{inq.name}</div>
                                <div className="text-xs text-slate-400">{inq.email} • {inq.phone || 'No phone'}</div>
                              </div>
                              <div className="flex gap-2">
                                <select 
                                  value={inq.status}
                                  onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                                  className="text-xs font-bold px-3 py-1 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 outline-none dark:text-white"
                                >
                                  <option value="new">New</option>
                                  <option value="read">Read</option>
                                  <option value="replied">Replied</option>
                                </select>
                                <button onClick={() => deleteInquiry(inq.id)} className="p-1 text-slate-400 hover:text-red-500 transition-all">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                              {inq.message}
                            </p>
                            <div className="mt-4 text-[10px] text-slate-400 uppercase font-bold tracking-widest">
                              Received: {inq.createdAt?.toDate ? inq.createdAt.toDate().toLocaleString() : 'Just now'}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Content Management */}
                <div className="space-y-8">
                  {/* Upload Brand Section */}
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
                      <Rocket className="w-5 h-5 text-amber-600" />
                      Upload New Brand
                    </h3>
                    <form onSubmit={handleAddBrand} className="space-y-4">
                      <input 
                        type="text" 
                        placeholder="Brand Name" 
                        value={brandForm.name}
                        onChange={(e) => setBrandForm({...brandForm, name: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-500 transition-all dark:text-white"
                        required
                      />
                      <input 
                        type="text" 
                        placeholder="Category (e.g. Jewelry, Skincare)" 
                        value={brandForm.category}
                        onChange={(e) => setBrandForm({...brandForm, category: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-500 transition-all dark:text-white"
                        required
                      />
                      <input 
                        type="text" 
                        placeholder="Image URL" 
                        value={brandForm.image}
                        onChange={(e) => setBrandForm({...brandForm, image: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-500 transition-all dark:text-white"
                        required
                      />
                      <input 
                        type="text" 
                        placeholder="Results (e.g. $50k/month)" 
                        value={brandForm.results}
                        onChange={(e) => setBrandForm({...brandForm, results: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-500 transition-all dark:text-white"
                        required
                      />
                      <textarea 
                        placeholder="Short Description" 
                        value={brandForm.description}
                        onChange={(e) => setBrandForm({...brandForm, description: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-500 transition-all dark:text-white h-24 resize-none"
                        required
                      ></textarea>
                      <button type="submit" className="w-full py-3 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700 transition-all">
                        Upload Brand
                      </button>
                    </form>
                  </div>

                  {/* Upload Testimonial Section */}
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
                      <Star className="w-5 h-5 text-yellow-500" />
                      Upload New Testimonial
                    </h3>
                    <form onSubmit={handleTestimonialSubmit} className="space-y-4">
                      <input 
                        type="text" 
                        placeholder="Client Name" 
                        value={testimonialForm.name}
                        onChange={(e) => setTestimonialForm({...testimonialForm, name: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-500 transition-all dark:text-white"
                        required
                      />
                      <input 
                        type="text" 
                        placeholder="Client Role/Brand" 
                        value={testimonialForm.role}
                        onChange={(e) => setTestimonialForm({...testimonialForm, role: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-500 transition-all dark:text-white"
                        required
                      />
                      <textarea 
                        placeholder="Testimonial Content" 
                        value={testimonialForm.content}
                        onChange={(e) => setTestimonialForm({...testimonialForm, content: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:ring-2 focus:ring-amber-500 transition-all dark:text-white h-24 resize-none"
                        required
                      ></textarea>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-bold dark:text-white">Rating:</span>
                        <select 
                          value={testimonialForm.rating}
                          onChange={(e) => setTestimonialForm({...testimonialForm, rating: parseInt(e.target.value)})}
                          className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none dark:text-white"
                        >
                          {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{r} Stars</option>)}
                        </select>
                      </div>
                      <button type="submit" className="w-full py-3 bg-yellow-500 text-white rounded-xl font-bold hover:bg-yellow-600 transition-all">
                        Upload Testimonial
                      </button>
                    </form>
                  </div>

                  {/* Courses Management */}
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
                      <BookOpen className="w-5 h-5 text-slate-400" />
                      Courses ({dbCourses.length})
                    </h3>
                    <div className="space-y-3">
                      {dbCourses.map((course) => (
                        <div key={course.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                          <div className="flex items-center gap-3">
                            <img src={course.image} className="w-10 h-10 rounded-lg object-cover" alt="" />
                            <div className="text-sm font-bold truncate max-w-[150px] dark:text-white">{course.title}</div>
                          </div>
                          <button onClick={() => deleteCourse(course.id)} className="p-1 text-slate-400 hover:text-red-500 transition-all">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Testimonials Management */}
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
                      <Star className="w-5 h-5 text-yellow-500" />
                      Testimonials ({dbTestimonials.length})
                    </h3>
                    <div className="space-y-3">
                      {dbTestimonials.map((t) => (
                        <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                          <div className="flex items-center gap-3">
                            <div className="text-sm font-bold truncate max-w-[150px] dark:text-white">{t.name}</div>
                          </div>
                          <button onClick={() => deleteTestimonial(t.id)} className="p-1 text-slate-400 hover:text-red-500 transition-all">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Brands Management */}
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
                      <Globe className="w-5 h-5 text-indigo-600" />
                      Portfolio Brands ({dbBrands.length})
                    </h3>
                    <div className="space-y-3">
                      {dbBrands.map((brand) => (
                        <div key={brand.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                          <div className="flex items-center gap-3">
                            <img src={brand.image} className="w-10 h-10 rounded-lg object-cover" alt="" />
                            <div className="text-sm font-bold truncate max-w-[150px] dark:text-white">{brand.name}</div>
                          </div>
                          <button onClick={() => deleteBrand(brand.id)} className="p-1 text-slate-400 hover:text-red-500 transition-all">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* User Roles Management */}
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
                      <Users className="w-5 h-5 text-purple-600" />
                      User Roles ({dbUsers.length})
                    </h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                      {dbUsers.map((u) => (
                        <div key={u.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:border-purple-200 dark:hover:border-purple-900/50 transition-all">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative">
                              <img src={u.photoURL || 'https://picsum.photos/seed/user/100/100'} className="w-10 h-10 rounded-full object-cover shrink-0 border-2 border-white dark:border-slate-700" alt="" />
                              {u.role === 'admin' && (
                                <div className="absolute -top-1 -right-1 w-4 h-4 bg-purple-600 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-800">
                                  <Lock className="w-2 h-2 text-white" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold truncate dark:text-white">{u.displayName || 'Anonymous User'}</div>
                              <div className="text-[10px] text-slate-400 truncate font-medium">{u.email}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <select 
                              value={u.role || 'user'}
                              onChange={(e) => updateUserRole(u.id, e.target.value)}
                              disabled={u.email === 'karimrohid2@gmail.com'}
                              className={`text-[10px] font-bold px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 border outline-none transition-all ${u.role === 'admin' ? 'border-purple-200 text-purple-600 dark:border-purple-900/50' : 'border-slate-200 dark:border-slate-600 dark:text-white'} ${u.email === 'karimrohid2@gmail.com' ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
          {activeTab === 'careers' && (
            <section className="px-6 py-20 max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold mb-4 dark:text-white">Join Our Team</h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">Help us build the future of e-commerce. We're always looking for passionate individuals to join our mission.</p>
              </div>

              <div className="grid gap-6">
                {jobs.map((job) => (
                  <motion.div 
                    key={job.id}
                    whileHover={{ scale: 1.01 }}
                    className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold dark:text-white">{job.title}</h3>
                        <span className="px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-[10px] font-bold uppercase tracking-widest">{job.type}</span>
                      </div>
                      <div className="flex gap-4 text-sm text-slate-500 dark:text-slate-400 font-medium">
                        <div className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {job.department}
                        </div>
                        <div className="flex items-center gap-1">
                          <Globe className="w-4 h-4" />
                          {job.location}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedJobId(job.id)}
                      className="px-8 py-3 bg-slate-900 dark:bg-slate-800 text-white rounded-2xl font-bold hover:bg-slate-800 dark:hover:bg-slate-700 transition-all"
                    >
                      View Details
                    </button>
                  </motion.div>
                ))}
              </div>

              {/* Job Detail Modal */}
              <AnimatePresence>
                {selectedJobId && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6"
                    onClick={() => setSelectedJobId(null)}
                  >
                    <motion.div 
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.9, y: 20 }}
                      className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[3rem] p-8 md:p-12 relative"
                      onClick={e => e.stopPropagation()}
                    >
                      <button 
                        onClick={() => setSelectedJobId(null)}
                        className="absolute top-8 right-8 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                      >
                        <X className="w-6 h-6 dark:text-white" />
                      </button>

                      {(() => {
                        const job = jobs.find(j => j.id === selectedJobId);
                        if (!job) return null;
                        return (
                          <div className="space-y-8">
                            <div>
                              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
                                {job.department} • {job.location}
                              </div>
                              <h2 className="text-3xl md:text-4xl font-bold dark:text-white">{job.title}</h2>
                            </div>

                            <div className="space-y-4">
                              <h3 className="text-xl font-bold dark:text-white">About the Role</h3>
                              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{job.description}</p>
                            </div>

                            <div className="space-y-4">
                              <h3 className="text-xl font-bold dark:text-white">Requirements</h3>
                              <ul className="space-y-3">
                                {job.requirements.map((req, i) => (
                                  <li key={i} className="flex items-start gap-3 text-slate-500 dark:text-slate-400">
                                    <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                    <span>{req}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
                              <button 
                                onClick={() => {
                                  setActiveTab('home');
                                  setSelectedJobId(null);
                                  setTimeout(() => {
                                    const contactSection = document.getElementById('contact');
                                    contactSection?.scrollIntoView({ behavior: 'smooth' });
                                  }, 100);
                                }}
                                className="w-full py-4 bg-amber-600 text-white rounded-2xl font-bold hover:bg-amber-700 transition-all shadow-xl shadow-amber-900/20"
                              >
                                Apply for this Position
                              </button>
                            </div>
                          </div>
                        );
                      })()}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          )}

          {activeTab === 'profile' && user && (
            <section className="px-6 py-20 max-w-4xl mx-auto">
              <div className="flex flex-col md:flex-row gap-12">
                {/* Profile Sidebar */}
                <div className="md:w-1/3 space-y-8">
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm text-center">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl mx-auto mb-6 relative group">
                      <img src={dbUserData?.photoURL || user.photoURL || ''} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <UserIcon className="text-white w-8 h-8" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold dark:text-white">{dbUserData?.displayName || user.displayName}</h2>
                    <p className="text-slate-500 text-sm mb-4">{user.email}</p>
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-xs font-bold uppercase tracking-widest">
                      <Award className="w-3 h-3" />
                      {userRole}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 dark:text-white">
                      <Target className="w-5 h-5 text-amber-600" />
                      Saved Tools
                    </h3>
                    <div className="space-y-3">
                      {dbUserData?.savedTools?.length > 0 ? (
                        dbUserData.savedTools.map((toolId: string) => {
                          const tool = tools.find(t => t.id === toolId);
                          return tool ? (
                            <div key={toolId} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                              <div className={`w-8 h-8 rounded-lg ${tool.color} flex items-center justify-center text-white`}>
                                {React.cloneElement(tool.icon as React.ReactElement, { className: "w-4 h-4" })}
                              </div>
                              <span className="text-sm font-bold dark:text-white">{tool.title}</span>
                            </div>
                          ) : null;
                        })
                      ) : (
                        <p className="text-sm text-slate-400 italic">No tools saved yet.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Profile Main Content */}
                <div className="md:w-2/3 space-y-8">
                  <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-2xl font-bold mb-8 dark:text-white">Edit Profile</h3>
                    <form onSubmit={handleProfileUpdate} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Display Name</label>
                        <input 
                          type="text" 
                          value={profileForm.displayName}
                          onChange={e => setProfileForm({...profileForm, displayName: e.target.value})}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all dark:text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Photo URL</label>
                        <input 
                          type="text" 
                          value={profileForm.photoURL}
                          onChange={e => setProfileForm({...profileForm, photoURL: e.target.value})}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-4 outline-none focus:border-amber-500 transition-all dark:text-white"
                        />
                      </div>
                      <button 
                        type="submit"
                        disabled={profileStatus === 'submitting'}
                        className="w-full bg-amber-600 text-white py-4 rounded-2xl font-bold hover:bg-amber-700 transition-all shadow-xl shadow-amber-900/20 flex items-center justify-center gap-2 disabled:bg-slate-400"
                      >
                        {profileStatus === 'submitting' ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                        {profileStatus === 'submitting' ? 'Saving...' : profileStatus === 'success' ? 'Saved!' : 'Update Profile'}
                      </button>
                    </form>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-2xl font-bold mb-8 dark:text-white">Course Progress</h3>
                    <div className="space-y-8">
                      {dbUserData?.courseProgress && Object.keys(dbUserData.courseProgress).length > 0 ? (
                        Object.entries(dbUserData.courseProgress).map(([courseId, progress]: [string, any]) => {
                          const course = dbCourses.find(c => c.id === courseId);
                          return (
                            <div key={courseId}>
                              <div className="flex justify-between items-center mb-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                                    <BookOpen className="w-5 h-5" />
                                  </div>
                                  <span className="font-bold dark:text-white">{course?.title || 'Unknown Course'}</span>
                                </div>
                                <span className="text-sm font-bold text-amber-600">{progress}%</span>
                              </div>
                              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${progress}%` }}
                                  className="h-full bg-amber-600"
                                />
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                          <p className="text-slate-500 font-medium">You haven't started any courses yet.</p>
                          <button 
                            onClick={() => setActiveTab('courses')}
                            className="mt-4 text-amber-600 font-bold hover:underline"
                          >
                            Browse Courses
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
          {activeTab === 'dashboard' && user && (
            <section className="px-6 py-20 max-w-6xl mx-auto">
              <div className="flex items-center gap-6 mb-12">
                <div className="w-20 h-20 rounded-3xl overflow-hidden border-4 border-white shadow-xl">
                  <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold">Welcome back, {user.displayName?.split(' ')[0]}!</h2>
                  <p className="text-slate-500">Track your progress and access your saved tools.</p>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-amber-600" />
                      Course Progress
                    </h3>
                    <div className="space-y-6">
                      {dbUserData?.courseProgress && Object.keys(dbUserData.courseProgress).length > 0 ? (
                        Object.entries(dbUserData.courseProgress).map(([courseId, progress]: [string, any]) => {
                          const course = dbCourses.find(c => c.id === courseId);
                          return (
                            <div key={courseId}>
                              <div className="flex justify-between text-sm font-bold mb-2">
                                <span>{course?.title || 'Unknown Course'}</span>
                                <span>{progress}%</span>
                              </div>
                              <div className="h-2 bg-slate-50 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-600" style={{ width: `${progress}%` }} />
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-sm text-slate-400 italic">No courses in progress.</p>
                      )}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-orange-500" />
                      Quick Actions
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: "Find Niche", icon: <Target />, color: "bg-amber-50 text-amber-600", action: () => setActiveTab('tools') },
                        { label: "Analyze Trends", icon: <TrendingUp />, color: "bg-slate-50 text-slate-600", action: () => setActiveTab('tools') },
                        { label: "New Store", icon: <ShoppingBag />, color: "bg-purple-50 text-purple-600", action: () => setActiveTab('services') },
                        { label: "Support", icon: <MessageSquare />, color: "bg-pink-50 text-pink-600", action: () => setChatOpen(true) },
                      ].map((a, i) => (
                        <button key={i} onClick={a.action} className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${a.color}`}>
                            {a.icon}
                          </div>
                          <span className="text-xs font-bold">{a.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {userRole === 'admin' && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-8 rounded-[2.5rem] border border-amber-100 dark:border-amber-800 shadow-sm">
                      <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-amber-600 dark:text-amber-400">
                        <Lock className="w-5 h-5" />
                        Admin Access
                      </h3>
                      <div className="flex gap-4">
                        <button 
                          onClick={() => setActiveTab('admin')}
                          className="px-6 py-3 bg-amber-600 text-white rounded-xl font-bold text-sm hover:bg-amber-700 transition-all"
                        >
                          Go to Admin Dashboard
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-8">
                  <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white">
                    <h3 className="text-xl font-bold mb-4">Upgrade to Pro</h3>
                    <p className="text-slate-400 text-sm mb-6">Unlock all AI tools, premium courses, and 1-on-1 mentorship.</p>
                    <button className="w-full py-4 bg-amber-600 rounded-2xl font-bold hover:bg-amber-500 transition-all">Go Premium</button>
                  </div>

                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h3 className="text-xl font-bold mb-4">Upcoming Events</h3>
                    <div className="space-y-4">
                      {[
                        { title: "Live Q&A with Rohid", date: "Tomorrow, 6 PM" },
                        { title: "2026 Trend Webinar", date: "Oct 15, 4 PM" }
                      ].map((e, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                          <div className="text-sm font-bold">{e.title}</div>
                          <div className="text-xs text-slate-400">{e.date}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
        </main>

        {/* AI Chatbot */}
        <div className="fixed bottom-6 right-6 z-50">
          <AnimatePresence>
            {chatOpen && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="absolute bottom-20 right-0 w-[350px] h-[500px] bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden"
              >
                <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center">
                      <Bot className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold">Nexa AI</div>
                      <div className="text-[10px] text-amber-400 font-bold uppercase tracking-widest">Online Assistant</div>
                    </div>
                  </div>
                  <button onClick={() => setChatOpen(false)} className="p-2 hover:bg-white/10 rounded-lg transition-all">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-amber-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none flex gap-1">
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleChatSubmit} className="p-4 border-t border-slate-100 flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Ask anything..." 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-sm outline-none focus:border-amber-500 transition-all"
                  />
                  <button type="submit" className="p-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-all">
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setChatOpen(!chatOpen)}
            className="w-16 h-16 bg-amber-600 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-amber-900/40 hover:scale-110 transition-all active:scale-95"
          >
            {chatOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
          </button>
        </div>

        {/* Footer */}
        <footer className="py-12 px-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center text-white">
                <Rocket className="w-5 h-5" />
              </div>
              <span className="font-display font-bold text-lg tracking-tight dark:text-white">Nexa Sphere</span>
            </div>
            <div className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest flex items-center gap-4">
              <span>© 2026 Nexa Sphere • by Rohid</span>
              <button onClick={() => setActiveTab('careers')} className="hover:text-amber-600 transition-colors">Careers</button>
            </div>
            <div className="flex gap-6">
              <Youtube className="w-5 h-5 text-slate-400 hover:text-red-500 cursor-pointer transition-colors" />
              <Smartphone className="w-5 h-5 text-slate-400 hover:text-amber-500 cursor-pointer transition-colors" />
              <Globe className="w-5 h-5 text-slate-400 hover:text-amber-500 cursor-pointer transition-colors" />
            </div>
          </div>
        </footer>

        {/* Modals */}
        <AnimatePresence>
          {confirmRoleChange && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] p-8 md:p-10 shadow-2xl text-center"
              >
                <div className="w-20 h-20 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <X className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold mb-4 dark:text-white">Confirm Self-Demotion</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                  You are about to demote yourself to a regular user. You will immediately lose access to the Admin Dashboard. Are you sure you want to proceed?
                </p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setConfirmRoleChange(null)}
                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmUpdateUserRole}
                    className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-xl shadow-red-200 dark:shadow-red-900/20"
                  >
                    Yes, Demote Me
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {confirmDelete && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] p-8 md:p-10 shadow-2xl text-center"
              >
                <div className="w-20 h-20 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <X className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold mb-4 dark:text-white">Confirm Deletion</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                  Are you sure you want to delete this {confirmDelete.type}? This action cannot be undone.
                </p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setConfirmDelete(null)}
                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={async () => {
                      try {
                        await confirmDelete.action();
                        setConfirmDelete(null);
                      } catch (error) {
                        handleFirestoreError(error, OperationType.DELETE, confirmDelete.type + 's');
                      }
                    }}
                    className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-xl shadow-red-200 dark:shadow-red-900/20"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}
