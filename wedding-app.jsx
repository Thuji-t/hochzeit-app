import React, { useState, useEffect } from 'react';
import { Menu, X, LogOut, Edit2, Save, Plus, Trash2, Copy, ChevronDown, Lock, Settings, Home, Clock, Heart, HelpCircle, Camera } from 'lucide-react';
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
          weddingDate: contentData.wedding_date,
          weddingTime: contentData.wedding_time,
          venue: contentData.venue,
          address: contentData.address,
          description: contentData.description,
          rsvpDeadline: contentData.rsvp_deadline,
          heroImage: contentData.hero_image,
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
        wedding_date: newContent.weddingDate,
        wedding_time: newContent.weddingTime,
        venue: newContent.venue,
        address: newContent.address,
        description: newContent.description,
        rsvp_deadline: newContent.rsvpDeadline,
        hero_image: newContent.heroImage,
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

  // ===== STATS =====
  const attendingCount = rsvpData.filter(r => r.attending === true).length;
  const totalAdults = rsvpData.filter(r => r.attending).reduce((sum, r) => sum + (r.adults || 0), 0);
  const totalChildren = rsvpData.filter(r => r.attending).reduce((sum, r) => sum + (r.children || 0), 0);

  const canAccessTab = (tab) => userRole === 'admin' || (siteContent?.tabAvailability[tab] ?? true);

  const getPageTitle = () => {
    switch(currentPage) {
      case 'timeline': return 'Ablauf';
      case 'rsvp': return 'Zusage';
      case 'faq': return 'FAQ';
      case 'fotos': return 'Fotogalerie';
      default: return 'Home';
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
            className="absolute inset-0 bg-cover bg-center opacity-25"
            style={{ backgroundImage: `url(${siteContent.heroImage})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#8f9d8d] via-[#8f9d8d]/70 to-transparent" />
          </div>
        )}

        <div className="relative z-20 min-h-screen flex flex-col items-center justify-center p-4">
          {currentPage === 'login' ? (
            <div className="text-center max-w-md w-full space-y-16">
              <div className="space-y-6 fade-in">
                <p className="text-xs uppercase tracking-[0.2em] text-[#33402e]/80 font-light">Wedding Invitation</p>
                <h1 className="text-7xl text-[#33402e] font-light leading-tight script-font" style={{ fontWeight: 400 }}>
                  {siteContent.coupleNames.split(' & ')[0]}
                </h1>
                <p className="text-[#4f5e4a]/70 text-sm font-light">and</p>
                <h1 className="text-7xl text-[#33402e] font-light leading-tight script-font" style={{ fontWeight: 400 }}>
                  {siteContent.coupleNames.split(' & ')[1]}
                </h1>
              </div>

              <p className="text-[#5b6b56]/90 text-sm font-light leading-relaxed">Please enter your name and password to view the invitation.</p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative group">
                  <input 
                    type="text" 
                    value={loginData.name}
                    onChange={(e) => setLoginData({...loginData, name: e.target.value})}
                    placeholder="Name"
                    className="w-full bg-white/95 border border-[#2a2f27]/30 rounded-xl px-6 py-3.5 text-[#33402e] placeholder-[#5b6b56]/50 text-center text-sm focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-xl shadow-lg group-hover:border-[#2a2f27]/40 group-hover:bg-white/80"
                    required
                  />
                </div>
                <div className="relative group">
                  <input 
                    type="password" 
                    value={loginData.code}
                    onChange={(e) => setLoginData({...loginData, code: e.target.value})}
                    placeholder="Password"
                    className="w-full bg-white/95 border border-[#2a2f27]/30 rounded-xl px-6 py-3.5 text-[#33402e] placeholder-[#5b6b56]/50 text-center font-mono text-sm focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-xl shadow-lg group-hover:border-[#2a2f27]/40 group-hover:bg-white/80"
                    required
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#5b6b56] via-[#4f5e4a] to-[#434f3f] hover:from-[#4f5e4a] hover:via-[#c9bb8e] hover:to-[#53604e] text-white font-light py-3.5 rounded-xl transition shadow-xl hover:shadow-[#4f5e4a]/30 border border-[#c9bb8e]/30 hover:border-[#c9bb8e]/50 uppercase text-xs tracking-widest">
                  Enter
                </button>
              </form>

              <button
                onClick={() => setCurrentPage('admin')}
                className="text-[#33402e]/75 hover:text-[#4f5e4a] text-xs font-light transition inline-flex items-center gap-1.5">
                <Lock size={13} strokeWidth={1.5} /> Admin
              </button>
            </div>
          ) : (
            <div className="text-center max-w-md w-full space-y-8">
              <h2 className="text-3xl font-light text-[#33402e]">Admin Login</h2>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="relative group">
                  <input 
                    type="password" 
                    value={adminLoginPassword}
                    onChange={(e) => setAdminLoginPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-white/95 border border-[#2a2f27]/30 rounded-xl px-6 py-3.5 text-[#33402e] placeholder-[#5b6b56]/50 text-center text-sm focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-xl shadow-lg group-hover:border-[#2a2f27]/40 group-hover:bg-white/80"
                    required
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#5b6b56] via-[#4f5e4a] to-[#434f3f] hover:from-[#4f5e4a] hover:via-[#c9bb8e] hover:to-[#53604e] text-white font-light py-3.5 rounded-xl transition shadow-xl hover:shadow-[#4f5e4a]/30 border border-[#c9bb8e]/30 hover:border-[#c9bb8e]/50 uppercase text-xs tracking-widest">
                  Anmelden
                </button>
              </form>
              <button
                onClick={() => setCurrentPage('login')}
                className="text-[#33402e]/75 hover:text-[#4f5e4a] text-sm font-light">
                ← Zurück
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

      <div className={`fixed inset-0 bg-cover bg-center z-0 pointer-events-none transition-all duration-500 ${
        currentPage === 'home' && !envelopeOpen ? 'opacity-30 blur-0' : 'opacity-25 blur-md'
      }`}
        style={{ backgroundImage: siteContent.heroImage ? `url(${siteContent.heroImage})` : 'none' }}
      />

      {(currentPage !== 'home' || envelopeOpen) && (
        <div className="fixed inset-0 bg-gradient-to-b from-[#8f9d8d]/60 via-[#8f9d8d]/70 to-[#8f9d8d]/80 z-0 pointer-events-none" />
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
          
          <button 
            className="text-[#33402e]/80 hover:text-[#33402e] hover:scale-110 transition duration-300"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="bg-[#8f9d8d]/80 backdrop-blur-2xl border-t border-[#2a2f27]/10 p-4 space-y-3">
            {['home', 'timeline', 'rsvp', 'faq', 'fotos'].map(page => {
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
                    {page === 'home' ? <Home size={15} strokeWidth={1.5} /> : page === 'timeline' ? <Clock size={15} strokeWidth={1.5} /> : page === 'rsvp' ? <Heart size={15} strokeWidth={1.5} /> : page === 'faq' ? <HelpCircle size={15} strokeWidth={1.5} /> : <Camera size={15} strokeWidth={1.5} />}
                    {page === 'home' ? 'Home' : page === 'timeline' ? 'Ablauf' : page === 'rsvp' ? 'RSVP' : page === 'faq' ? 'FAQ' : 'Fotos'}
                  </span>
                  {!isAvailable && <span className="text-xs text-[#33402e]/55 ml-2">(bald)</span>}
                </button>
              );
            })}
            {userRole === 'admin' && (
              <button 
                onClick={() => { setCurrentPage('admin'); setMobileMenuOpen(false); }}
                className="block w-full text-left py-2 text-[#33402e]/90 hover:text-[#4f5e4a] text-sm font-light">
                <span className="inline-flex items-center gap-2"><Settings size={15} strokeWidth={1.5} /> Admin</span>
              </button>
            )}
            <button 
              onClick={handleLogout}
              className="block w-full text-left py-2 text-[#33402e]/75 hover:text-[#33402e] text-sm border-t border-[#2a2f27]/10 pt-3 mt-3 font-light">
              Logout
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

              {/* Geschlossener Umschlag - klickbar */}
              {!envelopeOpen && (
                <div
                  onClick={() => setEnvelopeOpen(true)}
                  className="cursor-pointer text-center"
                  style={{ animation: 'fadeIn 1.5s ease-in-out' }}
                >
                  <div style={{ width: 300, height: 205, position: 'relative', margin: '0 auto', perspective: '1000px' }}>
                    {/* Umschlag-Körper */}
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: '#f3ede0',
                      border: '1px solid rgba(138,106,82,0.35)',
                      borderRadius: 6,
                      boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    }}
                      onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.03)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                    />
                    {/* seitliche Laschen-Andeutung */}
                    <div style={{
                      position: 'absolute', inset: 0, borderRadius: 6, overflow: 'hidden', pointerEvents: 'none',
                      background: 'linear-gradient(115deg, rgba(201,187,142,0.25) 0%, transparent 35%), linear-gradient(245deg, rgba(201,187,142,0.25) 0%, transparent 35%)'
                    }} />
                    {/* Deckel (Dreieck) */}
                    <div style={{
                      position: 'absolute', top: 0, left: 0, right: 0, height: '58%',
                      background: '#e8ddc8',
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      borderBottom: '1px solid rgba(138,106,82,0.3)',
                    }} />
                    {/* Siegel */}
                    <div style={{
                      position: 'absolute', top: '38%', left: '50%', transform: 'translate(-50%,-50%)',
                      width: 46, height: 46, borderRadius: '50%',
                      background: 'linear-gradient(135deg,#8a6a52,#705340)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                      border: '2px solid rgba(243,237,224,0.5)',
                    }}>
                      <span className="script-font" style={{ color: '#f3ede0', fontSize: '0.9rem' }}>B&T</span>
                    </div>
                  </div>
                  <p className="mt-6 text-[#33402e]/90 text-sm font-light animate-pulse tracking-widest uppercase">Zum Öffnen klicken</p>
                </div>
              )}

              {/* Geöffneter Umschlag: Notiz mit Hundefoto + Karte lugt heraus */}
              {envelopeOpen && !cardOpen && (
                <div className="text-center">
                  <div style={{ width: 300, height: 300, position: 'relative', margin: '0 auto' }}>

                    {/* Umschlag-Körper (Tasche) */}
                    <div style={{
                      position: 'absolute', left: 0, right: 0, bottom: 0, height: 170,
                      background: '#f3ede0',
                      border: '1px solid rgba(138,106,82,0.35)',
                      borderRadius: '0 0 6px 6px',
                      boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
                      zIndex: 1,
                    }} />

                    {/* Karte, die aus dem Umschlag herausschaut - nur ein Stück sichtbar, klickbar */}
                    <div
                      onClick={() => setCardOpen(true)}
                      className="card-peeking"
                      style={{
                        position: 'absolute', left: '50%', top: 88, width: 160, height: 70,
                        transform: 'translateX(-50%) rotate(-2deg)',
                        cursor: 'pointer', zIndex: 2,
                        borderRadius: '3px', overflow: 'hidden',
                        boxShadow: '0 10px 24px rgba(0,0,0,0.4)',
                        border: '1px solid rgba(138,106,82,0.25)',
                      }}
                    >
                      <img src="/einladung-hintergrund.jpg" alt="Einladungskarte" style={{ width: '100%', height: 190, objectFit: 'cover', objectPosition: 'top' }} />
                    </div>

                    {/* Notiz (Deckel-Innenseite) mit Hundefoto - oben, überlappt die Karte etwas */}
                    <div className="fade-in" style={{
                      position: 'absolute', left: '50%', top: 0, width: 220,
                      transform: 'translateX(-50%) rotate(-2deg)',
                      background: '#fbf8f1',
                      border: '1px solid rgba(138,106,82,0.3)',
                      borderRadius: 12,
                      boxShadow: '0 15px 35px rgba(0,0,0,0.4)',
                      padding: '14px 12px 12px',
                      zIndex: 3,
                    }}>
                      <img
                        src="/hund-umschlag.jpg"
                        alt="Unser Hund"
                        style={{
                          width: 72, height: 72, objectFit: 'cover', borderRadius: '50%',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.25)', border: '2px solid rgba(243,237,224,0.8)',
                          display: 'block', margin: '0 auto',
                        }}
                      />
                      <p className="script-font" style={{ color: '#5a3a20', fontSize: '0.85rem', marginTop: 8, lineHeight: 1.25 }}>
                        "Meine Menschen heiraten!" 🐾
                      </p>
                    </div>
                  </div>
                  <p className="card-peeking mt-6 text-[#33402e]/85 text-sm font-light animate-pulse tracking-widest uppercase">Karte antippen</p>
                </div>
              )}

              {/* Volle Einladungskarte */}
              {cardOpen && (
                <div
                  className="card-opening relative z-20 w-full mx-4"
                  style={{
                    maxWidth: '300px',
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
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8 py-12">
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
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p style={{ fontSize: '0.5rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#8a6a3a', fontFamily: 'Georgia, serif' }}>
                          Together with their families
                        </p>

                        <div className="space-y-0">
                          <h1 className="script-font" style={{ fontSize: '1.6rem', color: '#5a3a20', lineHeight: 1.1 }}>
                            {siteContent.coupleNames.split(' & ')[0]}
                          </h1>
                          <p style={{ fontSize: '0.55rem', color: '#8a6a3a', fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>and</p>
                          <h1 className="script-font" style={{ fontSize: '1.6rem', color: '#5a3a20', lineHeight: 1.1 }}>
                            {siteContent.coupleNames.split(' & ')[1]}
                          </h1>
                        </div>

                        <p style={{ fontSize: '0.5rem', color: '#6a4a28', fontFamily: 'Georgia, serif', fontStyle: 'italic', lineHeight: 1.4, maxWidth: '90%', margin: '0 auto' }}>
                          {siteContent.description}
                        </p>

                        <div className="pt-2">
                          <p style={{ fontSize: '0.7rem', color: '#4a2e18', fontFamily: 'Georgia, serif', letterSpacing: '0.02em' }}>
                            {siteContent.weddingDate}
                          </p>
                          <p style={{ fontSize: '0.5rem', color: '#6a4a28', fontFamily: 'Georgia, serif' }}>
                            {siteContent.weddingTime}
                          </p>
                        </div>

                        <div>
                          <p style={{ fontSize: '0.65rem', color: '#4a2e18', fontFamily: 'Georgia, serif' }}>
                            {siteContent.venue}
                          </p>
                          <p style={{ fontSize: '0.5rem', color: '#7a5a38', fontFamily: 'Georgia, serif' }}>
                            {siteContent.address}
                          </p>
                        </div>

                        <p style={{ fontSize: '0.45rem', color: '#8a6a3a', fontFamily: 'Georgia, serif', fontStyle: 'italic', paddingTop: '0.1rem' }}>
                          RSVP until {siteContent.rsvpDeadline}
                        </p>

                        <button
                          onClick={() => { setEnvelopeOpen(false); setCardOpen(false); }}
                          style={{ fontSize: '0.5rem', color: '#8a6a3a', fontFamily: 'Georgia, serif' }}
                          className="hover:opacity-70 transition pt-1">
                          ← Schließen
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* CTA Section */}
            {userRole && !envelopeOpen && (
              <div className="bg-[#8f9d8d]/40 backdrop-blur-xl px-4 py-12 border-t border-[#2a2f27]/10">
                <div className="max-w-2xl mx-auto flex flex-col gap-4">
                  <button 
                    onClick={() => canAccessTab('rsvp') ? setCurrentPage('rsvp') : null}
                    className={`w-full border rounded-xl py-4 transition font-light ${
                      canAccessTab('rsvp')
                        ? 'bg-gradient-to-r from-[#5b6b56] via-[#4f5e4a] to-[#434f3f] hover:from-[#4f5e4a] hover:via-[#c9bb8e] hover:to-[#53604e] border-[#c9bb8e]/30 hover:border-[#c9bb8e]/50 text-white shadow-lg hover:shadow-[#4f5e4a]/30'
                        : 'bg-white/90 border-[#2a2f27]/10 text-[#33402e]/60 cursor-not-allowed'
                    }`}>
                    Zur Zusage {!canAccessTab('rsvp') && '(bald)'}
                  </button>
                  <button 
                    onClick={() => canAccessTab('fotos') ? setCurrentPage('fotos') : null}
                    className={`w-full border rounded-xl py-4 transition font-light ${
                      canAccessTab('fotos')
                        ? 'bg-gradient-to-r from-[#705340] via-[#604030] to-[#705340] hover:from-[#8a6a52] hover:via-[#705340] hover:to-[#8a6a52] border-[#8a6a52]/30 hover:border-[#8a6a52]/50 text-[#33402e] shadow-lg hover:shadow-[#705340]/20'
                        : 'bg-white/90 border-[#2a2f27]/10 text-[#33402e]/60 cursor-not-allowed'
                    }`}>
                    Zur Fotogalerie {!canAccessTab('fotos') && '(bald)'}
                  </button>
                </div>
              </div>
            )}

            {/* Stats */}
            {userRole === 'admin' && !envelopeOpen && (
              <div className="bg-[#8f9d8d]/40 backdrop-blur-xl px-4 py-12 border-t border-[#2a2f27]/10">
                <div className="max-w-2xl mx-auto grid grid-cols-3 gap-4">
                  {[
                    { label: 'Zusagen', value: attendingCount },
                    { label: 'Gäste', value: cloudGuests.length },
                    { label: 'Fragen', value: faqList.length }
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
              <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>Ablauf</h2>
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
                        <p className="text-[#33402e]/80 font-light">{item.event}</p>
                        {item.subItems && item.subItems.length > 0 && expandedTimeline === idx && (
                          <div className="mt-4 space-y-2 border-t border-[#2a2f27]/15 pt-4">
                            {item.subItems.map((sub, subIdx) => (<p key={subIdx} className="text-[#33402e]/85 text-sm font-light ml-4">• {sub}</p>))}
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
            <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>Zusage</h2>

            {rsvpData.length > 0 && (
              <div className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl p-8 space-y-6 backdrop-blur-sm shadow-sm">
                <h3 className="text-xl font-light text-[#33402e]/90">Übersicht (anonym)</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">Zusagen</p><p className="text-4xl font-light text-[#33402e]/95">{attendingCount}</p></div>
                  <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">Absagen</p><p className="text-4xl font-light text-[#33402e]/95">{rsvpData.filter(r => r.attending === false).length}</p></div>
                  <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">Erwachsene</p><p className="text-4xl font-light text-[#33402e]/95">{totalAdults}</p></div>
                  <div className="bg-white/90 rounded-xl p-6 text-center border border-[#2a2f27]/10 hover:border-[#c9bb8e]/30 hover:bg-white/95 transition"><p className="text-sm text-[#4f5e4a]/95 uppercase mb-2 font-light">Kinder</p><p className="text-4xl font-light text-[#33402e]/95">{totalChildren}</p></div>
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
                <div><p className="font-light text-[#33402e]/80 mb-4">Kommst du?</p><div className="space-y-2">{[true, false].map(val => (<label key={val} className="flex items-center p-4 bg-white/90 rounded-xl cursor-pointer hover:bg-white/80 transition border border-[#2a2f27]/15 hover:border-[#c9bb8e]/30"><input type="radio" checked={rsvpForm.attending === val} onChange={() => setRsvpForm({...rsvpForm, attending: val})} className="mr-3" /><span className="text-[#33402e]/80 font-light">{val ? 'Ja, gerne' : 'Leider nein'}</span></label>))}</div></div>
                {rsvpForm.attending && (<div className="grid grid-cols-2 gap-4">{[{label: 'Erwachsene', key: 'adults'}, {label: 'Kinder (0-14)', key: 'children'}].map(field => (<div key={field.key}><label className="block text-xs text-[#4f5e4a]/95 uppercase mb-2 font-light">{field.label}</label><input type="number" min={field.key === 'children' ? 0 : 1} value={rsvpForm[field.key]} onChange={(e) => setRsvpForm({...rsvpForm, [field.key]: parseInt(e.target.value)})} className="w-full bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-3 text-[#33402e] backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50" /></div>))}</div>)}
                <button type="submit" className="w-full bg-gradient-to-r from-[#5b6b56] via-[#4f5e4a] to-[#434f3f] hover:from-[#4f5e4a] hover:via-[#c9bb8e] hover:to-[#53604e] text-white border border-[#c9bb8e]/30 py-4 rounded-xl transition font-light shadow-lg hover:shadow-[#4f5e4a]/30 uppercase text-sm tracking-wider">Speichern</button>
              </form>
            )}

            {rsvpData.find(r => r.guest_name === userName) && userRole === 'guest' && (<div className="bg-green-900/30 border border-green-500/40 rounded-xl p-6 text-center backdrop-blur-sm"><p className="text-green-300/90 font-light">✓ Danke für deine Zusage!</p></div>)}
          </div>
        )}

        {/* FAQ */}
        {currentPage === 'faq' && canAccessTab('faq') && (
          <div className="max-w-2xl mx-auto px-4 py-16 space-y-8">
            <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>FAQ</h2>

            <form onSubmit={handleAddFaq} className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl p-6 backdrop-blur-sm shadow-sm">
              <p className="text-sm text-[#4f5e4a]/95 uppercase mb-4 font-light tracking-wider">Deine Frage</p>
              <div className="flex gap-2">
                <input type="text" value={newFaqQuestion} onChange={(e) => setNewFaqQuestion(e.target.value)} placeholder="Frage stellen..." className="flex-1 bg-white/80 border border-[#2a2f27]/20 rounded-lg px-4 py-3 text-sm text-[#33402e] placeholder-[#5b6b56]/40 focus:outline-none focus:ring-1 focus:ring-[#c9bb8e]/50 backdrop-blur-sm" />
                <button className="bg-gradient-to-r from-[#5b6b56] to-[#434f3f] hover:from-[#4f5e4a] hover:to-[#53604e] text-white px-6 py-3 rounded-lg transition shadow-lg"><Plus size={20} /></button>
              </div>
            </form>

            <div className="space-y-3">
              {faqList.map(faq => {
                const canDelete = userRole === 'admin' || (userRole === 'guest' && faq.author === userName && faq.is_from_guest);
                return (
                  <div key={faq.id} className="bg-white/90 border border-[#2a2f27]/15 rounded-2xl overflow-hidden backdrop-blur-sm hover:border-[#c9bb8e]/30 hover:bg-white/95 transition shadow-sm">
                    <button onClick={() => setExpandedTimeline(expandedTimeline === faq.id ? null : faq.id)} className="w-full p-6 flex justify-between items-start cursor-pointer"><div className="text-left flex-1"><p className="font-light text-[#33402e]/90">{faq.question}</p><p className="text-xs text-[#4f5e4a]/90 mt-2 font-light">{faq.is_from_guest ? 'Gast Frage' : 'Admin'}</p></div><div className="flex items-center gap-2">{canDelete && <button onClick={(e) => { e.stopPropagation(); handleDeleteFaq(faq.id); }} className="text-red-400/70 hover:text-red-300"><Trash2 size={18} /></button>}<ChevronDown size={20} className={`text-[#4f5e4a]/75 transition ${expandedTimeline === faq.id ? 'rotate-180' : ''}`} /></div></button>
                    {expandedTimeline === faq.id && (<div className="border-t border-[#2a2f27]/15 p-6 space-y-4 bg-white/90">{userRole === 'admin' && !faq.answer ? (<textarea defaultValue={faq.answer} onBlur={(e) => updateFaqAnswer(faq.id, e.target.value)} placeholder="Antwort..." rows="3" className="w-full bg-white/80 border border-[#2a2f27]/20 rounded-lg px-3 py-2 text-sm text-[#33402e] placeholder-[#5b6b56]/40 backdrop-blur-sm" />) : (<div><p className="text-[#33402e]/80 text-sm font-light mb-3">{faq.answer || 'Noch keine Antwort'}</p>{userRole === 'admin' && faq.answer && <button onClick={() => { const newAnswer = prompt('Bearbeiten:', faq.answer); if (newAnswer !== null) updateFaqAnswer(faq.id, newAnswer); }} className="text-[#4f5e4a]/90 hover:text-[#4f5e4a] text-sm font-light">✏️ Bearbeiten</button>}</div>)}</div>)}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FOTOS */}
        {currentPage === 'fotos' && canAccessTab('fotos') && (
          <div className="max-w-2xl mx-auto px-4 py-16 space-y-12">
            <h2 className="text-3xl font-light text-[#33402e]/95 script-font" style={{ fontWeight: 400 }}>Fotogalerie</h2>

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
                  {siteContent.googleDriveUploadLink && (<div className="bg-white/90 rounded-xl p-6 border border-[#2a2f27]/10"><h3 className="text-lg font-light text-[#33402e]/90 mb-4">Fotos hochladen</h3><p className="text-[#33402e]/90 text-sm font-light whitespace-pre-line">{siteContent.googleDriveUploadLink}</p></div>)}
                  <a href={siteContent.googleDriveLink} target="_blank" rel="noopener noreferrer" className="inline-block bg-gradient-to-r from-[#705340] via-[#604030] to-[#705340] hover:from-[#8a6a52] hover:via-[#705340] hover:to-[#8a6a52] text-[#33402e] border border-[#8a6a52]/30 px-12 py-4 rounded-lg transition font-light shadow-lg hover:shadow-[#705340]/20">Zur Galerie →</a>
                </div>
              ) : (
                <div className="text-center py-12"><p className="text-[#33402e]/65 font-light">Admin: Link hinzufügen</p></div>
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
                {['timeline', 'rsvp', 'faq', 'fotos'].map(tab => (<button key={tab} onClick={() => toggleTabAvailability(tab)} className={`w-full p-4 rounded-xl border font-light text-left transition ${siteContent.tabAvailability[tab] ? 'bg-white/90 border-[#c9bb8e]/30 hover:bg-white/80 text-[#33402e]/90' : 'bg-white/90 border-[#2a2f27]/10 text-[#33402e]/75'}`}><div className="flex items-center justify-between"><span className="inline-flex items-center gap-2">{tab === 'timeline' ? <Clock size={15} strokeWidth={1.5} /> : tab === 'rsvp' ? <Heart size={15} strokeWidth={1.5} /> : tab === 'faq' ? <HelpCircle size={15} strokeWidth={1.5} /> : <Camera size={15} strokeWidth={1.5} />} {tab}</span><span className="text-xs">{siteContent.tabAvailability[tab] ? '✓' : <Lock size={13} strokeWidth={1.5} className="inline" />}</span></div></button>))}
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
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="relative z-10 bg-[#8f9d8d]/55 border-t border-[#2a2f27]/15 py-8 text-center text-[#33402e]/85 text-xs font-light mt-20 backdrop-blur">
        <p>Hochzeitswebseite • Alle Daten sicher</p>
      </footer>
    </div>
  );
}
