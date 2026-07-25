import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId, generateMemberId, generateInvitationCode, generateQR } from '../utils/generators.js';

/**
 * POST /api/applications
 * Public endpoint to submit a new membership application.
 */
export const submitApplication = async (req, res) => {
  const {
    fullName,
    email,
    whatsapp,
    instagram,
    ageGroup,
    occupation,
    city,
    foodPreference,
    allergies,
    motivation
  } = req.body;

  // Validation
  if (!fullName || !email || !whatsapp || !instagram || !ageGroup || !occupation || !city || !motivation) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  try {
    const applications = readData('applications.json');

    // Rule: Unique email for active applications (pending or approved)
    const duplicate = applications.find(
      app => app.email.toLowerCase() === email.toLowerCase() && app.status !== 'rejected'
    );
    if (duplicate) {
      return res.status(409).json({ error: 'An active application with this email already exists.' });
    }

    const newApplication = {
      id: generateId('app'),
      fullName,
      email,
      whatsapp,
      instagram,
      ageGroup,
      occupation,
      city,
      foodPreference: foodPreference || 'None',
      allergies: allergies || 'None',
      motivation,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    applications.push(newApplication);
    writeData('applications.json', applications);

    return res.status(201).json({
      message: 'Application submitted successfully. Our team will review it shortly.',
      application: newApplication
    });
  } catch (error) {
    console.error('Submit application error:', error);
    return res.status(500).json({ error: 'Server error while submitting application.' });
  }
};

/**
 * GET /api/applications
 * Admin endpoint to list all applications.
 */
export const listApplications = async (req, res) => {
  try {
    const applications = readData('applications.json');
    // Sort by newest first
    const sorted = [...applications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.status(200).json(sorted);
  } catch (error) {
    console.error('List applications error:', error);
    return res.status(500).json({ error: 'Server error while listing applications.' });
  }
};

/**
 * PUT /api/applications/:id
 * Admin endpoint to update, approve, or reject an application.
 */
export const updateApplicationStatus = async (req, res) => {
  const { id } = req.params;
  const { status, eventId } = req.body; // status: 'approved' | 'rejected' | 'pending', eventId (required for approval)

  if (!status) {
    return res.status(400).json({ error: 'Status is required.' });
  }

  try {
    const applications = readData('applications.json');
    const appIndex = applications.findIndex(app => app.id === id);

    if (appIndex === -1) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    const application = applications[appIndex];

    // If status is approval, we require assigning an event
    if (status === 'approved') {
      if (!eventId) {
        return res.status(400).json({ error: 'An event must be assigned when approving an application.' });
      }

      const events = readData('events.json');
      const eventIndex = events.findIndex(ev => ev.id === eventId);
      if (eventIndex === -1) {
        return res.status(404).json({ error: 'Assigned event not found.' });
      }

      const event = events[eventIndex];
      const members = readData('members.json');

      // Check capacity
      const eventMembers = members.filter(m => m.eventId === eventId && m.rsvpStatus !== 'declined');
      const isFull = eventMembers.length >= 10;

      let memberStatus = 'selected';
      let memberRsvp = 'pending';
      let seatNumber = null;

      if (isFull) {
        // Waitlist flow
        memberRsvp = 'waitlist';
      } else {
        // Find first available seat number 1-10
        const takenSeats = eventMembers.map(m => m.seatNumber).filter(s => s !== null);
        for (let s = 1; s <= 10; s++) {
          if (!takenSeats.includes(s)) {
            seatNumber = s;
            break;
          }
        }
      }

      // Check if this applicant is already a member
      let member = members.find(m => m.applicationId === id);
      if (!member) {
        const memberId = generateMemberId();
        const invitationCode = generateInvitationCode();

        // Generate QR code file
        const qrCodePath = await generateQR({
          invitationCode,
          memberId,
          email: application.email
        });

        member = {
          id: generateId('mem'),
          memberId,
          invitationCode,
          applicationId: id,
          eventId,
          seatNumber,
          status: memberStatus,
          rsvpStatus: memberRsvp,
          qrCodePath
        };

        members.push(member);
      } else {
        // Update existing member details
        member.eventId = eventId;
        member.seatNumber = seatNumber;
        member.rsvpStatus = memberRsvp;
      }

      // Save members
      writeData('members.json', members);

      // Create or update booking record
      const bookings = readData('bookings.json');
      const existingBookingIndex = bookings.findIndex(b => b.memberId === member.id && b.eventId === eventId);
      
      const bookingData = {
        id: existingBookingIndex !== -1 ? bookings[existingBookingIndex].id : generateId('bk'),
        eventId,
        memberId: member.id,
        seatNumber,
        rsvpStatus: memberRsvp,
        notes: `Assigned on application approval.`
      };

      if (existingBookingIndex !== -1) {
        bookings[existingBookingIndex] = bookingData;
      } else {
        bookings.push(bookingData);
      }
      writeData('bookings.json', bookings);

      // Update event booked seats
      const activeBookings = bookings.filter(b => b.eventId === eventId && b.rsvpStatus !== 'declined' && b.rsvpStatus !== 'waitlist');
      event.bookedSeats = activeBookings.length;
      writeData('events.json', events);
    }

    // Update application record
    application.status = status;
    applications[appIndex] = application;
    writeData('applications.json', applications);

    return res.status(200).json({
      message: `Application successfully ${status}.`,
      application
    });
  } catch (error) {
    console.error('Update application status error:', error);
    return res.status(500).json({ error: 'Server error while updating application status.' });
  }
};

/**
 * DELETE /api/applications/:id
 * Admin endpoint to delete an application.
 */
export const deleteApplication = async (req, res) => {
  const { id } = req.params;

  try {
    const applications = readData('applications.json');
    const filtered = applications.filter(app => app.id !== id);

    if (applications.length === filtered.length) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    writeData('applications.json', filtered);
    
    // Clean up corresponding member/booking records if applicable
    const members = readData('members.json');
    const bookings = readData('bookings.json');
    
    const memberToDelete = members.find(m => m.applicationId === id);
    if (memberToDelete) {
      const remainingMembers = members.filter(m => m.applicationId !== id);
      writeData('members.json', remainingMembers);
      
      const remainingBookings = bookings.filter(b => b.memberId !== memberToDelete.id);
      writeData('bookings.json', remainingBookings);

      // Recalculate event seats
      const events = readData('events.json');
      events.forEach(ev => {
        const evBookings = remainingBookings.filter(b => b.eventId === ev.id && b.rsvpStatus !== 'declined' && b.rsvpStatus !== 'waitlist');
        ev.bookedSeats = evBookings.length;
      });
      writeData('events.json', events);
    }

    return res.status(200).json({ message: 'Application deleted successfully.' });
  } catch (error) {
    console.error('Delete application error:', error);
    return res.status(500).json({ error: 'Server error while deleting application.' });
  }
};
