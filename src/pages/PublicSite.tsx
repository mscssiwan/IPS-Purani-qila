import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  GraduationCap,
  Landmark,
  Library,
  Mail,
  MapPin,
  Menu,
  MonitorPlay,
  Pause,
  Phone,
  Play,
  Shield,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { RealisticWavingFlag } from '../components/RealisticWavingFlag';
import { SafeImage } from '../components/SafeImage';
import { useSchool } from '../context/SchoolContext';
import { CAMPUS_ASSETS } from '../data/seedData';
import { AppRoute, DisclosureDoc } from '../types';

interface PublicSiteProps {
  onOpenLogin: (mode: 'student' | 'teacher') => void;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Academics', href: '#academics' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Notice Board', href: '#notices' },
  { label: 'Mandatory Disclosure', href: '#disclosure' },
  { label: 'Contact Us', href: '#contact' },
];

function useCounter(target: number, active: boolean, duration = 1300) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return val;
}

export const PublicSite: React.FC<PublicSiteProps> = ({ onOpenLogin, onNavigate }) => {
  const { settings, disclosureDocs, notices, events, gallery, submitContactForm, pushToast } =
    useSchool();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [noticeFilter, setNoticeFilter] = useState<string>('All');
  const [previewDoc, setPreviewDoc] = useState<DisclosureDoc | null>(null);

  // Contact form
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSubject, setFormSubject] = useState('Admission Enquiry (2027-28)');
  const [formMessage, setFormMessage] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const statsRef = useRef<HTMLDivElement | null>(null);

  const studentCount = useCounter(1480, statsVisible);
  const facultyCount = useCounter(48, statsVisible);
  const passRateCount = useCounter(994, statsVisible); // divide by 10 -> 99.4%
  const campusCount = useCounter(28, statsVisible); // 28 years of legacy

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const reveals = document.querySelectorAll('[data-reveal]');
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            entry.target.classList.remove('reveal-hidden');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Safe active slide index if clerk deletes gallery photos
  const safeSlide = gallery.length > 0 ? activeSlide % gallery.length : 0;

  useEffect(() => {
    if (!autoPlay || gallery.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % gallery.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoPlay, gallery.length]);

  const filteredNotices = useMemo(() => {
    if (noticeFilter === 'All') return notices;
    return notices.filter((n) => n.category === noticeFilter);
  }, [notices, noticeFilter]);

  const marqueeItems = useMemo(() => {
    const urgentTitles = notices.slice(0, 4).map((n) => `${n.title} (${n.date})`);
    return [settings.tickerBanner, ...urgentTitles];
  }, [settings.tickerBanner, notices]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim() || !formMessage.trim()) {
      pushToast({
        type: 'error',
        title: 'Please complete required fields',
        description: 'Name, phone number, and message are required.',
      });
      return;
    }
    submitContactForm({
      name: formName.trim(),
      phone: formPhone.trim(),
      email: formEmail.trim(),
      subject: formSubject,
      message: formMessage.trim(),
    });
    setFormSubmitted(true);
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormMessage('');
    pushToast({
      type: 'success',
      title: 'Enquiry received',
      description: 'Our admissions desk will contact you within one working day.',
    });
  };

  const facilityCards = [
    {
      title: 'Composite Science Labs',
      detail: 'Physics, Chemistry & Biology practical wings equipped for CBSE secondary and senior secondary board experiments.',
      meta: '3 Dedicated Labs · Safety Certified',
      image: CAMPUS_ASSETS.scienceLab,
      icon: FlaskConical,
      floatClass: 'animate-float-slow',
    },
    {
      title: 'Central Reference Library',
      detail: 'Calm sunlit reading hall with 14,500+ books, NCERT archives, Olympiad sets, and daily national newspapers.',
      meta: '14,500+ Volumes · Silent Study Wing',
      image: CAMPUS_ASSETS.schoolLibrary,
      icon: Library,
      floatClass: 'animate-float-delayed',
    },
    {
      title: 'Smart Interactive Classrooms',
      detail: 'Bright classrooms outfitted with interactive flat-panel displays for visual concepts across Mathematics and Sciences.',
      meta: '36 Digital Rooms · Fiber Connected',
      image: CAMPUS_ASSETS.smartClassroom,
      icon: MonitorPlay,
      floatClass: 'animate-float-slow',
    },
    {
      title: 'Sports & Athletic Complex',
      detail: '200m running track, basketball court, football field, and cricket practice nets guided by certified coaches.',
      meta: '6.5 Acre Grounds · Inter-House League',
      image: CAMPUS_ASSETS.sportsComplex,
      icon: Trophy,
      floatClass: 'animate-float-delayed',
    },
  ];

  const academicTracks = [
    {
      number: '01',
      title: 'Foundation Wing (Nursery – Class V)',
      description:
        'Phonetics, numeracy, bilingual reading habits, guided outdoor play, and foundational moral discipline.',
      subjects: 'English · Hindi · Mathematics · EVS · Art & Craft',
    },
    {
      number: '02',
      title: 'Middle Wing (Classes VI – VIII)',
      description:
        'Concept-driven inquiry introducing laboratory demonstrations, computer coding fundamentals, and structured debate.',
      subjects: 'Science · Social Science · Maths · Sanskrit/Urdu · Computer',
    },
    {
      number: '03',
      title: 'Secondary Wing (Classes IX – X)',
      description:
        'Focused CBSE Board preparation with weekly diagnostic tests, NCERT mastery, and practical assessment labs.',
      subjects: 'Maths (Standard/Basic) · Science · SST · English · Hindi',
    },
    {
      number: '04',
      title: 'Senior Secondary (Classes XI – XII)',
      description:
        'Dedicated Science (PCM/PCB), Commerce, and Humanities streams paired with JEE/NEET/CUET foundation mentorship.',
      subjects: 'Physics · Chemistry · Maths/Bio · Accountancy · Economics',
    },
  ];

  return (
    <div id="home" className="relative min-h-screen text-white overflow-x-clip">
      {/* FIXED FULL-SCREEN FOUNDER PORTRAIT PARALLAX BACKGROUND */}
      <div
        className="fixed inset-0 z-0 pointer-events-none bg-cover bg-no-repeat"
        style={{
          backgroundImage: `url(${settings.founderPhotoUrl})`,
          backgroundPosition: '50% 18%',
        }}
        aria-hidden="true"
      />
      {/* Deep emerald modern Islamic gradient scrim preserving clear visibility of the founder portrait */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(4,30,23,0.74) 0%, rgba(6,44,34,0.52) 34%, rgba(4,30,23,0.68) 68%, rgba(4,30,23,0.90) 100%)',
        }}
        aria-hidden="true"
      />
      {/* Subtle modern Islamic 8-point geometric lattice overlay */}
      <div
        className="fixed inset-0 z-0 pointer-events-none islamic-pattern-overlay opacity-75"
        aria-hidden="true"
      />
      {/* FIXED WAVING INDIAN NATIONAL FLAG (TIRANGA) — Transparent cloth wave pinned in upper-right hero */}
      <div
        className="fixed top-[146px] right-2 sm:top-[152px] sm:right-5 lg:top-[156px] lg:right-8 z-0 pointer-events-none"
        aria-hidden="true"
      >
        <RealisticWavingFlag />
      </div>

      {/* TOP NAVIGATION HEADER */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-[#041E17]/94 backdrop-blur-md border-b border-white/10 shadow-lg'
            : 'bg-[#041E17]/65 backdrop-blur-sm border-b border-white/10'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <a
            href="#home"
            className="flex items-center gap-2.5 text-white whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg rotate-45 bg-[#D4AF37] text-[#041E17] font-display font-bold text-[11px] flex items-center justify-center shrink-0 shadow-sm ring-1 ring-[#EAD282]/70">
              <span className="-rotate-45">IPS</span>
            </span>
            <span className="font-display text-base xl:text-lg font-semibold tracking-tight whitespace-nowrap ml-0.5">
              {settings.shortName}
            </span>
          </a>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-slate-100">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-[#EAD282] transition-colors whitespace-nowrap shrink-0 py-1"
              >
                {item.label === 'Mandatory Disclosure' ? 'Disclosure' : item.label}
              </a>
            ))}
          </nav>

          {/* Compact Nav for medium/lg screens */}
          <nav className="hidden lg:flex xl:hidden items-center gap-3 text-xs font-medium text-slate-100">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-[#EAD282] transition-colors whitespace-nowrap shrink-0 py-1"
              >
                {item.label === 'Mandatory Disclosure' ? 'Disclosure' : item.label}
              </a>
            ))}
          </nav>

          {/* LOGIN BUTTONS */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onOpenLogin('student')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#D4AF37] hover:bg-[#EAD282] text-[#041E17] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Student Login
            </button>
            <button
              onClick={() => onOpenLogin('teacher')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#EAD282]/40 hover:border-[#EAD282] hover:text-[#EAD282] text-white bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Teacher Login
            </button>

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 text-white hover:bg-white/10 rounded-lg cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ALL PANELS BAR — Direct one-click access to all management & academic portals */}
        <div className="border-t border-[#EAD282]/15 bg-[#031712]/90">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-10 flex items-center justify-between gap-4 overflow-x-auto">
            <span className="text-[11px] font-medium text-[#EAD282] whitespace-nowrap shrink-0">
              All Panels:
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => onNavigate('sys-admin')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white/5 hover:bg-[#D4AF37] hover:text-[#041E17] text-slate-100 border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shield className="w-3 h-3" />
                Admin Panel
              </button>
              <button
                onClick={() => onNavigate('principal-desk')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white/5 hover:bg-[#D4AF37] hover:text-[#041E17] text-slate-100 border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Landmark className="w-3 h-3" />
                Principal Panel
              </button>
              <button
                onClick={() => onNavigate('office-clerk')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white/5 hover:bg-[#D4AF37] hover:text-[#041E17] text-slate-100 border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ClipboardList className="w-3 h-3" />
                Clerk Panel
              </button>
              <button
                onClick={() => onNavigate('teacher')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white/5 hover:bg-[#D4AF37] hover:text-[#041E17] text-slate-100 border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-3 h-3" />
                Teacher Panel
              </button>
              <button
                onClick={() => onNavigate('student')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white/5 hover:bg-[#D4AF37] hover:text-[#041E17] text-slate-100 border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <GraduationCap className="w-3 h-3" />
                Student Panel
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#041E17]/98 backdrop-blur-md border-t border-white/10 px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 text-sm text-slate-200 hover:bg-white/10 hover:text-[#EAD282] rounded-lg"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="pt-3 border-t border-white/10">
              <p className="text-[11px] font-medium text-[#EAD282] mb-2">Explore All Panels</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('sys-admin');
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-white/5 hover:bg-white/10 rounded-lg"
                >
                  <Shield className="w-3.5 h-3.5 text-[#EAD282]" />
                  Admin Panel
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('principal-desk');
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-white/5 hover:bg-white/10 rounded-lg"
                >
                  <Landmark className="w-3.5 h-3.5 text-[#EAD282]" />
                  Principal Panel
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('office-clerk');
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-white/5 hover:bg-white/10 rounded-lg"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-[#EAD282]" />
                  Clerk Panel
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('teacher');
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-white/5 hover:bg-white/10 rounded-lg"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#EAD282]" />
                  Teacher Panel
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('student');
                  }}
                  className="col-span-2 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-white/5 hover:bg-white/10 rounded-lg"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-[#EAD282]" />
                  Student Panel
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin('student');
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg bg-[#D4AF37] text-[#041E17]"
              >
                <GraduationCap className="w-4 h-4" />
                Student Login
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin('teacher');
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg border border-white/25 text-white"
              >
                <BookOpen className="w-4 h-4" />
                Teacher Login
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN SCROLLABLE CONTENT */}
      <main className="relative z-10 pt-[104px]">
        {/* Auto-Scrolling Marquee Notice Ticker */}
        <div className="bg-[#041E17]/82 border-b border-[#D4AF37]/25 backdrop-blur-sm overflow-hidden">
          <div className="max-w-[1440px] mx-auto flex items-center">
            <div className="px-4 py-2 bg-[#D4AF37] text-[#041E17] text-xs font-bold tracking-wide shrink-0 whitespace-nowrap z-10">
              Announcements
            </div>
            <div className="overflow-hidden flex-1 py-2">
              <div className="animate-marquee text-xs font-medium text-slate-100">
                {[...marqueeItems, ...marqueeItems].map((line, i) => (
                  <span key={i} className="inline-flex items-center mx-6 whitespace-nowrap">
                    <span>{line}</span>
                    <span className="ml-6 text-[#EAD282]" aria-hidden="true">
                      •
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* HERO SECTION — Open breathing room so founder's face shines right behind */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28 min-h-[78vh] flex flex-col justify-between">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#EAD282] tracking-wide mb-3">
              CBSE Affiliated Senior Secondary School · Affiliation No. {settings.affiliationNo}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-semibold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
              {settings.schoolName}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-xl">
              {settings.tagline}. Providing structured academics, modern laboratories, disciplined sports, and transparent digital school records in {settings.cityState}.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#disclosure"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#EAD282] text-[#041E17] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" />
                Mandatory Public Disclosure
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/30 bg-[#062C22]/50 hover:bg-[#062C22]/80 text-white text-sm font-semibold backdrop-blur-sm transition-colors whitespace-nowrap"
              >
                Admission Enquiry
              </a>
            </div>
          </div>

          {/* Subtle founder tribute caption anchored lower-right */}
          <div className="mt-14 lg:mt-20 flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-t border-white/15 pt-6">
            <div className="max-w-md">
              <p className="text-xs text-[#EAD282] font-medium">
                {settings.founderTitle}
              </p>
              <p className="font-display text-xl text-white mt-0.5">{settings.founderName}</p>
              <p className="text-xs text-slate-200/85 mt-1.5 leading-relaxed">
                “{settings.founderQuote}”
              </p>
            </div>
            <div className="text-xs text-slate-200/80 font-mono tabular-nums space-y-1 sm:text-right shrink-0">
              <div>School Code: {settings.schoolCode}</div>
              <div>UDISE: {settings.udiseCode}</div>
              <div>Est. {settings.establishedYear} · {settings.cityState}</div>
            </div>
          </div>
        </section>

        {/* ANIMATED STATISTICS STRIP */}
        <section ref={statsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/15 rounded-2xl overflow-hidden border border-white/15 backdrop-blur-md">
            <div className="bg-[#062C22]/78 px-6 py-7">
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#EAD282] tabular-nums">
                {studentCount.toLocaleString('en-IN')}+
              </p>
              <p className="text-sm text-white font-medium mt-1">Enrolled Students</p>
              <p className="text-xs text-slate-300 mt-0.5">Nursery to Class XII</p>
            </div>
            <div className="bg-[#062C22]/78 px-6 py-7">
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#EAD282] tabular-nums">
                {facultyCount}
              </p>
              <p className="text-sm text-white font-medium mt-1">Qualified Educators</p>
              <p className="text-xs text-slate-300 mt-0.5">PGT, TGT & PRT Faculty</p>
            </div>
            <div className="bg-[#062C22]/78 px-6 py-7">
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#EAD282] tabular-nums">
                {(passRateCount / 10).toFixed(1)}%
              </p>
              <p className="text-sm text-white font-medium mt-1">CBSE Board Pass Rate</p>
              <p className="text-xs text-slate-300 mt-0.5">Last 5 Academic Sessions</p>
            </div>
            <div className="bg-[#062C22]/78 px-6 py-7">
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#EAD282] tabular-nums">
                {campusCount} Yrs
              </p>
              <p className="text-sm text-white font-medium mt-1">Academic Legacy</p>
              <p className="text-xs text-slate-300 mt-0.5">6.5 Acre Safe Campus</p>
            </div>
          </div>
        </section>

        {/* ABOUT US — Glass panel letting founder background breathe around margins */}
        <section id="about" data-reveal className="reveal-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-mt-20">
          <div className="bg-[#062C22]/80 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden grid lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 relative min-h-[280px]">
              <SafeImage
                src={CAMPUS_ASSETS.campusBuilding}
                alt="Indian Public School, Purani Qila, Siwan campus building"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#041E17]/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-white/90">
                <span>Main Academic Block, Siwan</span>
                <span className="font-mono">Est. {settings.establishedYear}</span>
              </div>
            </div>
            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#EAD282] mb-2">About Our Institution</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-white [text-wrap:balance]">
                Grounded values paired with disciplined CBSE rigor.
              </h2>
              <p className="mt-4 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                Founded with the vision of making quality English-medium senior secondary education accessible in Siwan, {settings.schoolName} blends structured NCERT academics with laboratory experimentation, athletics, and civic ethics.
              </p>
              <div className="mt-6 pt-6 border-t border-white/15 grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-semibold text-white">Structured Mentorship</p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Small class sections with regular parent reviews, APAAR/PEN verified records, and remedial doubt clinics.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">Transparent Governance</p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Annual CBSE safety audits, digital fee ledgers, and clear public disclosure documents accessible online.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ACADEMICS SECTION */}
        <section id="academics" data-reveal className="reveal-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-[#EAD282] mb-2">Academics & Curriculum</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white [text-wrap:balance]">
                Four progressive stages of learning
              </h2>
            </div>
            <p className="text-sm text-slate-200/85 max-w-md">
              Aligned with the National Education Policy (NEP) and CBSE assessment framework from Nursery through Class XII.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {academicTracks.map((track) => (
              <div
                key={track.number}
                className="bg-[#062C22]/80 backdrop-blur-md border border-white/15 rounded-2xl p-6 sm:p-7 hover:border-[#D4AF37]/50 transition-colors"
              >
                <span className="font-mono text-xs text-[#EAD282]">{track.number}.</span>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-white mt-2">
                  {track.title}
                </h3>
                <p className="text-sm text-slate-200 mt-2.5 leading-relaxed">
                  {track.description}
                </p>
                <p className="mt-4 pt-4 border-t border-white/10 text-xs text-slate-300 font-medium">
                  {track.subjects}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FACILITIES SECTION — Floating facility cards */}
        <section id="facilities" data-reveal className="reveal-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
          <div className="mb-10">
            <p className="text-xs font-medium text-[#EAD282] mb-2">Campus Infrastructure</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white [text-wrap:balance]">
              Facilities designed for daily discovery
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {facilityCards.map((fac) => {
              const Icon = fac.icon;
              return (
                <div
                  key={fac.title}
                  className={`${fac.floatClass} bg-[#062C22]/82 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden flex flex-col`}
                >
                  <div className="aspect-[4/3] overflow-hidden relative">
                    <SafeImage
                      src={fac.image}
                      alt={fac.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-[#EAD282] mb-2">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="text-[11px] font-medium text-slate-300">{fac.meta}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white leading-snug">
                      {fac.title}
                    </h3>
                    <p className="text-xs text-slate-200/85 mt-2 leading-relaxed">
                      {fac.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* INTERACTIVE AUTO-PLAYING PHOTO GALLERY CAROUSEL */}
        <section id="gallery" data-reveal className="reveal-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#EAD282] mb-2">Campus Gallery</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
                Life around the school
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAutoPlay((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-white/20 bg-[#062C22]/75 hover:bg-white/10 text-white cursor-pointer"
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {autoPlay ? 'Pause' : 'Play'}
              </button>
              <button
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + gallery.length) % Math.max(gallery.length, 1))
                }
                className="p-2 rounded-lg border border-white/20 bg-[#062C22]/75 hover:bg-white/10 text-white cursor-pointer"
                aria-label="Previous gallery photo"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveSlide((prev) => (prev + 1) % Math.max(gallery.length, 1))}
                className="p-2 rounded-lg border border-white/20 bg-[#062C22]/75 hover:bg-white/10 text-white cursor-pointer"
                aria-label="Next gallery photo"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {gallery.length > 0 ? (
            <div className="bg-[#062C22]/82 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden">
              <div className="relative aspect-[16/9] max-h-[520px] w-full overflow-hidden bg-slate-900">
                <SafeImage
                  key={gallery[safeSlide].id}
                  src={gallery[safeSlide].url}
                  alt={gallery[safeSlide].title}
                  className="w-full h-full object-cover transition-opacity duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#041E17]/90 via-[#041E17]/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="text-xs font-medium text-[#EAD282]">
                      {gallery[safeSlide].category} · {gallery[safeSlide].dateAdded}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1">
                      {gallery[safeSlide].title}
                    </h3>
                    <p className="text-sm text-slate-200 mt-1.5 leading-relaxed">
                      {gallery[safeSlide].caption}
                    </p>
                  </div>
                  <div className="font-mono text-xs text-slate-300 tabular-nums shrink-0">
                    {String(safeSlide + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
                  </div>
                </div>
              </div>

              {/* Thumbnail strip */}
              <div className="p-3 sm:p-4 grid grid-cols-3 sm:grid-cols-5 gap-2.5 bg-[#041E17]/70">
                {gallery.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSlide(idx);
                      setAutoPlay(false);
                    }}
                    className={`relative aspect-[16/10] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                      idx === safeSlide
                        ? 'border-[#EAD282] ring-2 ring-[#EAD282]/40 opacity-100'
                        : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-[#062C22]/80 border border-white/15 rounded-2xl p-12 text-center text-slate-300 text-sm">
              Gallery photos will appear here once uploaded by the school office.
            </div>
          )}
        </section>

        {/* NOTICE BOARD & UPCOMING EVENTS */}
        <section id="notices" data-reveal className="reveal-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Public Notice Board */}
            <div className="lg:col-span-7 bg-[#062C22]/84 backdrop-blur-md border border-white/15 rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-medium text-[#EAD282]">Official Circulars</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-0.5">
                    Notice Board
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['All', 'Examination', 'Admission', 'Circular', 'Holiday'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setNoticeFilter(cat)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        noticeFilter === cat
                          ? 'bg-[#D4AF37] text-[#041E17]'
                          : 'bg-white/10 text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-white/10">
                {filteredNotices.map((notice) => (
                  <article key={notice.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
                      <span>
                        {notice.category} · {notice.date}
                        {notice.urgent ? ' · Priority' : ''}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white mt-1 leading-snug">
                      {notice.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200/85 mt-1.5 leading-relaxed">
                      {notice.summary}
                    </p>
                  </article>
                ))}
                {filteredNotices.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-300">
                    No notices found in this category.
                  </p>
                )}
              </div>
            </div>

            {/* Upcoming School Events */}
            <div className="lg:col-span-5 bg-[#062C22]/84 backdrop-blur-md border border-white/15 rounded-2xl p-6 sm:p-8">
              <div className="mb-6">
                <p className="text-xs font-medium text-[#EAD282]">Academic Calendar</p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-0.5">
                  Upcoming Events
                </h2>
              </div>

              <div className="space-y-4">
                {events.map((evt) => (
                  <div
                    key={evt.id}
                    className="pb-4 border-b border-white/10 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center gap-2 text-xs text-[#EAD282] font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{evt.date}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-300">{evt.category}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-white mt-1">
                      {evt.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1">{evt.venue}</p>
                    <p className="text-xs text-slate-200/80 mt-1 leading-relaxed">
                      {evt.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* MANDATORY PUBLIC DISCLOSURE (CBSE APPENDIX IX) */}
        <section id="disclosure" data-reveal className="reveal-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50">
              <div>
                <p className="text-xs font-semibold text-[#9E7A1E]">
                  CBSE Appendix IX · Mandatory Public Disclosure
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
                  Compliance, Safety & Affiliation Documents
                </h2>
              </div>
              <div className="text-xs font-mono text-slate-600 tabular-nums space-y-0.5 md:text-right">
                <div>Affiliation No: {settings.affiliationNo}</div>
                <div>School Code: {settings.schoolCode}</div>
                <div>UDISE Code: {settings.udiseCode}</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100/80 text-xs font-semibold text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-6 whitespace-nowrap">Code</th>
                    <th className="py-3.5 px-4">Document / Certificate</th>
                    <th className="py-3.5 px-4 hidden md:table-cell">Issuing Authority</th>
                    <th className="py-3.5 px-4 whitespace-nowrap hidden sm:table-cell">Validity</th>
                    <th className="py-3.5 px-6 text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {disclosureDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {doc.code}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-900">{doc.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5 font-mono">
                          Ref: {doc.documentNo}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600 hidden md:table-cell">
                        {doc.authority}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-700 whitespace-nowrap hidden sm:table-cell">
                        {doc.validUpto}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-[#062C22] hover:text-white hover:border-[#062C22] text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* CONTACT US SECTION */}
        <section id="contact" data-reveal className="reveal-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 pb-24 scroll-mt-20">
          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 bg-[#062C22]/86 backdrop-blur-md border border-white/15 rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#EAD282] mb-2">Contact & Admissions</p>
                <h2 className="font-display text-3xl font-semibold text-white">
                  Visit the campus office
                </h2>
                <p className="text-sm text-slate-200/85 mt-3 leading-relaxed">
                  Our front office operates Monday through Saturday from 8:00 AM to 2:30 PM for admissions, transfer certificates, and parent queries.
                </p>

                <div className="mt-8 space-y-4 text-sm text-slate-100">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#EAD282] mt-1 shrink-0" />
                    <span>{settings.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#EAD282] shrink-0" />
                    <span className="font-mono">{settings.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#EAD282] shrink-0" />
                    <span>{settings.email}</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/15 text-xs text-slate-300">
                CBSE Affiliation No. {settings.affiliationNo} · School Code {settings.schoolCode}
              </div>
            </div>

            <div className="lg:col-span-7 bg-white text-slate-900 rounded-2xl p-7 sm:p-9 border border-slate-200 shadow-2xl">
              <h3 className="font-display text-2xl font-semibold text-slate-900">
                Send an enquiry
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Submit student admission or academic questions directly to the school office.
              </p>

              {formSubmitted ? (
                <div className="mt-6 p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                  <p className="font-semibold text-base">Thank you for reaching out.</p>
                  <p className="text-sm">
                    Your enquiry has been logged with the school front office. Our coordinator will respond on your phone number shortly.
                  </p>
                  <button
                    onClick={() => setFormSubmitted(false)}
                    className="mt-2 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Parent / Guardian Name *
                      </label>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Rajesh Kumar"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#062C22]/20 focus:border-[#062C22]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="+91 98350 XXXXX"
                        className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#062C22]/20 focus:border-[#062C22]"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="parent@example.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#062C22]/20 focus:border-[#062C22]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Enquiry Subject
                      </label>
                      <select
                        value={formSubject}
                        onChange={(e) => setFormSubject(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#062C22]/20 focus:border-[#062C22]"
                      >
                        <option>Admission Enquiry (2027-28)</option>
                        <option>Transfer Certificate / Records</option>
                        <option>Fee Structure & Transport</option>
                        <option>General Academic Query</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Message *
                    </label>
                    <textarea
                      rows={4}
                      value={formMessage}
                      onChange={(e) => setFormMessage(e.target.value)}
                      placeholder="Write student class sought or question..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#062C22]/20 focus:border-[#062C22]"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#062C22] hover:bg-[#0A4032] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Submit Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER — Zero hidden staff portal links */}
      <footer className="relative z-10 bg-[#041E17]/96 border-t border-white/10 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-semibold text-white">{settings.schoolName}</p>
            <p className="text-xs text-slate-400 mt-1">
              {settings.address} · CBSE Affiliation No. {settings.affiliationNo}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <a href="#about" className="hover:text-[#EAD282]">About</a>
            <a href="#academics" className="hover:text-[#EAD282]">Academics</a>
            <a href="#facilities" className="hover:text-[#EAD282]">Facilities</a>
            <a href="#gallery" className="hover:text-[#EAD282]">Gallery</a>
            <a href="#disclosure" className="hover:text-[#EAD282]">Disclosure</a>
            <a href="#contact" className="hover:text-[#EAD282]">Contact</a>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} {settings.schoolName}, {settings.cityState}. All rights reserved.
        </div>
      </footer>

      {/* MANDATORY DISCLOSURE PDF PREVIEW MODAL */}
      {previewDoc && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#041E17]/80 backdrop-blur-sm p-4">
          <div className="animate-modal-in w-full max-w-2xl bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#062C22] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-mono text-[#EAD282]">
                  {previewDoc.code} · {previewDoc.fileSize}
                </p>
                <h3 className="font-display text-xl font-semibold">{previewDoc.title}</h3>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="text-slate-300 hover:text-white p-1.5 rounded-lg cursor-pointer"
                aria-label="Close document preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              {/* Realistic document sheet preview */}
              <div className="border border-slate-300 rounded-xl p-6 bg-slate-50/70 space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-slate-300 pb-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">ISSUING AUTHORITY</p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {previewDoc.authority}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-emerald-700 font-semibold whitespace-nowrap">
                    Verified Record
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-slate-500">Document Reference No.</p>
                    <p className="font-mono font-semibold text-slate-900 mt-0.5">
                      {previewDoc.documentNo}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Validity Status</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{previewDoc.validUpto}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Institution</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{settings.schoolName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">CBSE Affiliation / Code</p>
                    <p className="font-mono font-semibold text-slate-900 mt-0.5">
                      {settings.affiliationNo} / {settings.schoolCode}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-200">
                  {previewDoc.summary}
                </p>

                <p className="text-[11px] text-slate-500 italic">
                  Digital display copy uploaded under CBSE Mandatory Public Disclosure Appendix IX guidelines. Original signed copy is available for inspection at the Principal’s Office.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Print Copy
                </button>
                <button
                  onClick={() => {
                    pushToast({
                      type: 'success',
                      title: 'Sample PDF downloaded',
                      description: `${previewDoc.code}_${previewDoc.title.replace(/\s+/g, '_')}.pdf`,
                    });
                    setPreviewDoc(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#062C22] text-white hover:bg-[#0A4032] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Certificate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
