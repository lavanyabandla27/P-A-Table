import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId } from '../utils/generators.js';

/**
 * POST /api/newsletter
 * Subscribe an email with duplicate protection.
 */
export const subscribeNewsletter = async (req, res) => {
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  try {
    const newsletter = readData('newsletter.json');
    const duplicate = newsletter.find(item => item.email.toLowerCase() === email.toLowerCase());

    if (duplicate) {
      return res.status(409).json({ error: 'This email is already subscribed to our newsletter.' });
    }

    const subscription = {
      id: generateId('news'),
      email: email.toLowerCase(),
      subscribedAt: new Date().toISOString()
    };

    newsletter.push(subscription);
    writeData('newsletter.json', newsletter);

    return res.status(201).json({
      message: 'Thank you for subscribing to the P&A Table newsletter.',
      subscription
    });
  } catch (error) {
    console.error('Newsletter subscribe error:', error);
    return res.status(500).json({ error: 'Server error while subscribing to newsletter.' });
  }
};

/**
 * GET /api/newsletter
 * Admin endpoint to list subscribers.
 */
export const getSubscribers = async (req, res) => {
  try {
    const newsletter = readData('newsletter.json');
    return res.status(200).json(newsletter);
  } catch (error) {
    console.error('Get newsletter subscribers error:', error);
    return res.status(500).json({ error: 'Server error while fetching subscribers.' });
  }
};

/**
 * DELETE /api/newsletter/:id
 * Admin endpoint to delete subscriber.
 */
export const deleteSubscriber = async (req, res) => {
  const { id } = req.params;
  try {
    const newsletter = readData('newsletter.json');
    const filtered = newsletter.filter(item => item.id !== id);

    if (newsletter.length === filtered.length) {
      return res.status(404).json({ error: 'Subscriber not found.' });
    }

    writeData('newsletter.json', filtered);
    return res.status(200).json({ message: 'Subscriber successfully removed.' });
  } catch (error) {
    console.error('Delete subscriber error:', error);
    return res.status(500).json({ error: 'Server error while deleting subscriber.' });
  }
};
