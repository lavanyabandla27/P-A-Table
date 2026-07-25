import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId } from '../utils/generators.js';

/**
 * GET /api/gallery
 * Retrieve all gallery image links.
 */
export const getGallery = async (req, res) => {
  try {
    const gallery = readData('gallery.json');
    return res.status(200).json(gallery);
  } catch (error) {
    console.error('Get gallery error:', error);
    return res.status(500).json({ error: 'Server error while listing gallery items.' });
  }
};

/**
 * POST /api/gallery
 * Admin endpoint to upload new image to gallery.
 */
export const uploadGalleryImage = async (req, res) => {
  const { caption, eventId } = req.body;
  
  if (!req.file) {
    return res.status(400).json({ error: 'Please upload an image file.' });
  }

  try {
    const gallery = readData('gallery.json');

    const newImage = {
      id: generateId('gal'),
      imagePath: `/uploads/images/${req.file.filename}`,
      caption: caption || '',
      eventId: eventId || null
    };

    gallery.push(newImage);
    writeData('gallery.json', gallery);

    return res.status(201).json(newImage);
  } catch (error) {
    console.error('Upload gallery image error:', error);
    return res.status(500).json({ error: 'Server error while uploading gallery item.' });
  }
};

/**
 * DELETE /api/gallery/:id
 * Admin endpoint to delete a gallery item.
 */
export const deleteGalleryImage = async (req, res) => {
  const { id } = req.params;

  try {
    const gallery = readData('gallery.json');
    const filtered = gallery.filter(item => item.id !== id);

    if (gallery.length === filtered.length) {
      return res.status(404).json({ error: 'Gallery item not found.' });
    }

    writeData('gallery.json', filtered);
    return res.status(200).json({ message: 'Gallery item deleted successfully.' });
  } catch (error) {
    console.error('Delete gallery image error:', error);
    return res.status(500).json({ error: 'Server error while deleting gallery item.' });
  }
};
