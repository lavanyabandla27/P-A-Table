import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId } from '../utils/generators.js';

/**
 * POST /api/contact
 * Submit contact form inquiries.
 */
export const submitContactForm = async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields (name, email, message) are required.' });
  }

  try {
    const contacts = readData('contact.json');

    const newContact = {
      id: generateId('con'),
      name,
      email: email.toLowerCase(),
      message,
      createdAt: new Date().toISOString()
    };

    contacts.push(newContact);
    writeData('contact.json', contacts);

    return res.status(201).json({
      message: 'Inquiry received. Our concierge team will reach out shortly.',
      contact: newContact
    });
  } catch (error) {
    console.error('Contact submit error:', error);
    return res.status(500).json({ error: 'Server error while submitting message.' });
  }
};

/**
 * GET /api/contact
 * Admin endpoint to retrieve all inquiries.
 */
export const getContactInquiries = async (req, res) => {
  try {
    const contacts = readData('contact.json');
    return res.status(200).json(contacts);
  } catch (error) {
    console.error('Get contact inquiries error:', error);
    return res.status(500).json({ error: 'Server error while fetching inquiries.' });
  }
};

/**
 * DELETE /api/contact/:id
 * Admin endpoint to delete an inquiry.
 */
export const deleteInquiry = async (req, res) => {
  const { id } = req.params;

  try {
    const contacts = readData('contact.json');
    const filtered = contacts.filter(item => item.id !== id);

    if (contacts.length === filtered.length) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    writeData('contact.json', filtered);
    return res.status(200).json({ message: 'Inquiry deleted successfully.' });
  } catch (error) {
    console.error('Delete inquiry error:', error);
    return res.status(500).json({ error: 'Server error while deleting inquiry.' });
  }
};
