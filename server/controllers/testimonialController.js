import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId } from '../utils/generators.js';

/**
 * GET /api/testimonials
 * Retrieve all member reviews and testimonials.
 */
export const getTestimonials = async (req, res) => {
  try {
    const testimonials = readData('testimonials.json');
    return res.status(200).json(testimonials);
  } catch (error) {
    console.error('Get testimonials error:', error);
    return res.status(500).json({ error: 'Server error while fetching testimonials.' });
  }
};

/**
 * POST /api/testimonials
 * Create a testimonial.
 */
export const createTestimonial = async (req, res) => {
  const { name, profession, review, rating, photo } = req.body;

  if (!name || !profession || !review || !rating) {
    return res.status(400).json({ error: 'All fields (name, profession, review, rating) are required.' });
  }

  try {
    const testimonials = readData('testimonials.json');

    const newTestimonial = {
      id: generateId('tst'),
      name,
      profession,
      review,
      rating: Number(rating),
      photo: photo || '/images/testimonials/default.jpg'
    };

    testimonials.push(newTestimonial);
    writeData('testimonials.json', testimonials);

    return res.status(201).json(newTestimonial);
  } catch (error) {
    console.error('Create testimonial error:', error);
    return res.status(500).json({ error: 'Server error while creating testimonial.' });
  }
};

/**
 * PUT /api/testimonials/:id
 * Edit testimonial.
 */
export const updateTestimonial = async (req, res) => {
  const { id } = req.params;
  const { name, profession, review, rating, photo } = req.body;

  try {
    const testimonials = readData('testimonials.json');
    const index = testimonials.findIndex(t => t.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Testimonial not found.' });
    }

    testimonials[index] = {
      ...testimonials[index],
      name: name !== undefined ? name : testimonials[index].name,
      profession: profession !== undefined ? profession : testimonials[index].profession,
      review: review !== undefined ? review : testimonials[index].review,
      rating: rating !== undefined ? Number(rating) : testimonials[index].rating,
      photo: photo !== undefined ? photo : testimonials[index].photo
    };

    writeData('testimonials.json', testimonials);
    return res.status(200).json(testimonials[index]);
  } catch (error) {
    console.error('Update testimonial error:', error);
    return res.status(500).json({ error: 'Server error while updating testimonial.' });
  }
};

/**
 * DELETE /api/testimonials/:id
 * Delete a testimonial.
 */
export const deleteTestimonial = async (req, res) => {
  const { id } = req.params;

  try {
    const testimonials = readData('testimonials.json');
    const filtered = testimonials.filter(t => t.id !== id);

    if (testimonials.length === filtered.length) {
      return res.status(404).json({ error: 'Testimonial not found.' });
    }

    writeData('testimonials.json', filtered);
    return res.status(200).json({ message: 'Testimonial deleted successfully.' });
  } catch (error) {
    console.error('Delete testimonial error:', error);
    return res.status(500).json({ error: 'Server error while deleting testimonial.' });
  }
};
