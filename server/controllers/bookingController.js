import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId } from '../utils/generators.js';

/**
 * Promote the first waitlisted member to a vacant seat.
 */
const promoteFromWaitlist = (eventId, vacantSeatNumber) => {
  const members = readData('members.json');
  const bookings = readData('bookings.json');
  const applications = readData('applications.json');

  // Find first member who is waitlisted for this event
  const waitlistedIndex = members.findIndex(
    m => m.eventId === eventId && m.rsvpStatus === 'waitlist'
  );

  if (waitlistedIndex !== -1) {
    const promotedMember = members[waitlistedIndex];
    promotedMember.seatNumber = vacantSeatNumber;
    promotedMember.rsvpStatus = 'pending'; // Change to pending so they can confirm

    members[waitlistedIndex] = promotedMember;
    writeData('members.json', members);

    // Update booking record
    const bookingIndex = bookings.findIndex(
      b => b.memberId === promotedMember.id && b.eventId === eventId
    );

    if (bookingIndex !== -1) {
      bookings[bookingIndex].rsvpStatus = 'pending';
      bookings[bookingIndex].seatNumber = vacantSeatNumber;
      bookings[bookingIndex].notes = `Promoted from waitlist to seat ${vacantSeatNumber}`;
      writeData('bookings.json', bookings);
    }
    console.log(`Promoted Member ${promotedMember.memberId} to Seat ${vacantSeatNumber}`);
  }
};

/**
 * GET /api/bookings
 * Admin endpoint to list all bookings.
 */
export const getBookings = async (req, res) => {
  try {
    const bookings = readData('bookings.json');
    const members = readData('members.json');
    const applications = readData('applications.json');
    const events = readData('events.json');

    // Populate data for presentation
    const populated = bookings.map(b => {
      const member = members.find(m => m.id === b.memberId);
      const app = member ? applications.find(a => a.id === member.applicationId) : null;
      const event = events.find(e => e.id === b.eventId);

      return {
        ...b,
        memberDetails: member ? {
          memberId: member.memberId,
          invitationCode: member.invitationCode,
          fullName: app ? app.fullName : 'Unknown',
          email: app ? app.email : 'Unknown',
          whatsapp: app ? app.whatsapp : '',
          instagram: app ? app.instagram : ''
        } : null,
        eventDetails: event ? {
          title: event.title,
          eventDate: event.eventDate,
          startTime: event.startTime,
          venue: event.venue
        } : null
      };
    });

    return res.status(200).json(populated);
  } catch (error) {
    console.error('Get bookings error:', error);
    return res.status(500).json({ error: 'Server error while fetching bookings.' });
  }
};

/**
 * PUT /api/bookings/rsvp
 * Member endpoint to confirm or decline their invitation.
 */
export const memberRSVP = async (req, res) => {
  const { rsvpStatus } = req.body; // 'confirmed' | 'declined'
  const { memberId } = req.user;   // Extracted from JWT token

  if (!['confirmed', 'declined'].includes(rsvpStatus)) {
    return res.status(400).json({ error: 'Invalid RSVP status. Must be confirmed or declined.' });
  }

  try {
    const members = readData('members.json');
    const memberIndex = members.findIndex(m => m.memberId === memberId);

    if (memberIndex === -1) {
      return res.status(404).json({ error: 'Member profile not found.' });
    }

    const member = members[memberIndex];
    const eventId = member.eventId;

    if (!eventId) {
      return res.status(400).json({ error: 'You are not currently assigned to any upcoming event.' });
    }

    const previousRsvp = member.rsvpStatus;
    const seatNumber = member.seatNumber;

    // Save update
    member.rsvpStatus = rsvpStatus;

    if (rsvpStatus === 'declined') {
      // Clear seat number if declined
      member.seatNumber = null;
    }

    members[memberIndex] = member;
    writeData('members.json', members);

    // Update corresponding booking in bookings.json
    const bookings = readData('bookings.json');
    const bIndex = bookings.findIndex(b => b.memberId === member.id && b.eventId === eventId);
    
    if (bIndex !== -1) {
      bookings[bIndex].rsvpStatus = rsvpStatus;
      if (rsvpStatus === 'declined') {
        bookings[bIndex].seatNumber = null;
        bookings[bIndex].notes = `Declined by member. Seat ${seatNumber} freed.`;
      } else {
        bookings[bIndex].notes = `Confirmed by member.`;
      }
      writeData('bookings.json', bookings);
    }

    // Trigger waitlist promotion if a seat was freed
    if (rsvpStatus === 'declined' && seatNumber !== null) {
      promoteFromWaitlist(eventId, seatNumber);
    }

    // Recalculate event seat count
    const events = readData('events.json');
    const eventIndex = events.findIndex(e => e.id === eventId);
    if (eventIndex !== -1) {
      const activeBookings = bookings.filter(
        b => b.eventId === eventId && b.rsvpStatus !== 'declined' && b.rsvpStatus !== 'waitlist'
      );
      events[eventIndex].bookedSeats = activeBookings.length;
      writeData('events.json', events);
    }

    return res.status(200).json({
      message: `RSVP successfully registered as ${rsvpStatus}.`,
      member
    });
  } catch (error) {
    console.error('Member RSVP error:', error);
    return res.status(500).json({ error: 'Server error while processing RSVP.' });
  }
};

