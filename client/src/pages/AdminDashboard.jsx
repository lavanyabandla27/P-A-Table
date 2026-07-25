import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { motion } from 'framer-motion';
import { 
  Users, Calendar, FileText, Send, Mail, Download, 
  Trash2, Check, X, ShieldAlert, Award, Coffee, BookOpen, 
  Plus, Edit, Eye, UserX, UserCheck
} from 'lucide-react';
import { message, Modal, Input, Select, Upload } from 'antd';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [events, setEvents] = useState([]);
  const [themes, setThemes] = useState([]);
  const [members, setMembers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [newsletter, setNewsletter] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // Modal controls
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  // Form states
  const [eventForm, setEventForm] = useState({
    title: '', theme: '', description: '', eventDate: '', startTime: '', endTime: '', venue: ''
  });
  const [menuForm, setMenuForm] = useState({
    eventId: '', course: 'Main', name: '', cuisine: '', description: '', 
    ingredients: '', allergens: '', chefNote: '', dietType: ''
  });
  const [menuFile, setMenuFile] = useState(null);
  
  const [themeForm, setThemeForm] = useState({ name: '', description: '' });
  const [themeFile, setThemeFile] = useState(null);

  const [approveForm, setApproveForm] = useState({ eventId: '' });

  // Fetch dashboard stats & collections
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [
        statsRes, appsRes, eventsRes, themesRes, 
        membersRes, bookingsRes, menuRes, newsRes, contactsRes
      ] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/applications'),
        api.get('/events'),
        api.get('/themes'),
        api.get('/members/me').catch(() => ({ data: [] })), // Admin fetching general details requires fallback or clean path. Let's make sure it handles lists.
        api.get('/bookings'),
        api.get('/menu'),
        api.get('/newsletter'),
        api.get('/contact')
      ]);

      // Cache datasets locally
      localStorage.setItem('pa_table_admin_stats', JSON.stringify(statsRes.data));
      localStorage.setItem('pa_table_admin_applications', JSON.stringify(appsRes.data));
      localStorage.setItem('pa_table_admin_events', JSON.stringify(eventsRes.data));
      localStorage.setItem('pa_table_admin_themes', JSON.stringify(themesRes.data));
      localStorage.setItem('pa_table_admin_bookings', JSON.stringify(bookingsRes.data));
      localStorage.setItem('pa_table_admin_menuItems', JSON.stringify(menuRes.data));
      localStorage.setItem('pa_table_admin_newsletter', JSON.stringify(newsRes.data));
      localStorage.setItem('pa_table_admin_contacts', JSON.stringify(contactsRes.data));
      localStorage.setItem('pa_table_admin_last_sync', new Date().toLocaleString());

      setStats(statsRes.data);
      setApplications(appsRes.data);
      setEvents(eventsRes.data);
      setThemes(themesRes.data);
      setBookings(bookingsRes.data);
      setMenuItems(menuRes.data);
      setNewsletter(newsRes.data);
      setContacts(contactsRes.data);
      setIsOfflineMode(false);

      // Selected members can be read from bookings and joined or requested.
      const uniqueMembers = [];
      bookingsRes.data.forEach(b => {
        if (b.memberDetails && !uniqueMembers.find(m => m.memberId === b.memberDetails.memberId)) {
          uniqueMembers.push({
            id: b.memberId,
            ...b.memberDetails,
            seatNumber: b.seatNumber,
            rsvpStatus: b.rsvpStatus,
            eventId: b.eventId
          });
        }
      });
      setMembers(uniqueMembers);

    } catch (err) {
      console.error('Failed to load admin workspace:', err);

      // Fallback to local storage cached data
      const cachedStats = localStorage.getItem('pa_table_admin_stats');
      const cachedApps = localStorage.getItem('pa_table_admin_applications');
      const cachedEvents = localStorage.getItem('pa_table_admin_events');
      const cachedThemes = localStorage.getItem('pa_table_admin_themes');
      const cachedBookings = localStorage.getItem('pa_table_admin_bookings');
      const cachedMenuItems = localStorage.getItem('pa_table_admin_menuItems');
      const cachedNewsletter = localStorage.getItem('pa_table_admin_newsletter');
      const cachedContacts = localStorage.getItem('pa_table_admin_contacts');

      if (cachedStats) {
        setStats(JSON.parse(cachedStats));
        setApplications(cachedApps ? JSON.parse(cachedApps) : []);
        setEvents(cachedEvents ? JSON.parse(cachedEvents) : []);
        setThemes(cachedThemes ? JSON.parse(cachedThemes) : []);
        const parsedBookings = cachedBookings ? JSON.parse(cachedBookings) : [];
        setBookings(parsedBookings);
        setMenuItems(cachedMenuItems ? JSON.parse(cachedMenuItems) : []);
        setNewsletter(cachedNewsletter ? JSON.parse(cachedNewsletter) : []);
        setContacts(cachedContacts ? JSON.parse(cachedContacts) : []);

        const uniqueMembers = [];
        parsedBookings.forEach(b => {
          if (b.memberDetails && !uniqueMembers.find(m => m.memberId === b.memberDetails.memberId)) {
            uniqueMembers.push({
              id: b.memberId,
              ...b.memberDetails,
              seatNumber: b.seatNumber,
              rsvpStatus: b.rsvpStatus,
              eventId: b.eventId
            });
          }
        });
        setMembers(uniqueMembers);
        setIsOfflineMode(true);
        message.warning('Offline mode: Showing cached data from last synchronization.');
      } else {
        message.error('Error synchronizing dashboard datasets. No cached offline data found.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Actions
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (isOfflineMode) {
      message.error('Connection offline: Creating events is disabled.');
      return;
    }
    try {
      await api.post('/events', eventForm);
      message.success('Supper club event created successfully.');
      setEventModalOpen(false);
      setEventForm({ title: '', theme: '', description: '', eventDate: '', startTime: '', endTime: '', venue: '' });
      loadDashboardData();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to create event.');
    }
  };

  const handleCreateTheme = async (e) => {
    e.preventDefault();
    if (isOfflineMode) {
      message.error('Connection offline: Registering themes is disabled.');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('name', themeForm.name);
      formData.append('description', themeForm.description);
      if (themeFile) {
        formData.append('image', themeFile);
      }
      await api.post('/themes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      message.success('Theme registered.');
      setThemeModalOpen(false);
      setThemeForm({ name: '', description: '' });
      setThemeFile(null);
      loadDashboardData();
    } catch (err) {
      message.error('Failed to create theme.');
    }
  };

  const handleCreateMenu = async (e) => {
    e.preventDefault();
    if (isOfflineMode) {
      message.error('Connection offline: Registering menu items is disabled.');
      return;
    }
    try {
      const formData = new FormData();
      Object.keys(menuForm).forEach(key => {
        formData.append(key, menuForm[key]);
      });
      if (menuFile) {
        formData.append('image', menuFile);
      }
      await api.post('/menu', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      message.success('Menu item registered.');
      setMenuModalOpen(false);
      setMenuForm({
        eventId: '', course: 'Main', name: '', cuisine: '', description: '', 
        ingredients: '', allergens: '', chefNote: '', dietType: ''
      });
      setMenuFile(null);
      loadDashboardData();
    } catch (err) {
      message.error('Failed to create menu item.');
    }
  };

  const openApproveFlow = (app) => {
    if (isOfflineMode) {
      message.error('Connection offline: Application reviews are disabled.');
      return;
    }
    setSelectedApplication(app);
    setApproveModalOpen(true);
  };

  const handleApproveApplication = async () => {
    if (isOfflineMode) {
      message.error('Connection offline: Application reviews are disabled.');
      return;
    }
    if (!approveForm.eventId) {
      message.error('Please assign an event for this member.');
      return;
    }
    try {
      await api.put(`/applications/${selectedApplication.id}`, {
        status: 'approved',
        eventId: approveForm.eventId
      });
      message.success('Application approved. Seat/Waitlist assigned.');
      setApproveModalOpen(false);
      setSelectedApplication(null);
      setApproveForm({ eventId: '' });
      loadDashboardData();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to approve application.');
    }
  };

  const handleRejectApplication = async (id) => {
    if (isOfflineMode) {
      message.error('Connection offline: Application reviews are disabled.');
      return;
    }
    try {
      await api.put(`/applications/${id}`, { status: 'rejected' });
      message.success('Application rejected.');
      loadDashboardData();
    } catch (err) {
      message.error('Failed to reject application.');
    }
  };

  const handleDeleteApplication = async (id) => {
    if (isOfflineMode) {
      message.error('Connection offline: Deleting profiles is disabled.');
      return;
    }
    try {
      await api.delete(`/applications/${id}`);
      message.success('Application deleted.');
      loadDashboardData();
    } catch (err) {
      message.error('Failed to delete application.');
    }
  };

  const handleResendInvite = async (memberId) => {
    if (isOfflineMode) {
      message.error('Connection offline: Resending invitations is disabled.');
      return;
    }
    try {
      const response = await api.post('/members/resend-invite', { memberId });
      message.success(response.data.message || 'Invitation keys resent successfully.');
    } catch (err) {
      message.error('Failed to trigger invitation resend.');
    }
  };

  const handleDeleteBooking = async (id) => {
    if (isOfflineMode) {
      message.error('Connection offline: Deleting reservations is disabled.');
      return;
    }
    try {
      await api.delete(`/bookings/${id}`);
      message.success('Booking deleted and seats adjusted.');
      loadDashboardData();
    } catch (err) {
      message.error('Failed to delete booking.');
    }
  };

  // Exports data as JSON
  const handleExportData = (collectionName, dataset) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataset, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `pna_${collectionName}_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    message.success(`Exported ${collectionName} collection successfully.`);
  };

  if (loading || !stats) {
    return (
      <div className="min-h-screen bg-luxury-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-luxury-muted font-playfair tracking-widest text-sm">SYNCHRONIZING EMBASSY CORE...</p>
        </div>
      </div>
    );
  }

  const { kpis, charts, recentActivity } = stats;

  return (
    <div className="min-h-screen bg-luxury-black text-white py-10 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {isOfflineMode && (
          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 p-4 rounded flex flex-col sm:flex-row justify-between items-center text-xs tracking-wider uppercase font-semibold gap-3 animate-pulse">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
              <span>Offline Cache Mode Active</span>
            </div>
            <div>
              Last Sync: {localStorage.getItem('pa_table_admin_last_sync') || 'Never'}
            </div>
          </div>
        )}

        {/* Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-6 mt-6 gap-4">
          <div>
            <span className="text-amber-500 text-xs uppercase tracking-[0.3em] font-semibold flex items-center">
              <ShieldAlert size={12} className="mr-1.5" />
              Administrative Operations
            </span>
            <h1 className="text-3xl font-bold font-playfair mt-2">Executive Dashboard</h1>
          </div>

          <div className="flex space-x-2">
            <button 
              onClick={() => setEventModalOpen(true)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 rounded text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors flex items-center space-x-1.5"
            >
              <Plus size={14} />
              <span>Create Event</span>
            </button>
            <button 
              onClick={() => setMenuModalOpen(true)}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors flex items-center space-x-1.5"
            >
              <Coffee size={14} className="text-luxury-gold" />
              <span>Create Dish</span>
            </button>
            <button 
              onClick={() => setThemeModalOpen(true)}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors flex items-center space-x-1.5"
            >
              <Award size={14} className="text-luxury-gold" />
              <span>Create Theme</span>
            </button>
          </div>
        </div>

        {/* Tab Controls Navigation */}
        <div className="flex overflow-x-auto space-x-6 border-b border-white/5 pb-2 scrollbar-none">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'applications', label: `Applicants (${applications.filter(a => a.status === 'pending').length})` },
            { id: 'bookings', label: 'Supper Club Tables' },
            { id: 'menu', label: 'Private Menu List' },
            { id: 'messages', label: 'Mailbox & Forms' },
            { id: 'exports', label: 'Logs & Exports' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-xs uppercase tracking-[0.2em] font-semibold pb-3 border-b-2 cursor-pointer transition-all duration-300 ${
                activeTab === tab.id 
                  ? 'text-amber-500 border-amber-500' 
                  : 'text-luxury-muted border-transparent hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ==========================================
            TAB: OVERVIEW
            ========================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glassmorphism p-6 rounded border border-white/5 space-y-4">
                <div className="flex justify-between items-center text-luxury-muted">
                  <span className="text-[10px] uppercase tracking-widest font-semibold">Total Applications</span>
                  <FileText size={18} />
                </div>
                <div className="text-3xl font-playfair font-bold">{kpis.applications}</div>
                <div className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">{kpis.pendingApplications} Pending Reviews</div>
              </div>

              <div className="glassmorphism p-6 rounded border border-white/5 space-y-4">
                <div className="flex justify-between items-center text-luxury-muted">
                  <span className="text-[10px] uppercase tracking-widest font-semibold">Club Members</span>
                  <Users size={18} />
                </div>
                <div className="text-3xl font-playfair font-bold">{kpis.selectedMembers}</div>
                <div className="text-[10px] text-luxury-gold font-bold uppercase tracking-wider">SELECTED INVITE RESERVES</div>
              </div>

              <div className="glassmorphism p-6 rounded border border-white/5 space-y-4">
                <div className="flex justify-between items-center text-luxury-muted">
                  <span className="text-[10px] uppercase tracking-widest font-semibold">Seat Bookings</span>
                  <Calendar size={18} />
                </div>
                <div className="text-3xl font-playfair font-bold">{kpis.bookings}</div>
                <div className="text-[10px] text-green-400 font-bold uppercase tracking-wider">{kpis.rsvpRate} RSVP Confirmation Rate</div>
              </div>

              <div className="glassmorphism p-6 rounded border border-white/5 space-y-4">
                <div className="flex justify-between items-center text-luxury-muted">
                  <span className="text-[10px] uppercase tracking-widest font-semibold">Newsletter Subscriptions</span>
                  <Mail size={18} />
                </div>
                <div className="text-3xl font-playfair font-bold">{kpis.newsletterSubscribers}</div>
                <div className="text-[10px] text-luxury-gold font-bold uppercase tracking-wider">SUBSCRIBED JOURNAL ACCOUNTS</div>
              </div>
            </div>

            {/* Sub-Overview Section: Activity & Simple charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Recent Activity Panel */}
              <div className="glassmorphism p-6 rounded border border-white/5 space-y-4">
                <h3 className="text-base font-semibold tracking-wider text-white border-b border-white/5 pb-2">Recent Registry Activity</h3>
                <div className="space-y-4">
                  {recentActivity.length === 0 ? (
                    <p className="text-xs text-luxury-muted">No recent operations logs.</p>
                  ) : (
                    recentActivity.map((act) => (
                      <div key={act.id} className="flex justify-between items-start text-xs border-b border-white/5 pb-3">
                        <div className="space-y-1">
                          <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold mr-2 ${
                            act.type === 'application' ? 'bg-amber-600/10 text-amber-500' : 'bg-blue-600/10 text-blue-400'
                          }`}>
                            {act.type}
                          </span>
                          <span className="text-white/90">{act.title}</span>
                          <p className="text-luxury-muted text-[10px] mt-0.5">{new Date(act.time).toLocaleString()}</p>
                        </div>
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-luxury-gold">{act.status}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Theme Popularity Custom Chart Widget */}
              <div className="glassmorphism p-6 rounded border border-white/5 space-y-4">
                <h3 className="text-base font-semibold tracking-wider text-white border-b border-white/5 pb-2">Assembly Theme Distributions</h3>
                <div className="space-y-4 pt-2">
                  {charts.themes.length === 0 ? (
                    <p className="text-xs text-luxury-muted">No themes registered to events.</p>
                  ) : (
                    charts.themes.map((ch) => (
                      <div key={ch.theme} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold text-white/90">
                          <span>{ch.theme}</span>
                          <span className="text-luxury-gold font-bold">{ch.count} Event(s)</span>
                        </div>
                        <div className="w-full bg-white/5 h-2.5 rounded overflow-hidden">
                          <div 
                            className="bg-luxury-gold h-full rounded" 
                            style={{ width: `${Math.min(100, (ch.count / Math.max(1, events.length)) * 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==========================================
            TAB: APPLICATIONS WORKFLOW
            ========================================== */}
        {activeTab === 'applications' && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-base font-semibold tracking-wider text-white">Review Registration Profiles</h3>
            
            {applications.length === 0 ? (
              <div className="glassmorphism p-8 rounded text-center text-luxury-muted text-xs">
                No supper club applications found in database file.
              </div>
            ) : (
              <div className="overflow-x-auto rounded border border-white/5">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-luxury-charcoal/90 text-luxury-gold border-b border-white/10 uppercase tracking-wider">
                      <th className="p-4">Name</th>
                      <th className="p-4">Demographics</th>
                      <th className="p-4">Preferences & Allergies</th>
                      <th className="p-4">Motivation Dossier</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors align-top">
                        <td className="p-4 space-y-1">
                          <div className="font-semibold text-white text-sm">{app.fullName}</div>
                          <div className="text-luxury-muted">{app.email}</div>
                          <div className="text-luxury-gold tracking-wide">{app.whatsapp} | {app.instagram}</div>
                        </td>
                        <td className="p-4 space-y-1 text-luxury-muted">
                          <div>Age: {app.ageGroup}</div>
                          <div>Job: {app.occupation}</div>
                          <div>City: {app.city}</div>
                        </td>
                        <td className="p-4 space-y-1">
                          <div className="text-white font-medium">Preference: {app.foodPreference}</div>
                          <div className="text-red-400">Allergies: {app.allergies}</div>
                        </td>
                        <td className="p-4 text-luxury-muted leading-relaxed max-w-sm line-clamp-3">
                          "{app.motivation}"
                        </td>
                        <td className="p-4 font-semibold uppercase tracking-wider">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${
                            app.status === 'pending' ? 'bg-amber-600/10 text-amber-500' :
                            app.status === 'approved' ? 'bg-green-600/10 text-green-400' : 'bg-red-600/10 text-red-400'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-y-2">
                          {app.status === 'pending' && (
                            <div className="flex justify-end space-x-1.5">
                              <button
                                onClick={() => openApproveFlow(app)}
                                className="p-2 bg-green-950/20 text-green-400 hover:bg-green-600 hover:text-white rounded transition-all cursor-pointer border border-green-500/25"
                                title="Approve applicant"
                              >
                                <Check size={14} />
                              </button>
                              <button
                                onClick={() => handleRejectApplication(app.id)}
                                className="p-2 bg-red-950/20 text-red-400 hover:bg-red-600 hover:text-white rounded transition-all cursor-pointer border border-red-500/25"
                                title="Reject applicant"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          )}
                          <div className="flex justify-end">
                            <button
                              onClick={() => handleDeleteApplication(app.id)}
                              className="p-1.5 text-luxury-muted hover:text-red-400 rounded transition-all cursor-pointer"
                              title="Delete profile"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            TAB: BOOKINGS & TABLES
            ========================================== */}
        {activeTab === 'bookings' && (
          <div className="space-y-10 animate-fade-in">
            {/* Visual Seat Plan Grid */}
            <div className="space-y-6">
              <h3 className="text-base font-semibold tracking-wider text-white">Event Seating Layout Maps</h3>
              
              {events.length === 0 ? (
                <p className="text-xs text-luxury-muted">Create an upcoming event to monitor table layouts.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {events.map((ev) => {
                    const tableBookings = bookings.filter(b => b.eventId === ev.id && b.rsvpStatus !== 'declined');
                    
                    return (
                      <div key={ev.id} className="glassmorphism p-6 rounded border border-white/5 space-y-6">
                        <div className="flex justify-between items-start border-b border-white/5 pb-3">
                          <div>
                            <h4 className="font-semibold text-white text-sm">{ev.title}</h4>
                            <p className="text-luxury-muted text-[10px] mt-0.5">Date: {ev.eventDate} | Theme: {ev.theme}</p>
                          </div>
                          <span className="text-xs text-luxury-gold uppercase tracking-wider font-bold">
                            {ev.bookedSeats}/10 Seats Assumed
                          </span>
                        </div>

                        {/* Seat Circles grid map (1 to 10) */}
                        <div className="grid grid-cols-5 gap-3 pt-2">
                          {Array.from({ length: 10 }).map((_, i) => {
                            const seatNum = i + 1;
                            const seatBooking = tableBookings.find(b => b.seatNumber === seatNum);
                            const nameLabel = seatBooking ? seatBooking.memberDetails?.fullName.split(' ')[0] : 'Open';
                            
                            return (
                              <div 
                                key={seatNum}
                                className={`p-2 rounded text-center flex flex-col items-center justify-center h-16 border text-[10px] transition-all duration-300 ${
                                  seatBooking 
                                    ? seatBooking.rsvpStatus === 'confirmed' 
                                      ? 'bg-green-950/20 border-green-500/35 text-green-400 font-medium'
                                      : 'bg-amber-950/20 border-amber-500/35 text-amber-400 font-medium animate-pulse'
                                    : 'bg-white/[0.02] border-white/10 text-luxury-muted'
                                }`}
                              >
                                <span className="font-bold text-[9px] opacity-60">Seat {seatNum}</span>
                                <span className="mt-1 truncate max-w-full font-semibold">{nameLabel}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Waitlisted counts info */}
                        {tableBookings.filter(b => b.rsvpStatus === 'waitlist').length > 0 && (
                          <div className="p-2.5 bg-amber-950/10 border border-amber-900/30 rounded text-center text-amber-500 text-[10px] font-bold tracking-wider">
                            {tableBookings.filter(b => b.rsvpStatus === 'waitlist').length} MEMBERS REGISTERED IN PRIORITY WAITLIST
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* List Bookings */}
            <div className="space-y-6">
              <h3 className="text-base font-semibold tracking-wider text-white">Registry Bookings List</h3>
              {bookings.length === 0 ? (
                <div className="glassmorphism p-8 rounded text-center text-luxury-muted text-xs">
                  No active supper table bookings.
                </div>
              ) : (
                <div className="overflow-x-auto rounded border border-white/5">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-luxury-charcoal/90 text-luxury-gold border-b border-white/10 uppercase tracking-wider">
                        <th className="p-4">Member ID</th>
                        <th className="p-4">Event Details</th>
                        <th className="p-4">Seat Number</th>
                        <th className="p-4">RSVP Status</th>
                        <th className="p-4">Concierge Note</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors align-middle">
                          <td className="p-4 space-y-1">
                            <div className="font-semibold text-white">{b.memberDetails?.fullName || 'Unknown'}</div>
                            <div className="text-luxury-gold tracking-wide font-medium flex flex-col gap-1">
                              <span>ID: {b.memberDetails?.memberId}</span>
                              {b.memberDetails?.invitationCode && (
                                <span className="text-amber-300 font-mono text-[10px] select-all bg-white/5 px-2 py-0.5 rounded border border-luxury-gold/15 w-fit mt-0.5">
                                  Code: {b.memberDetails.invitationCode}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium text-white">{b.eventDetails?.title || 'No Event Title'}</div>
                            <div className="text-luxury-muted mt-0.5">{b.eventDetails?.eventDate}</div>
                          </td>
                          <td className="p-4 font-mono font-bold text-sm text-luxury-gold">
                            {b.seatNumber !== null ? `0${b.seatNumber}` : '— (Waitlist)'}
                          </td>
                          <td className="p-4 font-semibold uppercase tracking-wider">
                            <span className={`px-2 py-0.5 rounded text-[10px] ${
                              b.rsvpStatus === 'pending' ? 'bg-amber-600/10 text-amber-500' :
                              b.rsvpStatus === 'confirmed' ? 'bg-green-600/10 text-green-400' :
                              b.rsvpStatus === 'waitlist' ? 'bg-indigo-600/10 text-indigo-400' : 'bg-red-600/10 text-red-400'
                            }`}>
                              {b.rsvpStatus}
                            </span>
                          </td>
                          <td className="p-4 text-luxury-muted">{b.notes}</td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleDeleteBooking(b.id)}
                              className="p-1.5 text-luxury-muted hover:text-red-400 transition-all cursor-pointer"
                              title="Delete reservation"
                            >
                              <Trash2 size={14} />
                            </button>
                            <button
                              onClick={() => handleResendInvite(b.memberDetails?.memberId)}
                              className="p-1.5 text-luxury-muted hover:text-luxury-gold transition-all cursor-pointer ml-2"
                              title="Resend invitation credentials"
                            >
                              <Send size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: PRIVATE MENU
            ========================================== */}
        {activeTab === 'menu' && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-base font-semibold tracking-wider text-white">Fine-Dining Menu Dossier</h3>
            
            {menuItems.length === 0 ? (
              <div className="glassmorphism p-8 rounded text-center text-luxury-muted text-xs">
                No custom dishes registered. Use "Create Dish" to populate menu lists.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {menuItems.map((item) => (
                  <div key={item.id} className="glassmorphism p-4 rounded border border-white/5 flex gap-4 items-center">
                    <div className="w-24 h-24 rounded bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${item.imagePath})` }}></div>
                    <div className="flex-grow space-y-1">
                      <span className="text-[9px] bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/25 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                        {item.course}
                      </span>
                      <h4 className="font-semibold text-white text-sm">{item.name}</h4>
                      <p className="text-luxury-muted text-[11px] leading-relaxed line-clamp-2">{item.description}</p>
                      <div className="flex justify-between items-center text-[10px] pt-1">
                        <span className="text-luxury-gold">{item.cuisine}</span>
                        <span className={item.available ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                          {item.available ? 'AVAILABLE' : 'DEACTIVATED'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            TAB: MAILBOX & CONTACTS
            ========================================== */}
        {activeTab === 'messages' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            {/* Contacts messages */}
            <div className="space-y-4">
              <h3 className="text-base font-semibold tracking-wider text-white">Concierge Inquiries</h3>
              {contacts.length === 0 ? (
                <div className="glassmorphism p-6 rounded text-center text-luxury-muted text-xs">No inquiries logged.</div>
              ) : (
                contacts.map(c => (
                  <div key={c.id} className="glassmorphism p-4 rounded border border-white/5 space-y-3 text-xs">
                    <div className="flex justify-between">
                      <span className="font-semibold text-white">{c.name}</span>
                      <span className="text-luxury-muted text-[10px]">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-luxury-gold font-mono">{c.email}</p>
                    <p className="text-luxury-muted leading-relaxed italic">"{c.message}"</p>
                  </div>
                ))
              )}
            </div>

            {/* Newsletter log */}
            <div className="space-y-4">
              <h3 className="text-base font-semibold tracking-wider text-white">Newsletter Subscriptions</h3>
              {newsletter.length === 0 ? (
                <div className="glassmorphism p-6 rounded text-center text-luxury-muted text-xs">No email subscribers.</div>
              ) : (
                <div className="glassmorphism rounded border border-white/5 p-4 space-y-2 max-h-[400px] overflow-y-auto">
                  {newsletter.map(n => (
                    <div key={n.id} className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                      <span className="font-mono text-white/90">{n.email}</span>
                      <span className="text-luxury-muted text-[10px]">{new Date(n.subscribedAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: LOGS & EXPORTS
            ========================================== */}
        {activeTab === 'exports' && (
          <div className="space-y-6 animate-fade-in max-w-2xl">
            <h3 className="text-base font-semibold tracking-wider text-white">Data Management & Registry Exports</h3>
            <p className="text-luxury-muted text-xs leading-relaxed">
              Export database directories dynamically as standard serialized JSON files for offline ledger storage and spreadsheet synchronizations.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button 
                onClick={() => handleExportData('applications', applications)}
                className="p-4 glassmorphism hover:border-amber-500/40 rounded flex items-center justify-between text-xs font-semibold tracking-widest uppercase cursor-pointer transition-colors"
              >
                <span>Applications Directory</span>
                <Download size={16} className="text-amber-500" />
              </button>

              <button 
                onClick={() => handleExportData('bookings', bookings)}
                className="p-4 glassmorphism hover:border-amber-500/40 rounded flex items-center justify-between text-xs font-semibold tracking-widest uppercase cursor-pointer transition-colors"
              >
                <span>Bookings Directory</span>
                <Download size={16} className="text-amber-500" />
              </button>

              <button 
                onClick={() => handleExportData('newsletter', newsletter)}
                className="p-4 glassmorphism hover:border-amber-500/40 rounded flex items-center justify-between text-xs font-semibold tracking-widest uppercase cursor-pointer transition-colors"
              >
                <span>Newsletter Dossier</span>
                <Download size={16} className="text-amber-500" />
              </button>

              <button 
                onClick={() => handleExportData('contact_logs', contacts)}
                className="p-4 glassmorphism hover:border-amber-500/40 rounded flex items-center justify-between text-xs font-semibold tracking-widest uppercase cursor-pointer transition-colors"
              >
                <span>Concierge Messages</span>
                <Download size={16} className="text-amber-500" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* ==========================================
          MODAL: CREATE EVENT
          ========================================== */}
      <Modal
        title="Curate Supper Club Assembly"
        open={eventModalOpen}
        onCancel={() => setEventModalOpen(false)}
        footer={null}
        destroyOnClose
        className="luxury-modal"
      >
        <form onSubmit={handleCreateEvent} className="space-y-4 pt-4 text-xs">
          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Event Title</label>
            <input
              type="text"
              value={eventForm.title}
              onChange={(e) => setEventForm({...eventForm, title: e.target.value})}
              placeholder="e.g. The Autumn Gold Assembly"
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Assigned Theme</label>
            <select
              value={eventForm.theme}
              onChange={(e) => setEventForm({...eventForm, theme: e.target.value})}
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none focus:border-amber-500"
              required
            >
              <option value="">Select Curated Theme</option>
              {themes.map(t => (
                <option key={t.id} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Atmosphere Description</label>
            <textarea
              rows={3}
              value={eventForm.description}
              onChange={(e) => setEventForm({...eventForm, description: e.target.value})}
              placeholder="Atmosphere details..."
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none focus:border-amber-500 resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="flex flex-col space-y-1">
              <label className="text-white uppercase font-bold">Date</label>
              <input
                type="date"
                value={eventForm.eventDate}
                onChange={(e) => setEventForm({...eventForm, eventDate: e.target.value})}
                className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
                required
              />
            </div>
            <div className="flex flex-col space-y-1">
              <label className="text-white uppercase font-bold">Start Time</label>
              <input
                type="time"
                value={eventForm.startTime}
                onChange={(e) => setEventForm({...eventForm, startTime: e.target.value})}
                className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
                required
              />
            </div>
            <div className="flex flex-col space-y-1">
              <label className="text-white uppercase font-bold">End Time</label>
              <input
                type="time"
                value={eventForm.endTime}
                onChange={(e) => setEventForm({...eventForm, endTime: e.target.value})}
                className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Venue Address (Secret Location)</label>
            <input
              type="text"
              value={eventForm.venue}
              onChange={(e) => setEventForm({...eventForm, venue: e.target.value})}
              placeholder="120 Gold St, Secret Loft"
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 rounded text-white font-bold uppercase tracking-widest cursor-pointer mt-4"
          >
            Curate and Broadcast
          </button>
        </form>
      </Modal>

      {/* ==========================================
          MODAL: CREATE MENU DISH
          ========================================== */}
      <Modal
        title="Register Culinary Creation"
        open={menuModalOpen}
        onCancel={() => setMenuModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <form onSubmit={handleCreateMenu} className="space-y-4 pt-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col space-y-1">
              <label className="text-white uppercase font-bold">Supper Event</label>
              <select
                value={menuForm.eventId}
                onChange={(e) => setMenuForm({...menuForm, eventId: e.target.value})}
                className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
                required
              >
                <option value="">Select Event Chapter</option>
                {events.map(ev => (
                  <option key={ev.id} value={ev.id}>{ev.title}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-white uppercase font-bold">Course Category</label>
              <select
                value={menuForm.course}
                onChange={(e) => setMenuForm({...menuForm, course: e.target.value})}
                className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
                required
              >
                <option value="Amuse-Bouche">Amuse-Bouche</option>
                <option value="Appetizer">Appetizer</option>
                <option value="Main">Main Course</option>
                <option value="Palate Cleanser">Palate Cleanser</option>
                <option value="Dessert">Dessert</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Dish Name</label>
            <input
              type="text"
              value={menuForm.name}
              onChange={(e) => setMenuForm({...menuForm, name: e.target.value})}
              placeholder="e.g. Wagyu Ribeye wrapped in 24k Gold"
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Cuisine / Influence</label>
            <input
              type="text"
              value={menuForm.cuisine}
              onChange={(e) => setMenuForm({...menuForm, cuisine: e.target.value})}
              placeholder="e.g. French Contemporary Fusion"
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Composition Description</label>
            <textarea
              rows={3}
              value={menuForm.description}
              onChange={(e) => setMenuForm({...menuForm, description: e.target.value})}
              placeholder="Describe the texture, flavors, and visual appeal..."
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col space-y-1">
              <label className="text-white uppercase font-bold">Ingredients (comma separated)</label>
              <input
                type="text"
                value={menuForm.ingredients}
                onChange={(e) => setMenuForm({...menuForm, ingredients: e.target.value})}
                placeholder="Wagyu beef, gold leaf, sea salt"
                className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
              />
            </div>
            <div className="flex flex-col space-y-1">
              <label className="text-white uppercase font-bold">Allergens (comma separated)</label>
              <input
                type="text"
                value={menuForm.allergens}
                onChange={(e) => setMenuForm({...menuForm, allergens: e.target.value})}
                placeholder="Dairy, Soy (or None)"
                className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Chef's Intention Note</label>
            <input
              type="text"
              value={menuForm.chefNote}
              onChange={(e) => setMenuForm({...menuForm, chefNote: e.target.value})}
              placeholder="The chef's backstory or plating instructions..."
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Diet Tags (comma separated)</label>
            <input
              type="text"
              value={menuForm.dietType}
              onChange={(e) => setMenuForm({...menuForm, dietType: e.target.value})}
              placeholder="Gluten-Free, Vegetarian"
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Dish Image File</label>
            <input
              type="file"
              onChange={(e) => setMenuFile(e.target.files[0])}
              className="text-white"
              accept="image/*"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 rounded text-white font-bold uppercase tracking-widest cursor-pointer mt-4"
          >
            Create and Register Dish
          </button>
        </form>
      </Modal>

      {/* ==========================================
          MODAL: CREATE THEME
          ========================================== */}
      <Modal
        title="Create Dining Theme Theme"
        open={themeModalOpen}
        onCancel={() => setThemeModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <form onSubmit={handleCreateTheme} className="space-y-4 pt-4 text-xs">
          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Theme Name</label>
            <input
              type="text"
              value={themeForm.name}
              onChange={(e) => setThemeForm({...themeForm, name: e.target.value})}
              placeholder="e.g. Midnight in Tokyo"
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Description Philosophy</label>
            <textarea
              rows={3}
              value={themeForm.description}
              onChange={(e) => setThemeForm({...themeForm, description: e.target.value})}
              placeholder="Philosophy, color codes, lighting designs..."
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2 focus:outline-none resize-none"
              required
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Atmosphere Cover Image</label>
            <input
              type="file"
              onChange={(e) => setThemeFile(e.target.files[0])}
              className="text-white"
              accept="image/*"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 rounded text-white font-bold uppercase tracking-widest cursor-pointer mt-4"
          >
            Register Atmosphere Theme
          </button>
        </form>
      </Modal>

      {/* ==========================================
          MODAL: APPROVE APPLICATION (ASSIGN EVENT)
          ========================================== */}
      <Modal
        title="Approve Applicant & Table Seating"
        open={approveModalOpen}
        onCancel={() => setApproveModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <div className="space-y-4 pt-4 text-xs text-white">
          <p className="text-luxury-muted">
            You are approving membership entry for: <strong className="text-white">{selectedApplication?.fullName}</strong>.
          </p>
          <p className="text-luxury-muted">
            Select the upcoming supper club event chapter to assign this member. If the event capacity of 10 seats is reached, they will be placed on the waitlist automatically.
          </p>

          <div className="flex flex-col space-y-1">
            <label className="text-white uppercase font-bold">Assign Supper Event</label>
            <select
              value={approveForm.eventId}
              onChange={(e) => setApproveForm({ eventId: e.target.value })}
              className="bg-zinc-900 border border-zinc-700 text-white rounded p-2.5 focus:outline-none"
              required
            >
              <option value="">Select Event Chapter</option>
              {events.map(ev => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.bookedSeats}/10 filled)
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <button
              onClick={() => setApproveModalOpen(false)}
              className="px-4 py-2 border border-zinc-700 rounded text-xs uppercase tracking-wider hover:bg-zinc-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleApproveApplication}
              className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              Confirm Approval
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default AdminDashboard;
