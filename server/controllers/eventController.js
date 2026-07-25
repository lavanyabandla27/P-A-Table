import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId } from '../utils/generators.js';

/**
 * Automatically checks and updates events whose dates are past to 'completed'.
 */
export const refreshEventStatuses = () => {
  try {
    const events = readData('events.json');
    let changed = false;
    const now = new Date();

    events.forEach(ev => {
      if (ev.status !== 'completed') {
        const dateStr = ev.eventDate;
        const timeStr = ev.endTime || ev.startTime || '23:59';
        const eventEnd = new Date(`${dateStr}T${timeStr}:00`);

        if (eventEnd < now) {
          ev.status = 'completed';
          changed = true;
        }
      }
    });

    if (changed) {
      writeData('events.json', events);
    }
    return events;
  } catch (error) {
    console.error('Error refreshing event statuses:', error);
    return readData('events.json');
  }
};

/**
 * GET /api/events
 * Retrieve list of all events.
 */
export const getEvents = async (req, res) => {
  try {
    const events = refreshEventStatuses();
    return res.status(200).json(events);
  } catch (error) {
    console.error('Get events error:', error);
    return res.status(500).json({ error: 'Server error while listing events.' });
  }
};

/**
 * POST /api/events
 * Admin endpoint to create a new supper club event.
 */
export const createEvent = async (req, res) => {
  const { title, theme, description, eventDate, startTime, endTime, venue } = req.body;

  if (!title || !theme || !description || !eventDate || !startTime || !endTime || !venue) {
    return res.status(400).json({ error: 'Please provide all event details.' });
  }

  try {
    const events = readData('events.json');

    const newEvent = {
      id: generateId('ev'),
      title,
      theme,
      description,
      eventDate,
      startTime,
      endTime,
      venue,
      capacity: 10,
      bookedSeats: 0,
      status: 'scheduled'
    };

    events.push(newEvent);
    writeData('events.json', events);

    return res.status(201).json(newEvent);
  } catch (error) {
    console.error('Create event error:', error);
    return res.status(500).json({ error: 'Server error while creating event.' });
  }
};

/**
 * PUT /api/events/:id
 * Admin endpoint to update an existing event.
 */
export const updateEvent = async (req, res) => {
  const { id } = req.params;
  const { title, theme, description, eventDate, startTime, endTime, venue, status } = req.body;

  try {
    const events = readData('events.json');
    const index = events.findIndex(ev => ev.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const updatedEvent = {
      ...events[index],
      title: title !== undefined ? title : events[index].title,
      theme: theme !== undefined ? theme : events[index].theme,
      description: description !== undefined ? description : events[index].description,
      eventDate: eventDate !== undefined ? eventDate : events[index].eventDate,
      startTime: startTime !== undefined ? startTime : events[index].startTime,
      endTime: endTime !== undefined ? endTime : events[index].endTime,
      venue: venue !== undefined ? venue : events[index].venue,
      status: status !== undefined ? status : events[index].status
    };

    events[index] = updatedEvent;
    writeData('events.json', events);

    return res.status(200).json(updatedEvent);
  } catch (error) {
    console.error('Update event error:', error);
    return res.status(500).json({ error: 'Server error while updating event.' });
  }
};

/**
 * DELETE /api/events/:id
 * Admin endpoint to delete an event.
 */
export const deleteEvent = async (req, res) => {
  const { id } = req.params;

  try {
    const events = readData('events.json');
    const filtered = events.filter(ev => ev.id !== id);

    if (events.length === filtered.length) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    writeData('events.json', filtered);

    // Cascade clear: members assigned to this event are reset to eventId = null, seatNumber = null, rsvpStatus = 'pending'
    const members = readData('members.json');
    const bookings = readData('bookings.json');

    members.forEach(m => {
      if (m.eventId === id) {
        m.eventId = null;
        m.seatNumber = null;
        m.rsvpStatus = 'pending';
      }
    });
    writeData('members.json', members);

    // Filter out bookings related to this event
    const remainingBookings = bookings.filter(b => b.eventId !== id);
    writeData('bookings.json', remainingBookings);

    return res.status(200).json({ message: 'Event deleted and members unassigned successfully.' });
  } catch (error) {
    console.error('Delete event error:', error);
    return res.status(500).json({ error: 'Server error while deleting event.' });
  }
};
