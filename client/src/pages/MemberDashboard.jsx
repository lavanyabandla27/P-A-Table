import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Calendar, Compass, MapPin, Award, CheckCircle, XCircle, Clock, Link as LinkIcon, Download, Sparkles } from 'lucide-react';
import { message, Timeline } from 'antd';
import { Link } from 'react-router-dom';

const MemberDashboard = () => {
  const { user, refreshMemberProfile, isOffline } = useAuth();
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [rsvpLoading, setRsvpLoading] = useState(false);

  // Recalculate countdown
  useEffect(() => {
    if (!user || !user.event || !user.event.eventDate) return;

    const targetDate = new Date(`${user.event.eventDate}T${user.event.startTime || '19:30:00'}`);
    
    const interval = setInterval(() => {
      const now = new Date();
      const difference = targetDate - now;

      if (difference <= 0) {
        clearInterval(interval);
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0 });
      } else {
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);
        setCountdown({ days: d, hours: h, mins: m, secs: s });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [user]);

  // Sync and load member details on dashboard mount
  useEffect(() => {
    refreshMemberProfile();
  }, []);

  const handleRSVP = async (status) => {
    if (isOffline) {
      message.error('Connection offline: RSVP updates are disabled.');
      return;
    }
    setRsvpLoading(true);
    try {
      const response = await api.put('/bookings/rsvp', { rsvpStatus: status });
      message.success(`Your reservation has been marked as ${status}.`);
      await refreshMemberProfile(); // Reload user state
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to submit RSVP.');
    } finally {
      setRsvpLoading(false);
    }
  };

  if (!user) return null;

  const { memberId, invitationCode, rsvpStatus, seatNumber, qrCodePath, profile, event } = user;

  const agendaTimeline = [
    {
      time: '19:30',
      title: 'Chamber Arrival',
      description: 'Doors unlock. Concierge security check. Welcoming glass of Champagne Dom Pérignon.'
    },
    {
      time: '20:00',
      title: 'The Seating Symmetries',
      description: 'Ten selected members assume seats. Chef presentation of the thematic culinary chapter.'
    },
    {
      time: '20:15',
      title: 'The Tasting Chapters',
      description: 'Progressive serving of five curated courses paired with vintage vineyards.'
    },
    {
      time: '22:30',
      title: 'Cognac & Conversations',
      description: 'Post-feast discussion. Unlocked salon lounge remains active for member networking.'
    }
  ];

  return (
    <div className="bg-luxury-black min-h-screen py-16 px-6 lg:px-8 max-w-7xl mx-auto relative">
      
      {/* Decorative glow background */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-luxury-gold/5 blur-[120px] pointer-events-none"></div>

      {isOffline && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 p-4 rounded flex flex-col sm:flex-row justify-between items-center text-xs tracking-wider uppercase font-semibold gap-3 animate-pulse mb-8 relative z-10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
            <span>Offline Mode: Showing Cached Ticket Details</span>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center border-b border-white/5 pb-8 mb-12 mt-6 gap-6">
        <div>
          <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold flex items-center">
            <Sparkles size={12} className="mr-1.5" />
            Member Lounge
          </span>
          <h1 className="text-3xl font-bold font-playfair mt-2">Welcome Back, {profile?.fullName}</h1>
          <p className="text-luxury-muted text-xs tracking-wider mt-1">Member Registry ID: {memberId} | Key: {invitationCode}</p>
        </div>

        <div className="flex items-center space-x-4">
          <Link
            to="/menu"
            className="px-6 py-2.5 bg-luxury-gold text-luxury-black text-xs font-bold uppercase tracking-[0.2em] rounded hover:bg-luxury-gold-hover hover-gold-glow transition-all"
          >
            Access Private Menu
          </Link>
        </div>
      </div>

      {/* Conditional: No Event Assigned */}
      {!event ? (
        <div className="glassmorphism p-8 rounded-lg border border-luxury-gold/20 text-center max-w-2xl mx-auto space-y-6">
          <Award className="text-luxury-gold mx-auto opacity-70" size={40} />
          <h2 className="text-2xl font-playfair font-semibold">Registry Access Active</h2>
          <p className="text-luxury-muted text-xs leading-relaxed max-w-md mx-auto">
            You are a registered club member. Our concierge is currently curating compatibility groupings for the upcoming dinner themes. 
            Once assigned to a specific date, your private invitation ticket will unlock here.
          </p>
          <div className="text-xs uppercase tracking-widest text-luxury-gold font-bold">
            Status: SELECTED & WAITING ASSIGNMENT
          </div>
        </div>
      ) : (
        /* Event Assigned Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Col 1 & 2: Ticket details & agenda */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Event Invitation card */}
            <div className="glassmorphism p-6 sm:p-8 rounded-lg border border-white/5 space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Award size={120} />
              </div>

              <div>
                <span className="text-[10px] bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/20 px-2 py-0.5 rounded uppercase tracking-wider font-bold">
                  Exclusive Invitation
                </span>
                <h2 className="text-2xl sm:text-3xl font-playfair font-semibold mt-4 text-white">{event.title}</h2>
                <p className="text-luxury-muted text-xs mt-2 leading-relaxed max-w-xl">{event.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-white/5">
                <div className="flex items-start space-x-3">
                  <Calendar className="text-luxury-gold mt-0.5 flex-shrink-0" size={16} />
                  <div>
                    <h4 className="text-[10px] text-luxury-muted uppercase tracking-wider">Date</h4>
                    <p className="text-xs font-semibold text-white mt-0.5">{event.eventDate}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Clock className="text-luxury-gold mt-0.5 flex-shrink-0" size={16} />
                  <div>
                    <h4 className="text-[10px] text-luxury-muted uppercase tracking-wider">Time (Sharp)</h4>
                    <p className="text-xs font-semibold text-white mt-0.5">{event.startTime} - {event.endTime}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <MapPin className="text-luxury-gold mt-0.5 flex-shrink-0" size={16} />
                  <div>
                    <h4 className="text-[10px] text-luxury-muted uppercase tracking-wider">Venue Location</h4>
                    <p className="text-xs font-semibold text-white mt-0.5">
                      {rsvpStatus === 'confirmed' ? event.venue : 'Locked until RSVP'}
                    </p>
                  </div>
                </div>
              </div>

              {/* RSVP Action Pane */}
              <div className="p-4 bg-luxury-charcoal/40 rounded border border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-white">Your Seating RSVP Status</h4>
                  <p className="text-luxury-muted text-[10px] mt-0.5">
                    {rsvpStatus === 'pending' && 'Please confirm your seat availability at the table.'}
                    {rsvpStatus === 'confirmed' && 'Your seat has been reserved. Prepare details.'}
                    {rsvpStatus === 'declined' && 'You have declined this chapter. Seat has been recycled.'}
                    {rsvpStatus === 'waitlist' && 'Event is full. You are on the priority waitlist.'}
                  </p>
                </div>

                <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                  {rsvpStatus === 'pending' && (
                    <>
                      <button
                        onClick={() => handleRSVP('declined')}
                        disabled={rsvpLoading}
                        className="px-4 py-2 border border-white/10 rounded text-xs uppercase tracking-wider hover:bg-white/5 cursor-pointer disabled:opacity-50"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleRSVP('confirmed')}
                        disabled={rsvpLoading}
                        className="px-4 py-2 bg-luxury-gold text-luxury-black font-semibold rounded text-xs uppercase tracking-wider hover:bg-luxury-gold-hover hover-gold-glow cursor-pointer disabled:opacity-50"
                      >
                        Confirm Seat
                      </button>
                    </>
                  )}

                  {rsvpStatus === 'confirmed' && (
                    <span className="flex items-center space-x-1.5 text-xs text-green-400 uppercase font-semibold">
                      <CheckCircle size={16} />
                      <span>Confirmed Seat {seatNumber}</span>
                    </span>
                  )}

                  {rsvpStatus === 'declined' && (
                    <span className="flex items-center space-x-1.5 text-xs text-red-400 uppercase font-semibold">
                      <XCircle size={16} />
                      <span>Declined</span>
                    </span>
                  )}

                  {rsvpStatus === 'waitlist' && (
                    <span className="flex items-center space-x-1.5 text-xs text-amber-400 uppercase font-semibold animate-pulse">
                      <Clock size={16} />
                      <span>Priority Waitlisted</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Event Timeline / Agenda */}
            <div className="glassmorphism p-6 sm:p-8 rounded-lg border border-white/5 space-y-6">
              <h3 className="text-lg font-playfair font-semibold text-white border-b border-white/5 pb-2">The Night Agenda</h3>
              
              <div className="pt-2 text-white">
                <Timeline
                  mode="left"
                  pending={rsvpStatus === 'waitlist' ? "Awaiting vacant seat..." : false}
                  items={agendaTimeline.map((item) => ({
                    label: <span className="text-luxury-gold font-mono font-semibold text-xs tracking-wider">{item.time}</span>,
                    children: (
                      <div className="space-y-1 pl-2">
                        <h4 className="text-xs uppercase tracking-wider font-semibold text-white/95">{item.title}</h4>
                        <p className="text-luxury-muted text-[11px] leading-relaxed">{item.description}</p>
                      </div>
                    ),
                    color: '#C8A96A'
                  }))}
                />
              </div>
            </div>

          </div>

          {/* Col 3: QR Code & Seat detail ticket */}
          <div className="space-y-8">
            
            {/* The Ticket card */}
            <div className="glassmorphism rounded-lg border border-luxury-gold/25 relative overflow-hidden flex flex-col">
              {/* Ticket header */}
              <div className="bg-luxury-charcoal/90 border-b border-luxury-gold/15 p-4 text-center">
                <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">
                  P&A Table Access Ticket
                </span>
              </div>

              {/* Ticket Body */}
              <div className="p-6 flex-grow flex flex-col items-center text-center space-y-6 relative">
                {/* Visual indicator lines on sides */}
                <div className="absolute left-[-8px] top-1/2 -translate-y-1/2 w-4 h-8 bg-luxury-black rounded-r-full border border-luxury-gold/25 border-l-transparent"></div>
                <div className="absolute right-[-8px] top-1/2 -translate-y-1/2 w-4 h-8 bg-luxury-black rounded-l-full border border-luxury-gold/25 border-r-transparent"></div>

                {/* QR Code section */}
                <div className="w-48 h-48 bg-white p-2 rounded-lg flex items-center justify-center border border-luxury-gold/20 shadow-md">
                  {qrCodePath ? (
                    <img
                      src={qrCodePath}
                      alt="Invitation QR Code Pass"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-[10px] text-black/40 text-center p-4">
                      Awaiting Seat Reservation
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Assigned Seat</div>
                  <div className="text-4xl font-playfair font-bold text-luxury-gold">
                    {seatNumber !== null ? `0${seatNumber}` : '—'}
                  </div>
                  <div className="text-[10px] text-luxury-muted uppercase tracking-wider mt-1">
                    {rsvpStatus === 'confirmed' ? 'ADMIT ONE • SCAN AT ENTRY' : 'RESERVATION UNCONFIRMED'}
                  </div>
                </div>

                {/* Dashed separator */}
                <div className="w-full border-t border-dashed border-white/10 my-2"></div>

                {/* Member Profile brief */}
                <div className="w-full text-left text-[11px] text-luxury-muted space-y-2.5 px-2">
                  <div className="flex justify-between">
                    <span>Attendee:</span>
                    <span className="text-white font-semibold">{profile?.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Theme:</span>
                    <span className="text-white font-semibold">{event.theme}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dress Code:</span>
                    <span className="text-white font-semibold">Black Tie Elegant</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default MemberDashboard;
