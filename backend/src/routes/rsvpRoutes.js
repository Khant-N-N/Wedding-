import { Router } from 'express';
import RSVP from '../models/RSVP.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public endpoint: guests can submit, but cannot read the guest list.
router.post('/', async (req, res, next) => {
  try {
    const { name, email = '', attendance, guests = 1, note = '' } = req.body;
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanNote = typeof note === 'string' ? note.trim() : '';
    const guestCount = attendance === 'yes' ? Number(guests) : 0;

    if (!cleanName || cleanName.length > 100) {
      return res.status(400).json({ message: 'Please provide a valid name.' });
    }
    if (cleanEmail.length > 150 || (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (!['yes', 'no'].includes(attendance)) {
      return res.status(400).json({ message: 'Please select an attendance option.' });
    }
    if (attendance === 'yes' && (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 6)) {
      return res.status(400).json({ message: 'Guest count must be between 1 and 6.' });
    }
    if (cleanNote.length > 500) {
      return res.status(400).json({ message: 'Your note is too long.' });
    }

    const rsvp = await RSVP.create({
      name: cleanName,
      email: cleanEmail,
      attendance,
      guests: guestCount,
      note: cleanNote,
    });

    return res.status(201).json({ message: 'Your RSVP has been received.', id: rsvp._id });
  } catch (error) {
    return next(error);
  }
});

// All management endpoints require an admin token.
router.get('/', requireAdmin, async (_req, res, next) => {
  try {
    const responses = await RSVP.find().sort({ createdAt: -1 }).lean();
    const attending = responses.filter((item) => item.attendance === 'yes');
    const declined = responses.filter((item) => item.attendance === 'no');
    res.json({
      responses,
      stats: {
        totalResponses: responses.length,
        attendingResponses: attending.length,
        declinedResponses: declined.length,
        confirmedGuests: attending.reduce((sum, item) => sum + item.guests, 0),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const deleted = await RSVP.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'RSVP not found.' });
    res.json({ message: 'RSVP deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
