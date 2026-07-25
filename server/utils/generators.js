import path from 'path';
import fs from 'fs';
import QRCode from 'qrcode';

/**
 * Generate a random unique ID with a prefix.
 */
export const generateId = (prefix = '') => {
  const rand = Math.random().toString(36).substring(2, 11);
  const stamp = Date.now().toString(36);
  return `${prefix}${prefix ? '-' : ''}${stamp}-${rand}`;
};

/**
 * Generate an exclusive Member ID.
 * Format: PAT-XXXX (e.g. PAT-4821)
 */
export const generateMemberId = () => {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `PAT-${num}`;
};

/**
 * Generate a secure unique Invitation Code.
 * Format: INV-XXXXXXXX
 */
export const generateInvitationCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `INV-${code}`;
};

/**
 * Generate a QR code containing membership info.
 * Saves file to root uploads/qrcodes/ directory and returns the public path.
 */
export const generateQR = async (memberData) => {
  const { invitationCode, memberId, email } = memberData;
  const qrContent = JSON.stringify({ invitationCode, memberId, email });
  const qrFilename = `${invitationCode}.png`;
  const qrDirectory = path.join(process.cwd(), '../uploads/qrcodes');
  
  // Ensure QR directory exists
  if (!fs.existsSync(qrDirectory)) {
    fs.mkdirSync(qrDirectory, { recursive: true });
  }

  const qrFilePath = path.join(qrDirectory, qrFilename);
  
  // Generate high contrast QR code for reliable scanning
  await QRCode.toFile(qrFilePath, qrContent, {
    color: {
      dark: '#0B0B0B',  // Rich Black
      light: '#FFFFFF'  // White
    },
    width: 250,
    margin: 2
  });

  return `/uploads/qrcodes/${qrFilename}`;
};
