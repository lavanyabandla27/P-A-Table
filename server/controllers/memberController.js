import { readData, writeData } from '../utils/jsonFileService.js';
import { refreshEventStatuses } from './eventController.js';

/**
 * GET /api/members/me
 * Retrieve the profile, invitation status, seat assignment, and assigned event details for the logged-in member.
 */
export const getMyProfile = async (req, res) => {
  try {
    const { memberId } = req.user; // Set in JWT payload during login
    
    const members = readData('members.json');
    const member = members.find(m => m.memberId === memberId);
    
    if (!member) {
      return res.status(404).json({ error: 'Member profile not found.' });
    }

    const applications = readData('applications.json');
    const application = applications.find(app => app.id === member.applicationId);
    
    if (!application) {
      return res.status(404).json({ error: 'Associated application details not found.' });
    }

    const events = refreshEventStatuses();
    const event = member.eventId ? events.find(ev => ev.id === member.eventId) : null;

    return res.status(200).json({
      id: member.id,
      memberId: member.memberId,
      invitationCode: member.invitationCode,
      status: member.status,
      rsvpStatus: member.rsvpStatus,
      seatNumber: member.seatNumber,
      qrCodePath: member.qrCodePath,
      profile: {
        fullName: application.fullName,
        email: application.email,
        whatsapp: application.whatsapp,
        instagram: application.instagram,
        ageGroup: application.ageGroup,
        occupation: application.occupation,
        city: application.city,
        foodPreference: application.foodPreference,
        allergies: application.allergies
      },
      event: event ? {
        id: event.id,
        title: event.title,
        theme: event.theme,
        description: event.description,
        eventDate: event.eventDate,
        startTime: event.startTime,
        endTime: event.endTime,
        venue: event.venue,
        status: event.status
      } : null
    });
  } catch (error) {
    console.error('Fetch member profile error:', error);
    return res.status(500).json({ error: 'Server error while fetching member profile.' });
  }
};

/**
 * POST /api/members/resend-invite
 * Simple endpoint simulation for resending invitation details.
 */
export const resendInvite = async (req, res) => {
  const { memberId } = req.body;
  if (!memberId) {
    return res.status(400).json({ error: 'Member ID is required.' });
  }

  try {
    const members = readData('members.json');
    const member = members.find(m => m.memberId === memberId);
    if (!member) {
      return res.status(404).json({ error: 'Member profile not found.' });
    }

    // In a production app, we would send an SMS or Email here.
    // For local mockup, we return success response.
    return res.status(200).json({
      message: `Invitation email/SMS resent successfully to membership ID: ${memberId}.`,
      invitationCode: member.invitationCode
    });
  } catch (error) {
    console.error('Resend invitation error:', error);
    return res.status(500).json({ error: 'Server error while resending invitation.' });
  }
};
