import React, { useState, useEffect } from 'react';
import { Menu, X, LogOut, Edit2, Save, Plus, Trash2, Copy, ChevronDown, Lock, Settings, Infinity, Clock, Heart, HelpCircle, Camera } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

// ===== SUPABASE CONFIG =====
const SUPABASE_URL = 'https://qlqgqwmprrjvdwovrwix.supabase.co';
const SUPABASE_KEY = 'sb_publishable_JfOaxa3q1VtN7Febzqru0Q_dtL34Xmh';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function HochzeitsApp() {
  const [currentPage, setCurrentPage] = useState('login');
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState(null);
  const [userCode, setUserCode] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [expandedTimeline, setExpandedTimeline] = useState(null);
  const [adminTab, setAdminTab] = useState('guests');
  const [loading, setLoading] = useState(true);
  const [envelopeOpen, setEnvelopeOpen] = useState(false); // Umschlag geöffnet
  const [cardOpen, setCardOpen] = useState(false); // Einladungskarte voll sichtbar

  // Sprache (DE/EN)
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('weddingLang') || 'ta'; } catch (e) { return 'ta'; }
  });
  useEffect(() => {
    try { localStorage.setItem('weddingLang', language); } catch (e) {}
  }, [language]);
  const [translating, setTranslating] = useState(false);
  const [descriptionEnDraft, setDescriptionEnDraft] = useState('');
  const [descriptionTaDraft, setDescriptionTaDraft] = useState('');
  const [coupleNamesTaDraft, setCoupleNamesTaDraft] = useState('');

  // Nur Admin-Passwort lokal
  const [adminPasswordDisplay, setAdminPasswordDisplay] = useState('');

  // Cloud: Aus Supabase laden
  const [siteContent, setSiteContent] = useState(null);
  const [cloudGuests, setCloudGuests] = useState([]);
  const [rsvpData, setRsvpData] = useState([]);
  const [faqList, setFaqList] = useState([]);

  // UI State
  const [loginData, setLoginData] = useState({ name: '', code: '' });
  const [adminLoginPassword, setAdminLoginPassword] = useState('');
  const [newGuestData, setNewGuestData] = useState({ name: '', password: '' });
  const [rsvpForm, setRsvpForm] = useState({ attending: null, adults: 1, children: 0 });
  const [newFaqQuestion, setNewFaqQuestion] = useState('');
  const [editingGuestId, setEditingGuestId] = useState(null);
  const [editingGuestData, setEditingGuestData] = useState({ name: '', password: '' });

  // ===== SUPABASE LOAD =====
  useEffect(() => {
    loadAllFromSupabase();
  }, []);

  useEffect(() => {
    setDescriptionEnDraft(siteContent?.descriptionEn || '');
  }, [siteContent?.descriptionEn]);

  useEffect(() => {
    setDescriptionTaDraft(siteContent?.descriptionTa || '');
  }, [siteContent?.descriptionTa]);

  useEffect(() => {
    setCoupleNamesTaDraft(siteContent?.coupleNamesTa || '');
  }, [siteContent?.coupleNamesTa]);

  const loadAllFromSupabase = async () => {
    try {
      setLoading(true);

      const { data: contentData } = await supabase
        .from('site_content')
        .select('*')
        .eq('id', 1)
        .single();

      if (contentData) {
        setSiteContent({
          coupleNames: contentData.couple_names,
          coupleNamesTa: contentData.couple_names_ta || '',
          weddingDate: contentData.wedding_date,
          weddingTime: contentData.wedding_time,
          venue: contentData.venue,
          address: contentData.address,
          description: contentData.description,
          descriptionEn: contentData.description_en || '',
          descriptionTa: contentData.description_ta || '',
          rsvpDeadline: contentData.rsvp_deadline,
          heroImage: contentData.hero_image,
          heroImagePosX: contentData.hero_image_pos_x ?? 50,
          heroImagePosY: contentData.hero_image_pos_y ?? 50,
          timeline: contentData.timeline || [],
          googleDriveLink: contentData.google_drive_link,
          googleDriveUploadLink: contentData.google_drive_upload_link,
          tabAvailability: contentData.tab_availability || { timeline: true, rsvp: true, faq: true, fotos: true },
          adminPassword: contentData.admin_password || 'Hochzeit2024'
        });
        setAdminPasswordDisplay(contentData.admin_password || 'Hochzeit2024');
      }

      const { data: guestsData } = await supabase.from('guests').select('*');
      setCloudGuests(guestsData || []);

      const { data: rsvpDataCloud } = await supabase.from('rsvp_responses').select('*');
      setRsvpData(rsvpDataCloud || []);

      const { data: faqDataCloud } = await supabase.from('faq').select('*');
      setFaqList(faqDataCloud || []);

      setLoading(false);
    } catch (error) {
      console.error('Supabase Error:', error);
      setLoading(false);
    }
  };

  // ===== SAVE FUNCTIONS =====
  const updateSiteContent = async (updates) => {
    const newContent = { ...siteContent, ...updates };
    setSiteContent(newContent);

    try {
      await supabase.from('site_content').update({
        couple_names: newContent.coupleNames,
        couple_names_ta: newContent.coupleNamesTa,
        wedding_date: newContent.weddingDate,
        wedding_time: newContent.weddingTime,
        venue: newContent.venue,
        address: newContent.address,
        description: newContent.description,
        description_en: newContent.descriptionEn,
        description_ta: newContent.descriptionTa,
        rsvp_deadline: newContent.rsvpDeadline,
        hero_image: newContent.heroImage,
        hero_image_pos_x: newContent.heroImagePosX,
        hero_image_pos_y: newContent.heroImagePosY,
        timeline: newContent.timeline,
        google_drive_link: newContent.googleDriveLink,
        google_drive_upload_link: newContent.googleDriveUploadLink,
        tab_availability: newContent.tabAvailability,
        admin_password: newContent.adminPassword
      }).eq('id', 1);
    } catch (error) {
      console.error('Update Error:', error);
    }
  };

  const toggleTabAvailability = (tab) => {
    const updated = {
      ...siteContent.tabAvailability,
      [tab]: !siteContent.tabAvailability[tab]
    };
    updateSiteContent({ tabAvailability: updated });
  };

  // ===== AUTH =====
  const handleLogin = (e) => {
    e.preventDefault();
    const guest = cloudGuests.find(
      g => g.guest_name.toLowerCase() === loginData.name.toLowerCase() && g.password === loginData.code
    );
    if (guest) {
      setUserCode(guest.password);
      setUserRole('guest');
      setUserName(guest.guest_name);
      setCurrentPage('home');
      setLoginData({ name: '', code: '' });
      return;
    }
    alert('Ungültig!');
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminLoginPassword === siteContent.adminPassword) {
      setUserRole('admin');
      setUserName('Admin');
      setCurrentPage('home');
      setAdminLoginPassword('');
    } else {
      alert('Falsch!');
    }
  };

  const handleLogout = () => {
    setUserCode(null);
    setUserRole(null);
    setUserName(null);
    setCurrentPage('login');
    setEditingSection(null);
    setLeafOpen(false);
  };

  // ===== GÄSTE (SUPABASE) =====
  const handleAddGuest = async (e) => {
    e.preventDefault();
    if (!newGuestData.name || !newGuestData.password) return;
    
    try {
      await supabase.from('guests').insert({ 
        guest_name: newGuestData.name,
        password: newGuestData.password
      });
      await loadAllFromSupabase();
      setNewGuestData({ name: '', password: '' });
      alert('✓ Gast hinzugefügt!');
    } catch (error) {
      console.error('Error:', error);
      alert('Fehler beim Hinzufügen');
    }
  };

  const handleUpdateGuest = async (id) => {
    if (!editingGuestData.name || !editingGuestData.password) return;
    
    try {
      await supabase.from('guests').update({
        guest_name: editingGuestData.name,
        password: editingGuestData.password
      }).eq('id', id);
      await loadAllFromSupabase();
      setEditingGuestId(null);
      setEditingGuestData({ name: '', password: '' });
      alert('✓ Gast aktualisiert!');
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDeleteGuest = async (id) => {
    if (confirm('Wirklich löschen?')) {
      try {
        await supabase.from('guests').delete().eq('id', id);
        await loadAllFromSupabase();
        alert('✓ Gast gelöscht!');
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  // ===== RSVP =====
  const handleRsvp = async (e) => {
    e.preventDefault();
    if (rsvpForm.attending === null) return;

    try {
      const existing = rsvpData.find(r => r.guest_name === userName);
      
      if (existing) {
        await supabase.from('rsvp_responses').update({
          attending: rsvpForm.attending,
          adults: rsvpForm.adults,
          children: rsvpForm.children
        }).eq('id', existing.id);
      } else {
        await supabase.from('rsvp_responses').insert({
          guest_name: userName,
          attending: rsvpForm.attending,
          adults: rsvpForm.adults,
          children: rsvpForm.children
        });
      }

      await loadAllFromSupabase();
      setRsvpForm({ attending: null, adults: 1, children: 0 });
      alert('Danke!');
      setCurrentPage('home');
    } catch (error) {
      console.error('RSVP Error:', error);
      alert('Fehler beim Speichern');
    }
  };

  // ===== FAQ =====
  const handleAddFaq = async (e) => {
    e.preventDefault();
    if (!newFaqQuestion.trim()) return;

    try {
      await supabase.from('faq').insert({
        question: newFaqQuestion,
        answer: '',
        author: userName,
        is_from_guest: userRole === 'guest'
      });
      await loadAllFromSupabase();
      setNewFaqQuestion('');
    } catch (error) {
      console.error('FAQ Error:', error);
    }
  };

  const handleDeleteFaq = async (id) => {
    const faq = faqList.find(f => f.id === id);
    const canDelete = userRole === 'admin' || (userRole === 'guest' && faq.author === userName && faq.is_from_guest);

    if (canDelete && confirm('Löschen?')) {
      try {
        await supabase.from('faq').delete().eq('id', id);
        await loadAllFromSupabase();
      } catch (error) {
        console.error('Delete Error:', error);
      }
    }
  };

  const updateFaqAnswer = async (id, answer) => {
    try {
      await supabase.from('faq').update({ answer }).eq('id', id);
      await loadAllFromSupabase();
    } catch (error) {
      console.error('Update Error:', error);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        updateSiteContent({ heroImage: event.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  // ===== AUTO-ÜBERSETZUNG (DE -> EN, EN -> TA) =====
  // Tamil wird bewusst aus dem Englischen übersetzt (nicht direkt aus dem Deutschen):
  // der Übersetzungsdienst liefert für Englisch→Tamil deutlich zuverlässigere Ergebnisse
  // als für Deutsch→Tamil.
  const translateText = async (text, sourceLang, targetLang) => {
    if (!text || !text.trim()) return '';
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`);
      const data = await res.json();
      return data?.responseData?.translatedText || text;
    } catch (error) {
      console.error('Translate Error:', error);
      return text;
    }
  };

  const translateAllContent = async () => {
    setTranslating(true);
    try {
      // Manuell eingetragene Übersetzungen werden NICHT überschrieben
      const descriptionEn = (siteContent.descriptionEn && siteContent.descriptionEn.trim())
        ? siteContent.descriptionEn
        : await translateText(siteContent.description, 'de', 'en');
      const descriptionTa = (siteContent.descriptionTa && siteContent.descriptionTa.trim())
        ? siteContent.descriptionTa
        : await translateText(descriptionEn, 'en', 'ta');

      const timelineEn = [];
      for (const item of siteContent.timeline) {
        const eventEn = (item.eventEn && item.eventEn.trim()) ? item.eventEn : await translateText(item.event, 'de', 'en');
        const eventTa = (item.eventTa && item.eventTa.trim()) ? item.eventTa : await translateText(eventEn, 'en', 'ta');
        const subItemsEn = [];
        const subItemsTa = [];
        for (let i = 0; i < (item.subItems || []).length; i++) {
          const existingEn = item.subItemsEn && item.subItemsEn[i];
          const subEn = existingEn && existingEn.trim() ? existingEn : await translateText(item.subItems[i], 'de', 'en');
          subItemsEn.push(subEn);
          const existingTa = item.subItemsTa && item.subItemsTa[i];
          subItemsTa.push(existingTa && existingTa.trim() ? existingTa : await translateText(subEn, 'en', 'ta'));
        }
        timelineEn.push({ ...item, eventEn, subItemsEn, eventTa, subItemsTa });
      }

      await updateSiteContent({ descriptionEn, descriptionTa, timeline: timelineEn });

      for (const faq of faqList) {
        const question_en = (faq.question_en && faq.question_en.trim()) ? faq.question_en : await translateText(faq.question, 'de', 'en');
        const question_ta = (faq.question_ta && faq.question_ta.trim()) ? faq.question_ta : await translateText(question_en, 'en', 'ta');
        const answer_en = faq.answer ? ((faq.answer_en && faq.answer_en.trim()) ? faq.answer_en : await translateText(faq.answer, 'de', 'en')) : '';
        const answer_ta = faq.answer ? ((faq.answer_ta && faq.answer_ta.trim()) ? faq.answer_ta : await translateText(answer_en, 'en', 'ta')) : '';
        await supabase.from('faq').update({ question_en, answer_en, question_ta, answer_ta }).eq('id', faq.id);
      }

      await loadAllFromSupabase();
      alert('✓ Übersetzungen aktualisiert');
    } catch (error) {
      console.error('Translate All Error:', error);
      alert('Fehler bei der Übersetzung. Bitte später erneut versuchen.');
    } finally {
      setTranslating(false);
    }
  };

  // ===== STATS =====
  const attendingCount = rsvpData.filter(r => r.attending === true).length;
  const totalAdults = rsvpData.filter(r => r.attending).reduce((sum, r) => sum + (r.adults || 0), 0);
  const totalChildren = rsvpData.filter(r => r.attending).reduce((sum, r) => sum + (r.children || 0), 0);

  const canAccessTab = (tab) => userRole === 'admin' || (siteContent?.tabAvailability[tab] ?? true);

  // ===== ÜBERSETZUNGEN (UI-Texte) =====
  const T = {
    de: {
      weddingInvitation: 'Hochzeitseinladung',
      and: 'und',
      enterPrompt: 'Bitte gib deinen Namen und dein Passwort ein, um die Einladung zu sehen.',
      namePlaceholder: 'Name',
      passwordPlaceholder: 'Passwort',
      enterButton: 'Eintreten',
      admin: 'Admin',
      adminLoginTitle: 'Admin Login',
      loginButton: 'Anmelden',
      back: '← Zurück',
      clickToOpen: 'Zum Öffnen klicken',
      togetherWithFamilies: 'Gemeinsam mit ihren Familien laden',
      rsvpUntil: 'RSVP bis',
      close: '← Schließen',
      toRsvp: 'Zur Zusage',
      soon: '(bald)',
      logout: 'Logout',
      navEinladung: 'Einladung',
      navAblauf: 'Ablauf',
      navRsvp: 'RSVP',
      navFaq: 'FAQ',
      navFotos: 'Fotos',
      pageTimeline: 'Ablauf',
      pageRsvp: 'Zu- und Absagen',
      pageFaq: 'FAQ',
      pageFotos: 'Fotogalerie',
      pageHome: 'Einladung',
      zusagen: 'Zusagen',
      gaeste: 'Gäste',
      fragen: 'Fragen',
      absagen: 'Absagen',
      erwachsene: 'Erwachsene',
      kinder: 'Kinder',
      kommstDu: 'Kommst du?',
      jaGerne: 'Ja, gerne',
      leiderNein: 'Leider nein',
      erwachseneLabel: 'Erwachsene',
      kinderLabel: 'Kinder (0-14)',
      speichern: 'Speichern',
      dankeZusage: '✓ Danke für deine Zusage!',
      deineFrage: 'Deine Frage',
      frageStellen: 'Frage stellen...',
      gastFrage: 'Gast Frage',
      nochKeineAntwort: 'Noch keine Antwort',
      fotosHochladen: 'Fotos hochladen',
      zurGalerie: 'Zur Galerie →',
      adminLinkFehlt: 'Admin: Link hinzufügen',
      footer: 'Hochzeitswebseite • Alle Daten sicher',
    },
    en: {
      weddingInvitation: 'Wedding Invitation',
      and: 'and',
      enterPrompt: 'Please enter your name and password to view the invitation.',
      namePlaceholder: 'Name',
      passwordPlaceholder: 'Password',
      enterButton: 'Enter',
      admin: 'Admin',
      adminLoginTitle: 'Admin Login',
      loginButton: 'Log in',
      back: '← Back',
      clickToOpen: 'Click to open',
      togetherWithFamilies: 'Together with their families',
      rsvpUntil: 'RSVP until',
      close: '← Close',
      toRsvp: 'RSVP now',
      soon: '(soon)',
      logout: 'Logout',
      navEinladung: 'Invitation',
      navAblauf: 'Schedule',
      navRsvp: 'RSVP',
      navFaq: 'FAQ',
      navFotos: 'Photos',
      pageTimeline: 'Schedule',
      pageRsvp: 'RSVP',
      pageFaq: 'FAQ',
      pageFotos: 'Photo Gallery',
      pageHome: 'Invitation',
      zusagen: 'Attending',
      gaeste: 'Guests',
      fragen: 'Questions',
      absagen: 'Not attending',
      erwachsene: 'Adults',
      kinder: 'Children',
      kommstDu: 'Are you coming?',
      jaGerne: 'Yes, happily',
      leiderNein: "Sorry, can't make it",
      erwachseneLabel: 'Adults',
      kinderLabel: 'Children (0-14)',
      speichern: 'Save',
      dankeZusage: '✓ Thank you for your RSVP!',
      deineFrage: 'Your question',
      frageStellen: 'Ask a question...',
      gastFrage: 'Guest question',
      nochKeineAntwort: 'No answer yet',
      fotosHochladen: 'Upload photos',
      zurGalerie: 'To the gallery →',
      adminLinkFehlt: 'Admin: add link',
      footer: 'Wedding website • All data secure',
    },
    ta: {
      weddingInvitation: 'திருமண அழைப்பிதழ்',
      and: 'மற்றும்',
      enterPrompt: 'அழைப்பிதழைப் பார்க்க உங்கள் பெயரையும் கடவுச்சொல்லையும் உள்ளிடவும்.',
      namePlaceholder: 'பெயர்',
      passwordPlaceholder: 'கடவுச்சொல்',
      enterButton: 'உள்நுழை',
      admin: 'நிர்வாகி',
      adminLoginTitle: 'நிர்வாகி உள்நுழைவு',
      loginButton: 'உள்நுழைக',
      back: '← திரும்பு',
      clickToOpen: 'திறக்க கிளிக் செய்யவும்',
      togetherWithFamilies: 'தங்கள் குடும்பத்தினருடன் சேர்ந்து அழைக்கின்றனர்',
      rsvpUntil: 'பதிலளிக்க கடைசி தேதி',
      close: '← மூடு',
      toRsvp: 'பதில் அளிக்க',
      soon: '(விரைவில்)',
      logout: 'வெளியேறு',
      navEinladung: 'அழைப்பிதழ்',
      navAblauf: 'நிகழ்ச்சி நிரல்',
      navRsvp: 'வருகை பதில்',
      navFaq: 'கேள்விகள்',
      navFotos: 'புகைப்படங்கள்',
      pageTimeline: 'நிகழ்ச்சி நிரல்',
      pageRsvp: 'வருகை பதில்',
      pageFaq: 'கேள்விகள்',
      pageFotos: 'புகைப்பட தொகுப்பு',
      pageHome: 'அழைப்பிதழ்',
      zusagen: 'கலந்துகொள்வோர்',
      gaeste: 'விருந்தினர்கள்',
      fragen: 'கேள்விகள்',
      absagen: 'வர முடியாதவர்கள்',
      erwachsene: 'பெரியவர்கள்',
      kinder: 'குழந்தைகள்',
      kommstDu: 'நீங்கள் வருகிறீர்களா?',
      jaGerne: 'ஆம், மகிழ்ச்சியுடன்',
      leiderNein: 'மன்னிக்கவும், வர முடியாது',
      erwachseneLabel: 'பெரியவர்கள்',
      kinderLabel: 'குழந்தைகள் (0-14)',
      speichern: 'சேமி',
      dankeZusage: '✓ உங்கள் பதிலுக்கு நன்றி!',
      deineFrage: 'உங்கள் கேள்வி',
      frageStellen: 'கேள்வி கேளுங்கள்...',
      gastFrage: 'விருந்தினர் கேள்வி',
      nochKeineAntwort: 'இன்னும் பதில் இல்லை',
      fotosHochladen: 'புகைப்படங்களைப் பதிவேற்று',
      zurGalerie: 'தொகுப்புக்கு →',
      adminLinkFehlt: 'நிர்வாகி: இணைப்பைச் சேர்க்கவும்',
      footer: 'திருமண இணையதளம் • தரவு பாதுகாப்பானது',
    },
  };
  const t = T[language];

  // Liefert den übersetzten Text für frei eingegebene Inhalte (Beschreibung, Ablauf, FAQ),
  // fällt auf den deutschen Originaltext zurück, wenn keine Übersetzung vorhanden ist.
  const localize = (base, en, ta) => {
    if (language === 'en') return en || base;
    if (language === 'ta') return ta || base;
    return base;
  };

  // Namen: auf Tamil wird, falls hinterlegt, die Tamil-Schreibweise angezeigt (Transliteration, keine Übersetzung)
  const displayCoupleNames = (siteContent?.coupleNamesTa && siteContent.coupleNamesTa.trim() && language === 'ta')
    ? siteContent.coupleNamesTa
    : siteContent?.coupleNames;

  const getPageTitle = () => {
    switch(currentPage) {
      case 'timeline': return t.pageTimeline;
      case 'rsvp': return t.pageRsvp;
      case 'faq': return t.pageFaq;
      case 'fotos': return t.pageFotos;
      default: return t.pageHome;
    }
  };

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,500;1,600&family=Jost:wght@300;400;500&display=swap');
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    @keyframes cardPeek {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes cardFadeIn {
      from { opacity: 0; transform: scale(0.95) translateY(20px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    .fade-in {
      animation: fadeIn 1.5s ease-in-out;
    }

    .card-peeking {
      animation: cardPeek 0.8s ease-out 0.5s both;
    }

    .card-opening {
      animation: cardFadeIn 1.2s ease-in-out forwards;
    }
    
    .script-font {
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      font-weight: 600;
      letter-spacing: 0.01em;
    }
    
    * {
      transition: all 0.3s ease;
    }
  `;

  // ===== LOADING =====
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#b7c6ae] via-[#8f9d8d] to-[#b7c6ae] flex items-center justify-center">
        <p className="text-[#33402e]/90 font-light text-lg">Laden...</p>
      </div>
    );
  }

  if (!siteContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#b7c6ae] via-[#8f9d8d] to-[#b7c6ae] flex items-center justify-center">
        <p className="text-[#33402e]/90 font-light">Fehler beim Laden. Bitte neu laden.</p>
      </div>
    );
  }

  // ===== LOGIN =====
  if (!userRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#8f9d8d] via-[#8f9d8d] to-[#8f9d8d] relative overflow-hidden" style={{ fontFamily: "'Jost', sans-serif" }}>
        <style>{styles}</style>

        {siteContent.heroImage && (
          <div
            className="absolute inset-0 bg-cover opacity-25"
            style={{ backgroundImage: `url(${siteContent.heroImage})`, backgroundPosition: `${siteContent.heroImagePosX ?? 50}% ${siteContent.heroImagePosY ?? 50}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#8f9d8d] via-[#8f9d8d]/70 to-transparent" />
          </div>
        )}

        <div className="fixed top-4 right-4 z-30 bg-white/90 border border-[#2a2f27]/20 rounded-full p-0.5 flex gap-0.5 shadow-sm backdrop-blur-sm">
          {['de', 'en', 'ta'].map(lng => (
            <button
              key={lng}
              onClick={() => setLanguage(lng)}
              className={`px-2.5 py-1 text-xs font-light tracking-wider rounded-full transition ${
                language === lng ? 'bg-[#5b6b56] text-white' : 'text-[#33402e]/85 hover:bg-white'
              }`}>
              {lng.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="relative z-20 min-h-screen flex flex-col items-center justify-center p-4">
          {currentPage === 'login' ? (
            <div className="text-center max-w-md w-full space-y-16">
              <div className="space-y-6 fade-in">
                <p className="text-xs uppercase tracking-[0.2em] text-[#33402e]/80 font-light">{t.weddingInvitation}</p>
                <h1 className="text-7xl text-[#33402e] font-light leading-tight script-font" style={{ fontWeight: language === 'ta' ? 400 : 400, fontStyle: language === 'ta' ? 'normal' : undefined, fontSize: language === 'ta' ? 'clamp(2.2rem, 9vw, 3.2rem)' : undefined }}>
                  {displayCoupleNames.split(' & ')[0]}
                </h1>
                <p className="text-[#4f5e4a]/70 text-sm font-light">{t.and}</p>
                <h1 className="text-7xl text-[#33402e] font-light leading-tight script-font" style={{ fontWeight: language === 'ta' ? 400 : 400, fontStyle: language === 'ta' ? 'normal' : undefined, fontSize: language === 'ta' ? 'clamp(2.2rem, 9vw, 3.2rem)' : undefined }}>
                  {displayCoupleNames.split(' & ')[1]}
                </h1>
              </div>

              <p className="text-[#5b6b56]/90 text-sm font-light leading-relaxed">{t.enterPrompt}</p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative group">
                  <input
                    type="text"
                    value={loginData.name}
                    onChange={(e) => setLoginData({...loginData, name: e.target.value})}
                    placeholder={t.namePlaceholder}
                    className="w-full bg-white/95 border border-[#2a2f27]/30 rounded-xl px-6 py-3.5 text-[#33402e] placeholder-[#5b6b56]/50 text-center text-sm focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-xl shadow-lg group-hover:border-[#2a2f27]/40 group-hover:bg-white/80"
                    required
                  />
                </div>
                <div className="relative group">
                  <input
                    type="password"
                    value={loginData.code}
                    onChange={(e) => setLoginData({...loginData, code: e.target.value})}
                    placeholder={t.passwordPlaceholder}
                    className="w-full bg-white/95 border border-[#2a2f27]/30 rounded-xl px-6 py-3.5 text-[#33402e] placeholder-[#5b6b56]/50 text-center font-mono text-sm focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-xl shadow-lg group-hover:border-[#2a2f27]/40 group-hover:bg-white/80"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#5b6b56] via-[#4f5e4a] to-[#434f3f] hover:from-[#4f5e4a] hover:via-[#c9bb8e] hover:to-[#53604e] text-white font-light py-3.5 rounded-xl transition shadow-xl hover:shadow-[#4f5e4a]/30 border border-[#c9bb8e]/30 hover:border-[#c9bb8e]/50 uppercase text-xs tracking-widest">
                  {t.enterButton}
                </button>
              </form>

              <button
                onClick={() => setCurrentPage('admin')}
                className="text-[#33402e]/75 hover:text-[#4f5e4a] text-xs font-light transition inline-flex items-center gap-1.5">
                <Lock size={13} strokeWidth={1.5} /> {t.admin}
              </button>
            </div>
          ) : (
            <div className="text-center max-w-md w-full space-y-8">
              <h2 className="text-3xl font-light text-[#33402e]">{t.adminLoginTitle}</h2>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="relative group">
                  <input
                    type="password"
                    value={adminLoginPassword}
                    onChange={(e) => setAdminLoginPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full bg-white/95 border border-[#2a2f27]/30 rounded-xl px-6 py-3.5 text-[#33402e] placeholder-[#5b6b56]/50 text-center text-sm focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-xl shadow-lg group-hover:border-[#2a2f27]/40 group-hover:bg-white/80"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#5b6b56] via-[#4f5e4a] to-[#434f3f] hover:from-[#4f5e4a] hover:via-[#c9bb8e] hover:to-[#53604e] text-white font-light py-3.5 rounded-xl transition shadow-xl hover:shadow-[#4f5e4a]/30 border border-[#c9bb8e]/30 hover:border-[#c9bb8e]/50 uppercase text-xs tracking-widest">
                  {t.loginButton}
                </button>
              </form>
              <button
                onClick={() => setCurrentPage('login')}
                className="text-[#33402e]/75 hover:text-[#4f5e4a] text-sm font-light">
                {t.back}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ===== MAIN APP =====
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#b7c6ae] via-[#8f9d8d] to-[#b7c6ae] relative" style={{ fontFamily: "'Jost', sans-serif" }}>
      <style>{styles}</style>

      <div className={`fixed inset-0 bg-cover z-0 pointer-events-none transition-all duration-500 ${
        currentPage === 'home' && !envelopeOpen ? 'opacity-30 blur-0' : 'opacity-45 blur-sm'
      }`}
        style={{
          backgroundImage: siteContent.heroImage ? `url(${siteContent.heroImage})` : 'none',
          backgroundPosition: `${siteContent.heroImagePosX ?? 50}% ${siteContent.heroImagePosY ?? 50}%`,
        }}
      />

      {(currentPage !== 'home' || envelopeOpen) && (
        <div className="fixed inset-0 bg-gradient-to-b from-[#8f9d8d]/35 via-[#8f9d8d]/45 to-[#8f9d8d]/55 z-0 pointer-events-none" />
      )}

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f6f8f3]/90 backdrop-blur-2xl border-b border-[#2a2f27]/10 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => { setCurrentPage('home'); setEnvelopeOpen(false); setCardOpen(false); }}
              className="hover:scale-110 transition duration-300">
              <img src="/icon-192.png" alt="B & T" className="w-9 h-9 rounded-full object-cover" />
            </button>
            <span className="hidden sm:block text-[#33402e]/90 font-light text-sm">{getPageTitle()}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-white/70 border border-[#2a2f27]/15 rounded-full p-0.5 flex gap-0.5">
              {['de', 'en', 'ta'].map(lng => (
                <button
                  key={lng}
                  onClick={() => setLanguage(lng)}
                  className={`px-2.5 py-1 text-xs font-light tracking-wider rounded-full transition ${
                    language === lng ? 'bg-[#5b6b56] text-white' : 'text-[#33402e]/85 hover:bg-white'
                  }`}>
                  {lng.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              className="text-[#33402e]/80 hover:text-[#33402e] hover:scale-110 transition duration-300"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="bg-[#8f9d8d]/80 backdrop-blur-2xl border-t border-[#2a2f27]/10 p-4 space-y-3">
            {['home', 'rsvp', 'timeline', 'fotos', 'faq'].map(page => {
              const isAvailable = page === 'home' || canAccessTab(page);
              
              return (
                <button 
                  key={page}
                  onClick={() => { 
                    if (isAvailable) {
                      setCurrentPage(page);
                      setEnvelopeOpen(false);
                      setCardOpen(false);
                      setMobileMenuOpen(false);
                    }
                  }}
                  className={`block w-full text-left py-2 text-sm font-light transition ${
                    isAvailable 
                      ? 'text-[#33402e]/90 hover:text-[#4f5e4a]' 
                      : 'text-[#33402e]/60'
                  }`}>
                  <span className="inline-flex items-center gap-2">
                    {page === "home" ? <Infinity size={15} strokeWidth={1.5} /> : page === 'timeline' ? <Clock size={15} strokeWidth={1.5} /> : page === 'rsvp' ? <Heart size={15} strokeWidth={1.5} /> : page === 'faq' ? <HelpCircle size={15} strokeWidth={1.5} /> : <Camera size={15} strokeWidth={1.5} />}
                    {page === 'home' ? t.navEinladung : page === 'timeline' ? t.navAblauf : page === 'rsvp' ? t.navRsvp : page === 'faq' ? t.navFaq : t.navFotos}
                  </span>
                  {!isAvailable && <span className="text-xs text-[#33402e]/55 ml-2">{t.soon}</span>}
                </button>
              );
            })}
            {userRole === 'admin' && (
              <button
                onClick={() => { setCurrentPage('admin'); setMobileMenuOpen(false); }}
                className="block w-full text-left py-2 text-[#33402e]/90 hover:text-[#4f5e4a] text-sm font-light">
                <span className="inline-flex items-center gap-2"><Settings size={15} strokeWidth={1.5} /> {t.admin}</span>
              </button>
            )}
            <button
              onClick={handleLogout}
              className="block w-full text-left py-2 text-[#33402e]/75 hover:text-[#33402e] text-sm border-t border-[#2a2f27]/10 pt-3 mt-3 font-light">
              {t.logout}
            </button>
          </div>
        )}
      </nav>

      {/* CONTENT */}
      <div className="relative z-10 pt-20">
        {/* HOME */}
        {currentPage === 'home' && (
          <div className="space-y-0">
            {/* Hero mit interaktivem Briefumschlag */}
            <div className="relative h-screen overflow-hidden bg-gradient-to-b from-[#76897a]/30 to-[#b7c6ae] flex items-center justify-center">

              {/* Geschlossener Umschlag - klickbar, echtes Bild statt Vektor-Grafik */}
              {!envelopeOpen && (
                <div
                  onClick={() => { setEnvelopeOpen(true); setCardOpen(true); }}
                  className="cursor-pointer text-center"
                  style={{ animation: 'fadeIn 1.5s ease-in-out' }}
                >
                  <div
                    style={{
                      width: 'min(82vw, 460px)', height: 'min(82vw, 460px)', position: 'relative', margin: '0 auto',
                      transition: 'transform 0.3s ease', borderRadius: 18, overflow: 'hidden',
                      boxShadow: '0 22px 40px rgba(0,0,0,0.38)',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.03)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  >
                    <img src="/umschlag-siegel.jpg" alt="Umschlag mit Wachssiegel" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </div>
                  <p className="mt-6 text-[#33402e]/90 text-sm font-light animate-pulse tracking-widest uppercase">{t.clickToOpen}</p>
                </div>
              )}

              {/* Volle Einladungskarte */}
              {cardOpen && (
                <div
                  className="card-opening relative z-20 w-full mx-4"
                  style={{
                    maxWidth: 'min(92vw, 520px)',
                    boxShadow: '0 20px 45px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3)',
                    transform: 'rotate(-1deg)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src="/einladung-hintergrund.jpg"
                    alt="Einladung"
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  />

                  {/* Text-Overlay auf dem Bild */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8" style={{ paddingTop: '7rem', paddingBottom: '0.3rem' }}>
                    {userRole === 'admin' && (
                      <button
                        onClick={() => setEditingSection(editingSection === 'card' ? null : 'card')}
                        className="absolute top-2 right-2 bg-[#5b6b56] hover:bg-[#4f5e4a] text-white p-1.5 rounded-lg transition shadow-lg z-30">
                        {editingSection === 'card' ? <Save size={14} /> : <Edit2 size={14} />}
                      </button>
                    )}

                    {editingSection === 'card' ? (
                      <div className="space-y-2 w-full">
                        <input type="text" value={siteContent.coupleNames} onChange={(e) => updateSiteContent({ coupleNames: e.target.value })} className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-center text-xs shadow-sm" placeholder="Namen" />
                        <input type="text" value={siteContent.weddingDate} onChange={(e) => updateSiteContent({ weddingDate: e.target.value })} className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-center text-xs shadow-sm" placeholder="Datum" />
                        <input type="text" value={siteContent.weddingTime} onChange={(e) => updateSiteContent({ weddingTime: e.target.value })} className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-center text-xs shadow-sm" placeholder="Zeit" />
                        <input type="text" value={siteContent.venue} onChange={(e) => updateSiteContent({ venue: e.target.value })} className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-center text-xs shadow-sm" placeholder="Ort" />
                        <input type="text" value={siteContent.address} onChange={(e) => updateSiteContent({ address: e.target.value })} className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-center text-xs shadow-sm" placeholder="Adresse" />
                        <textarea value={siteContent.description} onChange={(e) => updateSiteContent({ description: e.target.value })} rows="2" className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-xs shadow-sm" placeholder="Beschreibung" />
                        <input type="text" value={siteContent.rsvpDeadline} onChange={(e) => updateSiteContent({ rsvpDeadline: e.target.value })} className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-center text-xs shadow-sm" placeholder="RSVP bis (Datum)" />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p style={{
                          fontSize: 'clamp(0.6rem, 2.4vw, 0.95rem)',
                          letterSpacing: language === 'ta' ? '0' : '0.15em',
                          textTransform: language === 'ta' ? 'none' : 'uppercase',
                          color: '#8a6a3a', fontFamily: 'Georgia, serif', whiteSpace: 'normal', wordBreak: 'normal', maxWidth: language === 'ta' ? '78%' : '88%', margin: '0 auto', lineHeight: 1.5
                        }}>
                          {t.togetherWithFamilies}
                        </p>

                        <div className="space-y-0">
                          <h1 className="script-font" style={{ fontSize: language === 'ta' ? 'clamp(1.15rem, 4.4vw, 1.75rem)' : 'clamp(1.6rem, 6vw, 2.4rem)', fontWeight: language === 'ta' ? 400 : undefined, fontStyle: language === 'ta' ? 'normal' : undefined, color: '#5a3a20', lineHeight: 1.1 }}>
                            {displayCoupleNames.split(' & ')[0]}
                          </h1>
                          <p style={{ fontSize: 'clamp(0.55rem, 2vw, 0.85rem)', color: '#8a6a3a', fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>{t.and}</p>
                          <h1 className="script-font" style={{ fontSize: language === 'ta' ? 'clamp(1.15rem, 4.4vw, 1.75rem)' : 'clamp(1.6rem, 6vw, 2.4rem)', fontWeight: language === 'ta' ? 400 : undefined, fontStyle: language === 'ta' ? 'normal' : undefined, color: '#5a3a20', lineHeight: 1.1 }}>
                            {displayCoupleNames.split(' & ')[1]}
                          </h1>
                        </div>

                        <p style={{ fontSize: 'clamp(0.5rem, 2vw, 0.8rem)', color: '#6a4a28', fontFamily: 'Georgia, serif', fontStyle: 'italic', lineHeight: 1.4, maxWidth: '90%', margin: '0 auto', marginTop: '0.6rem' }}>
                          {localize(siteContent.description, siteContent.descriptionEn, siteContent.descriptionTa)}
                        </p>

                        <div className="pt-2">
                          <p style={{ fontSize: 'clamp(1rem, 3.8vw, 1.5rem)', color: '#4a2e18', fontFamily: 'Georgia, serif', letterSpacing: '0.02em' }}>
                            {siteContent.weddingDate}
                          </p>
                          <p style={{ fontSize: 'clamp(0.5rem, 2vw, 0.8rem)', color: '#6a4a28', fontFamily: 'Georgia, serif' }}>
                            {siteContent.weddingTime}
                          </p>
                        </div>

                        <div style={{ marginTop: '1.4rem' }}>
                          <p style={{ fontSize: 'clamp(0.65rem, 2.4vw, 1rem)', color: '#4a2e18', fontFamily: 'Georgia, serif' }}>
                            {siteContent.venue}
                          </p>
                          <p style={{ fontSize: 'clamp(0.5rem, 2vw, 0.8rem)', color: '#7a5a38', fontFamily: 'Georgia, serif', lineHeight: 1.5, marginTop: '0.2rem' }}>
                            {(() => {
                              const commaIdx = siteContent.address.indexOf(',');
                              if (commaIdx === -1) return siteContent.address;
                              const street = siteContent.address.slice(0, commaIdx).trim();
                              const rest = siteContent.address.slice(commaIdx + 1).trim();
                              return (<>{street}<br />{rest}</>);
                            })()}
                          </p>
                        </div>

                        <p style={{ fontSize: 'clamp(0.45rem, 1.8vw, 0.7rem)', color: '#8a6a3a', fontFamily: 'Georgia, serif', fontStyle: 'italic', marginTop: '0.9rem' }}>
                          {t.rsvpUntil} {siteContent.rsvpDeadline}
                        </p>

                        <button
                          onClick={() => document.getElementById('cta-section')?.scrollIntoView({ behavior: 'smooth' })}
                          style={{ fontSize: 'clamp(0.5rem, 2vw, 0.8rem)', color: '#8a6a3a', fontFamily: 'Georgia, serif', marginTop: '4.5rem' }}
                          className="hover:opacity-70 transition flex flex-col items-center justify-center gap-1 w-full mx-auto text-center">
                          <span>{t.navRsvp}</span>
                          <ChevronDown size={16} strokeWidth={1.5} className="animate-bounce" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* CTA Section */}
            {userRole && cardOpen && (
              <div id="cta-section" className="bg-[#8f9d8d]/40 backdrop-blur-xl px-4 pt-20 pb-12 border-t border-[#2a2f27]/10">
                <div className="max-w-2xl mx-auto flex flex-col gap-4">
                  <button 
                    onClick={() => canAccessTab('rsvp') ? setCurrentPage('rsvp') : null}
                    className={`w-full border rounded-xl py-4 transition font-light ${
                      canAccessTab('rsvp')
                        ? 'bg-gradient-to-r from-[#5b6b56] via-[#4f5e4a] to-[#434f3f] hover:from-[#4f5e4a] hover:via-[#c9bb8e] hover:to-[#53604e] border-[#c9bb8e]/30 hover:border-[#c9bb8e]/50 text-white shadow-lg hover:shadow-[#4f5e4a]/30'
                        : 'bg-white/90 border-[#2a2f27]/10 text-[#33402e]/60 cursor-not-allowed'
                    }`}>
                    {t.toRsvp} {!canAccessTab('rsvp') && t.soon}
                  </button>
                </div>
              </div>
            )}

            {/* Stats */}
            {userRole === 'admin' && cardOpen && (
              <div className="bg-[#8f9d8d]/40 backdrop-blur-xl px-4 py-12 border-t border-[#2a2f27]/10">
                <div className="max-w-2xl mx-auto grid grid-cols-3 gap-4">
                  {[
                    { label: t.zusagen, value: attendingCount },
                    { label: t.gaeste, value: cloudGuests.length },
                    { label: t.fragen, value: faqList.length }
                  ].map((stat, idx) => (
                    <div key={idx} className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl p-6 text-center backdrop-blur-sm hover:bg-white/95 hover:border-[#c9bb8e]/30 transition shadow-lg">
                      <p className="text-xs text-[#4f5e4a]/95 uppercase mb-2 font-light tracking-wider">{stat.label}</p>
                      <p className="text-3xl font-light text-[#33402e]/95">{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TIMELINE */}
        {currentPage === 'timeline' && canAccessTab('timeline') && (
          <div className="max-w-2xl mx-auto px-4 py-16 space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>{t.pageTimeline}</h2>
              {userRole === 'admin' && (
                <div className="flex gap-2">
                  <button onClick={() => { const newItem = { time: '', event: '', subItems: [] }; updateSiteContent({ timeline: [...siteContent.timeline, newItem] }); }} className="text-[#4f5e4a]/90 hover:text-[#4f5e4a]"><Plus size={20} /></button>
                  <button onClick={() => setEditingSection(editingSection === 'timeline' ? null : 'timeline')} className="text-[#4f5e4a]/90 hover:text-[#4f5e4a]">{editingSection === 'timeline' ? <Save size={20} /> : <Edit2 size={20} />}</button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {siteContent.timeline.map((item, idx) => (
                <div key={idx} className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl overflow-hidden backdrop-blur-sm hover:border-[#c9bb8e]/30 hover:bg-white/95 transition shadow-sm">
                  {editingSection === 'timeline' ? (
                    <div className="p-6 space-y-4">
                      <div className="flex gap-4">
                        <input type="text" value={item.time} onChange={(e) => { const updated = siteContent.timeline.map((i, i2) => i2 === idx ? {...i, time: e.target.value} : i); updateSiteContent({ timeline: updated }); }} className="w-24 bg-white/80 border border-[#2a2f27]/20 rounded-lg px-2 py-1 font-mono text-sm text-[#33402e] backdrop-blur-sm" placeholder="Zeit" />
                        <input type="text" value={item.event} onChange={(e) => { const updated = siteContent.timeline.map((i, i2) => i2 === idx ? {...i, event: e.target.value} : i); updateSiteContent({ timeline: updated }); }} className="flex-1 bg-white/80 border border-[#2a2f27]/20 rounded-lg px-2 py-1 text-sm text-[#33402e] backdrop-blur-sm" placeholder="Event" />
                        <button onClick={() => { const updated = siteContent.timeline.filter((_, i2) => i2 !== idx); updateSiteContent({ timeline: updated }); }} className="text-red-400/70 hover:text-red-300"><Trash2 size={18} /></button>
                      </div>

                      <div className="ml-4 space-y-2 border-t border-[#2a2f27]/15 pt-4">
                        <p className="text-xs text-[#4f5e4a]/90 uppercase font-light">Unterpunkte</p>
                        {item.subItems && item.subItems.map((sub, subIdx) => (
                          <div key={subIdx} className="flex gap-2">
                            <input type="text" value={sub} onChange={(e) => { const newSubs = item.subItems.map((s, si) => si === subIdx ? e.target.value : s); const updated = siteContent.timeline.map((i, i2) => i2 === idx ? {...i, subItems: newSubs} : i); updateSiteContent({ timeline: updated }); }} className="flex-1 bg-white/80 border border-[#2a2f27]/20 rounded-lg px-2 py-1 text-sm text-[#33402e] backdrop-blur-sm" placeholder="Unterpunkt" />
                            <button onClick={() => { const newSubs = item.subItems.filter((_, si) => si !== subIdx); const updated = siteContent.timeline.map((i, i2) => i2 === idx ? {...i, subItems: newSubs} : i); updateSiteContent({ timeline: updated }); }} className="text-red-400/70 hover:text-red-300"><Trash2 size={16} /></button>
                          </div>
                        ))}
                        <button onClick={() => { const newSubs = [...(item.subItems || []), '']; const updated = siteContent.timeline.map((i, i2) => i2 === idx ? {...i, subItems: newSubs} : i); updateSiteContent({ timeline: updated }); }} className="text-[#4f5e4a]/85 hover:text-[#4f5e4a] text-sm flex items-center gap-1"><Plus size={14} /> Unterpunkt</button>
                      </div>
                    </div>
                  ) : (
                    <div onClick={() => item.subItems && item.subItems.length > 0 && setExpandedTimeline(expandedTimeline === idx ? null : idx)} className={`p-6 flex gap-6 ${item.subItems && item.subItems.length > 0 ? 'cursor-pointer' : 'cursor-default'}`}>
                      <p className="font-mono text-[#4f5e4a]/90 w-20">{item.time}</p>
                      <div className="flex-1">
                        <p className="text-[#33402e]/80 font-light">{localize(item.event, item.eventEn, item.eventTa)}</p>
                        {item.subItems && item.subItems.length > 0 && expandedTimeline === idx && (
                          <div className="mt-4 space-y-2 border-t border-[#2a2f27]/15 pt-4">
                            {item.subItems.map((sub, subIdx) => (<p key={subIdx} className="text-[#33402e]/85 text-sm font-light ml-4">• {localize(sub, item.subItemsEn && item.subItemsEn[subIdx], item.subItemsTa && item.subItemsTa[subIdx])}</p>))}
                          </div>
                        )}
                      </div>
                      {item.subItems && item.subItems.length > 0 && <ChevronDown size={20} className={`text-[#4f5e4a]/75 transition ${expandedTimeline === idx ? 'rotate-180' : ''}`} />}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RSVP */}
        {currentPage === 'rsvp' && canAccessTab('rsvp') && (
          <div className="max-w-2xl mx-auto px-4 py-16 space-y-12">
            <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>{t.pageRsvp}</h2>

            {rsvpData.length > 0 && (
              <div className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl p-8 space-y-6 backdrop-blur-sm shadow-sm">
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">{t.zusagen}</p><p className="text-4xl font-light text-[#33402e]/95">{attendingCount}</p></div>
                  <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">{t.absagen}</p><p className="text-4xl font-light text-[#33402e]/95">{rsvpData.filter(r => r.attending === false).length}</p></div>
                  <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">{t.erwachsene}</p><p className="text-4xl font-light text-[#33402e]/95">{totalAdults}</p></div>
                  <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">{t.kinder}</p><p className="text-4xl font-light text-[#33402e]/95">{totalChildren}</p></div>
                </div>
              </div>
            )}

            {userRole === 'admin' && (
              <div className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl p-8 space-y-6 backdrop-blur-sm shadow-sm">
                <h3 className="text-xl font-light text-[#33402e]/90">Gäste Details</h3>
                <div className="space-y-3">
                  {cloudGuests.map(guest => {
                    const rsvp = rsvpData.find(r => r.guest_name === guest.guest_name);
                    return (
                      <div key={guest.id} className="bg-white/90 rounded-xl p-4 border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition">
                        <div className="flex justify-between items-start">
                          <div><p className="font-light text-[#33402e]/90">{guest.guest_name}</p><p className="text-xs text-[#4f5e4a]/85 font-mono mt-1">{guest.password}</p></div>
                          {rsvp ? (<div className="text-right"><span className={`text-sm font-light ${rsvp.attending ? 'text-green-400' : 'text-red-400'}`}>{rsvp.attending ? '✓ Zusage' : '✗ Absage'}</span>{rsvp.attending && <div className="text-xs text-[#33402e]/85 mt-2"><p>{rsvp.adults} Erw.</p><p>{rsvp.children} Ki.</p></div>}</div>) : (<span className="text-sm text-[#33402e]/85 font-light">⏳ Ausstehend</span>)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {!rsvpData.find(r => r.guest_name === userName) && userRole === 'guest' && (
              <form onSubmit={handleRsvp} className="space-y-8">
                <div><p className="font-light text-[#33402e]/80 mb-4">{t.kommstDu}</p><div className="space-y-2">{[true, false].map(val => (<label key={val} className="flex items-center p-4 bg-white/90 rounded-xl cursor-pointer hover:bg-white/80 transition border border-[#2a2f27]/15 hover:border-[#c9bb8e]/30"><input type="radio" checked={rsvpForm.attending === val} onChange={() => setRsvpForm({...rsvpForm, attending: val})} className="mr-3" /><span className="text-[#33402e]/80 font-light">{val ? t.jaGerne : t.leiderNein}</span></label>))}</div></div>
                {rsvpForm.attending && (<div className="grid grid-cols-2 gap-4">{[{label: t.erwachseneLabel, key: 'adults'}, {label: t.kinderLabel, key: 'children'}].map(field => (<div key={field.key}><label className="block text-xs text-[#4f5e4a]/95 uppercase mb-2 font-light">{field.label}</label><input type="number" min={field.key === 'children' ? 0 : 1} value={rsvpForm[field.key]} onChange={(e) => setRsvpForm({...rsvpForm, [field.key]: parseInt(e.target.value)})} className="w-full bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-3 text-[#33402e] backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50" /></div>))}</div>)}
                <button type="submit" className="w-full bg-gradient-to-r from-[#5b6b56] via-[#4f5e4a] to-[#434f3f] hover:from-[#4f5e4a] hover:via-[#c9bb8e] hover:to-[#53604e] text-white border border-[#c9bb8e]/30 py-4 rounded-xl transition font-light shadow-lg hover:shadow-[#4f5e4a]/30 uppercase text-sm tracking-wider">{t.speichern}</button>
              </form>
            )}

            {rsvpData.find(r => r.guest_name === userName) && userRole === 'guest' && (<div className="bg-green-900/30 border border-green-500/40 rounded-xl p-6 text-center backdrop-blur-sm"><p className="text-green-300/90 font-light">{t.dankeZusage}</p></div>)}
          </div>
        )}

        {/* FAQ */}
        {currentPage === 'faq' && canAccessTab('faq') && (
          <div className="max-w-2xl mx-auto px-4 py-16 space-y-8">
            <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>{t.pageFaq}</h2>

            <form onSubmit={handleAddFaq} className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl p-6 backdrop-blur-sm shadow-sm">
              <p className="text-sm text-[#4f5e4a]/95 uppercase mb-4 font-light tracking-wider">{t.deineFrage}</p>
              <div className="flex gap-2">
                <input type="text" value={newFaqQuestion} onChange={(e) => setNewFaqQuestion(e.target.value)} placeholder={t.frageStellen} className="flex-1 bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-3 text-sm text-[#33402e] placeholder-[#5b6b56]/40 focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-sm" />
                <button className="bg-gradient-to-r from-[#5b6b56] to-[#434f3f] hover:from-[#4f5e4a] hover:to-[#53604e] text-white px-6 py-3 rounded-lg transition shadow-lg"><Plus size={20} /></button>
              </div>
            </form>

            <div className="space-y-3">
              {faqList.map(faq => {
                const canDelete = userRole === 'admin' || (userRole === 'guest' && faq.author === userName && faq.is_from_guest);
                return (
                  <div key={faq.id} className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl overflow-hidden backdrop-blur-sm hover:border-[#c9bb8e]/30 hover:bg-white/95 transition shadow-sm">
                    <button onClick={() => setExpandedTimeline(expandedTimeline === faq.id ? null : faq.id)} className="w-full p-6 flex justify-between items-start cursor-pointer"><div className="text-left flex-1"><p className="font-light text-[#33402e]/90">{localize(faq.question, faq.question_en, faq.question_ta)}</p><p className="text-xs text-[#4f5e4a]/90 mt-2 font-light">{faq.is_from_guest ? t.gastFrage : t.admin}</p></div><div className="flex items-center gap-2">{canDelete && <button onClick={(e) => { e.stopPropagation(); handleDeleteFaq(faq.id); }} className="text-red-400/70 hover:text-red-300"><Trash2 size={18} /></button>}<ChevronDown size={20} className={`text-[#4f5e4a]/75 transition ${expandedTimeline === faq.id ? 'rotate-180' : ''}`} /></div></button>
                    {expandedTimeline === faq.id && (<div className="border-t border-[#2a2f27]/15 p-6 space-y-4 bg-white/90">{userRole === 'admin' && !faq.answer ? (<textarea defaultValue={faq.answer} onBlur={(e) => updateFaqAnswer(faq.id, e.target.value)} placeholder="Antwort..." rows="3" className="w-full bg-white/80 border border-[#2a2f27]/20 rounded-lg px-3 py-2 text-sm text-[#33402e] placeholder-[#5b6b56]/40 backdrop-blur-sm" />) : (<div><p className="text-[#33402e]/80 text-sm font-light mb-3">{localize(faq.answer, faq.answer_en, faq.answer_ta) || t.nochKeineAntwort}</p>{userRole === 'admin' && faq.answer && <button onClick={() => { const newAnswer = prompt('Bearbeiten:', faq.answer); if (newAnswer !== null) updateFaqAnswer(faq.id, newAnswer); }} className="text-[#4f5e4a]/90 hover:text-[#4f5e4a] text-sm font-light">✏️ Bearbeiten</button>}</div>)}</div>)}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FOTOS */}
        {currentPage === 'fotos' && canAccessTab('fotos') && (
          <div className="max-w-2xl mx-auto px-4 py-16 space-y-12">
            <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>{t.pageFotos}</h2>

            {userRole === 'admin' && (
              <div className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl p-8 space-y-6 backdrop-blur-sm shadow-sm">
                <h3 className="text-xl font-light text-[#33402e]/90">Google Drive Link</h3>
                <input type="text" value={siteContent.googleDriveLink} onChange={(e) => updateSiteContent({ googleDriveLink: e.target.value })} placeholder="https://drive.google.com/..." className="w-full bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-3 text-sm font-mono text-[#33402e] placeholder-[#5b6b56]/40 focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-sm" />
                
                <h3 className="text-xl font-light text-[#33402e]/90 pt-4 border-t border-[#2a2f27]/15">Anleitung für Gäste</h3>
                <textarea value={siteContent.googleDriveUploadLink} onChange={(e) => updateSiteContent({ googleDriveUploadLink: e.target.value })} rows="4" placeholder="Wie laden Gäste Fotos hoch?" className="w-full bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-3 text-sm text-[#33402e] placeholder-[#5b6b56]/40 focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-sm" />
              </div>
            )}

            {userRole !== 'admin' && (
              siteContent.googleDriveLink ? (
                <div className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl p-8 space-y-6 text-center backdrop-blur-sm shadow-sm">
                  {siteContent.googleDriveUploadLink && (<div className="bg-white/90 rounded-xl p-6 border border-[#2a2f27]/10"><h3 className="text-lg font-light text-[#33402e]/90 mb-4">{t.fotosHochladen}</h3><p className="text-[#33402e]/90 text-sm font-light whitespace-pre-line">{siteContent.googleDriveUploadLink}</p></div>)}
                  <a href={siteContent.googleDriveLink} target="_blank" rel="noopener noreferrer" className="inline-block bg-gradient-to-r from-[#705340] via-[#604030] to-[#705340] hover:from-[#8a6a52] hover:via-[#705340] hover:to-[#8a6a52] text-[#33402e] border border-[#8a6a52]/30 px-12 py-4 rounded-lg transition font-light shadow-lg hover:shadow-[#705340]/20">{t.zurGalerie}</a>
                </div>
              ) : (
                <div className="text-center py-12"><p className="text-[#33402e]/65 font-light">{t.adminLinkFehlt}</p></div>
              )
            )}
          </div>
        )}

        {/* ADMIN */}
        {currentPage === 'admin' && userRole === 'admin' && (
          <div className="max-w-2xl mx-auto px-4 py-16 space-y-12">
            <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>Admin</h2>

            <div className="flex gap-4 border-b border-[#2a2f27]/15 flex-wrap">
              {['guests', 'overview', 'freigabe', 'einstellungen'].map(tab => (<button key={tab} onClick={() => setAdminTab(tab)} className={`py-3 px-4 font-light text-sm transition ${adminTab === tab ? 'text-[#4f5e4a] border-b border-[#c9bb8e]' : 'text-[#33402e]/75 hover:text-[#33402e]/90'}`}>{tab === 'guests' ? 'Gäste' : tab === 'overview' ? 'Übersicht' : tab === 'freigabe' ? 'Reiter' : 'Einst.'}</button>))}
            </div>

            {adminTab === 'guests' && (
              <div className="space-y-6">
                <form onSubmit={handleAddGuest} className="flex gap-2 flex-wrap">
                  <input type="text" value={newGuestData.name} onChange={(e) => setNewGuestData({...newGuestData, name: e.target.value})} placeholder="Name" className="flex-1 min-w-32 bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-2 text-sm text-[#33402e] placeholder-[#5b6b56]/40 focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-sm" required />
                  <input type="text" value={newGuestData.password} onChange={(e) => setNewGuestData({...newGuestData, password: e.target.value})} placeholder="Passwort" className="flex-1 min-w-32 bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-2 text-sm text-[#33402e] placeholder-[#5b6b56]/40 focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-sm" required />
                  <button type="submit" className="bg-gradient-to-r from-[#5b6b56] to-[#434f3f] hover:from-[#4f5e4a] hover:to-[#53604e] text-white px-4 py-2 rounded-lg transition"><Plus size={18} /></button>
                </form>

                <div className="space-y-2">
                  {cloudGuests.map(guest => (
                    <div key={guest.id}>{editingGuestId === guest.id ? (<div className="flex gap-2 p-3 bg-white/90 border border-[#2a2f27]/15 rounded-lg shadow-sm"><input type="text" value={editingGuestData.name} onChange={(e) => setEditingGuestData({...editingGuestData, name: e.target.value})} className="flex-1 bg-white/80 border border-[#2a2f27]/20 rounded px-2 py-1 text-sm text-[#33402e] backdrop-blur-sm" /><input type="text" value={editingGuestData.password} onChange={(e) => setEditingGuestData({...editingGuestData, password: e.target.value})} className="flex-1 bg-white/80 border border-[#2a2f27]/20 rounded px-2 py-1 text-sm text-[#33402e] backdrop-blur-sm" /><button onClick={() => handleUpdateGuest(guest.id)} className="text-[#4f5e4a]/90 hover:text-[#4f5e4a]"><Save size={16} /></button><button onClick={() => setEditingGuestId(null)} className="text-red-400/70 hover:text-red-300"><X size={16} /></button></div>) : (<div className="flex items-center justify-between p-3 bg-white/90 border border-[#2a2f27]/15 rounded-lg text-sm hover:border-[#c9bb8e]/30 hover:bg-white/95 transition shadow-sm"><div><p className="text-[#33402e]/90">{guest.guest_name}</p><p className="text-[#4f5e4a]/85 font-mono text-xs">{guest.password}</p></div><div className="flex gap-2"><button onClick={() => { setEditingGuestId(guest.id); setEditingGuestData({name: guest.guest_name, password: guest.password}); }} className="text-[#4f5e4a]/90 hover:text-[#4f5e4a]"><Edit2 size={16} /></button><button onClick={() => { navigator.clipboard.writeText(guest.password); alert('✓ Passwort kopiert!'); }} className="text-[#33402e]/75 hover:text-[#33402e]"><Copy size={16} /></button><button onClick={() => handleDeleteGuest(guest.id)} className="text-red-400/70 hover:text-red-300"><Trash2 size={16} /></button></div></div>)}</div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'overview' && (
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/15 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">Zusagen</p><p className="text-4xl font-light text-[#33402e]/95">{attendingCount}</p></div>
                <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/15 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">Absagen</p><p className="text-4xl font-light text-[#33402e]/95">{rsvpData.filter(r => r.attending === false).length}</p></div>
                <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/15 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">Erw.</p><p className="text-4xl font-light text-[#33402e]/95">{totalAdults}</p></div>
                <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/15 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">Ki.</p><p className="text-4xl font-light text-[#33402e]/95">{totalChildren}</p></div>
              </div>
            )}

            {adminTab === 'freigabe' && (
              <div className="space-y-3">
                {['timeline', 'rsvp', 'faq', 'fotos'].map(tab => (<button key={tab} onClick={() => toggleTabAvailability(tab)} className={`w-full p-4 rounded-xl border font-light text-left transition ${siteContent.tabAvailability[tab] ? 'bg-white/90 border-[#c9bb8e]/30 hover:bg-white/80 text-[#33402e]/90' : 'bg-white/90 border-[#2a2f27]/10 text-[#33402e]/75'}`}><div className="flex items-center justify-between"><span className="inline-flex items-center gap-2">{tab === 'timeline' ? <Clock size={15} strokeWidth={1.5} /> : tab === 'rsvp' ? <Heart size={15} strokeWidth={1.5} /> : tab === 'faq' ? <HelpCircle size={15} strokeWidth={1.5} /> : <Camera size={15} strokeWidth={1.5} />} {tab === 'timeline' ? 'Ablauf' : tab === 'rsvp' ? 'Zu- und Absagen' : tab === 'faq' ? 'FAQ' : 'Fotos'}</span><span className="text-xs">{siteContent.tabAvailability[tab] ? '✓' : <Lock size={13} strokeWidth={1.5} className="inline" />}</span></div></button>))}
              </div>
            )}

            {adminTab === 'einstellungen' && (
              <div className="space-y-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-light text-[#33402e]/90">Admin Passwort ändern</h3>
                  <div className="space-y-3">
                    <input type="password" placeholder="Aktuelles Passwort" id="currentPw" className="w-full bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-3 text-sm text-[#33402e] placeholder-[#5b6b56]/40 focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-sm" />
                    <input type="password" placeholder="Neues Passwort" id="newPw" className="w-full bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-3 text-sm text-[#33402e] placeholder-[#5b6b56]/40 focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-sm" />
                    <button onClick={() => { 
                      const currentPw = document.getElementById('currentPw').value; 
                      const newPw = document.getElementById('newPw').value; 
                      if (!currentPw || !newPw) { alert('Bitte ausfüllen'); return; } 
                      if (currentPw !== siteContent.adminPassword) { alert('Aktuelles Passwort falsch'); return; } 
                      updateSiteContent({ adminPassword: newPw });
                      setAdminPasswordDisplay(newPw);
                      document.getElementById('currentPw').value = ''; 
                      document.getElementById('newPw').value = ''; 
                      alert('✓ Passwort geändert (überall sofort aktiv)'); 
                    }} className="w-full bg-gradient-to-r from-[#5b6b56] to-[#434f3f] hover:from-[#4f5e4a] hover:to-[#53604e] text-white py-3 rounded-lg transition font-light shadow-lg">
                      Speichern
                    </button>
                  </div>
                  <p className="text-xs text-[#33402e]/75 italic">✓ Gespeichert in Cloud - gültig überall sofort</p>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-light text-[#33402e]/90">Hintergrundbild (Startseite)</h3>
                  {siteContent.heroImage && (
                    <img
                      src={siteContent.heroImage}
                      alt="Aktuelles Hintergrundbild"
                      className="w-full h-40 rounded-lg border border-[#2a2f27]/15 shadow-sm"
                      style={{ objectFit: 'cover', objectPosition: `${siteContent.heroImagePosX ?? 50}% ${siteContent.heroImagePosY ?? 50}%` }}
                    />
                  )}
                  <label className="block w-full text-center bg-gradient-to-r from-[#5b6b56] to-[#434f3f] hover:from-[#4f5e4a] hover:to-[#53604e] text-white py-3 rounded-lg transition font-light shadow-lg cursor-pointer">
                    Neues Bild hochladen
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  {siteContent.heroImage && (
                    <>
                      <div className="space-y-2">
                        <label className="text-xs text-[#33402e]/75 font-light flex justify-between">
                          <span>Horizontal verschieben</span><span>{siteContent.heroImagePosX ?? 50}%</span>
                        </label>
                        <input
                          type="range" min="0" max="100"
                          value={siteContent.heroImagePosX ?? 50}
                          onChange={(e) => updateSiteContent({ heroImagePosX: Number(e.target.value) })}
                          className="w-full accent-[#5b6b56]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs text-[#33402e]/75 font-light flex justify-between">
                          <span>Vertikal verschieben</span><span>{siteContent.heroImagePosY ?? 50}%</span>
                        </label>
                        <input
                          type="range" min="0" max="100"
                          value={siteContent.heroImagePosY ?? 50}
                          onChange={(e) => updateSiteContent({ heroImagePosY: Number(e.target.value) })}
                          className="w-full accent-[#5b6b56]"
                        />
                      </div>
                      <button onClick={() => updateSiteContent({ heroImage: null, heroImagePosX: 50, heroImagePosY: 50 })} className="w-full bg-white/90 border border-[#2a2f27]/15 hover:bg-white/80 text-[#33402e]/80 py-3 rounded-lg transition font-light">
                        Bild entfernen (nur Farbverlauf anzeigen)
                      </button>
                    </>
                  )}
                  <p className="text-xs text-[#33402e]/75 italic">✓ Gespeichert in Cloud - gültig überall sofort</p>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-light text-[#33402e]/90">Übersetzungen (Englisch &amp; Tamil)</h3>
                  <p className="text-xs text-[#33402e]/75">
                    Übersetzt die Beschreibung auf der Einladungskarte, alle Ablauf-Punkte und alle FAQ-Fragen/-Antworten automatisch ins Englische und Tamil. Gäste sehen die jeweilige Version, sobald sie oben rechts die Sprache wechseln.
                  </p>
                  <button
                    onClick={translateAllContent}
                    disabled={translating}
                    className="w-full bg-gradient-to-r from-[#5b6b56] to-[#434f3f] hover:from-[#4f5e4a] hover:to-[#53604e] text-white py-3 rounded-lg transition font-light shadow-lg disabled:opacity-60">
                    {translating ? 'Übersetze …' : '🌐 Übersetzungen aktualisieren'}
                  </button>

                  <div className="space-y-2 pt-2 border-t border-[#2a2f27]/15">
                    <label className="block text-xs text-[#33402e]/75 font-light">Beschreibung auf Englisch (manuell anpassen)</label>
                    <textarea
                      value={descriptionEnDraft}
                      onChange={(e) => setDescriptionEnDraft(e.target.value)}
                      onBlur={() => updateSiteContent({ descriptionEn: descriptionEnDraft })}
                      rows="2"
                      placeholder="Englische Beschreibung"
                      className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-xs shadow-sm"
                    />
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#2a2f27]/15">
                    <label className="block text-xs text-[#33402e]/75 font-light">Beschreibung auf Tamil (manuell anpassen)</label>
                    <textarea
                      value={descriptionTaDraft}
                      onChange={(e) => setDescriptionTaDraft(e.target.value)}
                      onBlur={() => updateSiteContent({ descriptionTa: descriptionTaDraft })}
                      rows="2"
                      placeholder="Tamilische Beschreibung"
                      className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-xs shadow-sm"
                    />
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#2a2f27]/15">
                    <label className="block text-xs text-[#33402e]/75 font-light">Eure Namen auf Tamil (Schreibweise, z. B. பிரா &amp; துஜி)</label>
                    <input
                      type="text"
                      value={coupleNamesTaDraft}
                      onChange={(e) => setCoupleNamesTaDraft(e.target.value)}
                      onBlur={() => updateSiteContent({ coupleNamesTa: coupleNamesTaDraft })}
                      placeholder="Namen auf Tamil, mit & getrennt"
                      className="w-full bg-white/90 border border-amber-800/30 rounded px-2 py-1 text-stone-800 text-xs shadow-sm"
                    />
                    <p className="text-[11px] text-[#33402e]/60 font-light">Wird nur bei Tamil-Ansicht anstelle der normalen Namen angezeigt. Leer lassen, um die normale Schreibweise zu behalten.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="relative z-10 bg-[#8f9d8d]/55 border-t border-[#2a2f27]/15 py-8 text-center text-[#33402e]/85 text-xs font-light mt-20 backdrop-blur">
        <p>{t.footer}</p>
      </footer>
    </div>
  );
}
