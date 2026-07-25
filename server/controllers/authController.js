import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { readData } from '../utils/jsonFileService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_pa_table_club_key';

/**
 * POST /api/auth/admin/login
 * Authenticates admin using email and password.
 */
export const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const users = readData('users.json');
    // Find admin user
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === 'admin');
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: 'admin', profileId: user.profileId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      token,
      role: 'admin',
      user: {
        email: user.email,
        name: 'Executive Admin'
      },
      expiresIn: '24h'
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ error: 'Server error during authentication.' });
  }
};

/**
 * POST /api/auth/member/login
 * Authenticates selected member using email + invitation code or memberId.
 */
export const memberLogin = async (req, res) => {
  const { email, invitationCodeOrId } = req.body;

  if (!email || !invitationCodeOrId) {
    return res.status(400).json({ error: 'Email and Invitation Code or Member ID are required.' });
  }

  try {
    const applications = readData('applications.json');
    const members = readData('members.json');

    // 1. Find approved application with email
    const application = applications.find(
      app => app.email.toLowerCase() === email.toLowerCase() && app.status === 'approved'
    );

    if (!application) {
      return res.status(401).json({ error: 'No approved membership application found for this email.' });
    }

    // 2. Find member details linked to this application
    const member = members.find(m => m.applicationId === application.id);
    if (!member) {
      return res.status(401).json({ error: 'Membership records not fully configured.' });
    }

    // 3. Verify invitationCode or memberId
    const inputClean = invitationCodeOrId.trim();
    const isCodeMatch = member.invitationCode === inputClean;
    const isIdMatch = member.memberId === inputClean;

    if (!isCodeMatch && !isIdMatch) {
      return res.status(401).json({ error: 'Invalid Invitation Code or Member ID.' });
    }

    // 4. Generate JWT
    const token = jwt.sign(
      { id: member.id, email: application.email, role: 'member', memberId: member.memberId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 5. Query and attach event details if assigned
    const events = readData('events.json');
    const event = member.eventId ? events.find(ev => ev.id === member.eventId) : null;

    return res.status(200).json({
      token,
      role: 'member',
      member: {
        id: member.id,
        memberId: member.memberId,
        invitationCode: member.invitationCode,
        fullName: application.fullName,
        email: application.email,
        rsvpStatus: member.rsvpStatus,
        seatNumber: member.seatNumber,
        qrCodePath: member.qrCodePath,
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
      }
    });
  } catch (error) {
    console.error('Member login error:', error);
    return res.status(500).json({ error: 'Server error during member authentication.' });
  }
};