/**
 * PUT /api/bookings/:id
 * Admin endpoint to update a booking directly (e.g. status override, manual seat change).
 */
export const updateBooking = async (req, res) => {
  const { id } = req.params;
  const { rsvpStatus, seatNumber } = req.body;

  try {
    const bookings = readData('bookings.json');
    const bIndex = bookings.findIndex(b => b.id === id);

    if (bIndex === -1) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    const booking = bookings[bIndex];
    const previousRsvp = booking.rsvpStatus;
    const previousSeat = booking.seatNumber;
    const eventId = booking.eventId;

    booking.rsvpStatus = rsvpStatus !== undefined ? rsvpStatus : booking.rsvpStatus;
    booking.seatNumber = seatNumber !== undefined ? seatNumber : booking.seatNumber;
    
    if (rsvpStatus === 'declined' || rsvpStatus === 'waitlist') {
      booking.seatNumber = null;
    }
    
    bookings[bIndex] = booking;
    writeData('bookings.json', bookings);

    // Sync back to members.json
    const members = readData('members.json');
    const mIndex = members.findIndex(m => m.id === booking.memberId);
    if (mIndex !== -1) {
      members[mIndex].rsvpStatus = booking.rsvpStatus;
      members[mIndex].seatNumber = booking.seatNumber;
      writeData('members.json', members);
    }

    // Trigger promotion if booking changed from active to inactive
    if ((previousRsvp === 'confirmed' || previousRsvp === 'pending') && 
        (rsvpStatus === 'declined' || rsvpStatus === 'waitlist') && 
        previousSeat !== null) {
      promoteFromWaitlist(eventId, previousSeat);
    }

    // Recalculate event seat count
    const events = readData('events.json');
    const eventIndex = events.findIndex(e => e.id === eventId);
    if (eventIndex !== -1) {
      const activeBookings = bookings.filter(
        b => b.eventId === eventId && b.rsvpStatus !== 'declined' && b.rsvpStatus !== 'waitlist'
      );
      events[eventIndex].bookedSeats = activeBookings.length;
      writeData('events.json', events);
    }

    return res.status(200).json(booking);
  } catch (error) {
    console.error('Update booking error:', error);
    return res.status(500).json({ error: 'Server error while updating booking.' });
  }
};

/**
 * DELETE /api/bookings/:id
 * Admin endpoint to cancel and delete a booking.
 */
export const deleteBooking = async (req, res) => {
  const { id } = req.params;

  try {
    const bookings = readData('bookings.json');
    const bIndex = bookings.findIndex(b => b.id === id);

    if (bIndex === -1) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    const booking = bookings[bIndex];
    const eventId = booking.eventId;
    const seatNumber = booking.seatNumber;

    // Filter out the booking
    const filtered = bookings.filter(b => b.id !== id);
    writeData('bookings.json', filtered);

    // Sync member profile
    const members = readData('members.json');
    const mIndex = members.findIndex(m => m.id === booking.memberId);
    if (mIndex !== -1) {
      members[mIndex].eventId = null;
      members[mIndex].seatNumber = null;
      members[mIndex].rsvpStatus = 'pending';
      writeData('members.json', members);
    }

    // If seat was active, promote waitlist
    if (seatNumber !== null) {
      promoteFromWaitlist(eventId, seatNumber);
    }

    // Recalculate event seat count
    const events = readData('events.json');
    const eventIndex = events.findIndex(e => e.id === eventId);
    if (eventIndex !== -1) {
      const activeBookings = filtered.filter(
        b => b.eventId === eventId && b.rsvpStatus !== 'declined' && b.rsvpStatus !== 'waitlist'
      );
      events[eventIndex].bookedSeats = activeBookings.length;
      writeData('events.json', events);
    }

    return res.status(200).json({ message: 'Booking canceled and seat released.' });
  } catch (error) {
    console.error('Delete booking error:', error);
    return res.status(500).json({ error: 'Server error while canceling booking.' });
  }
};
