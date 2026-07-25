import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId } from '../utils/generators.js';

/**
 * GET /api/themes
 * Retrieve list of all dining themes.
 */
export const getThemes = async (req, res) => {
  try {
    const themes = readData('themes.json');
    return res.status(200).json(themes);
  } catch (error) {
    console.error('Get themes error:', error);
    return res.status(500).json({ error: 'Server error while fetching themes.' });
  }
};

/**
 * POST /api/themes
 * Admin endpoint to create a dining theme.
 */
export const createTheme = async (req, res) => {
  const { name, description, colors } = req.body;
  const imagePath = req.file ? `/uploads/images/${req.file.filename}` : '/images/themes/default.jpg';

  if (!name || !description) {
    return res.status(400).json({ error: 'Name and description are required.' });
  }

  try {
    const themes = readData('themes.json');
    const newTheme = {
      id: generateId('th'),
      name,
      description,
      colors: typeof colors === 'string' ? JSON.parse(colors) : (colors || { primary: '#0B0B0B', gold: '#C8A96A' }),
      imagePath
    };

    themes.push(newTheme);
    writeData('themes.json', themes);

    return res.status(201).json(newTheme);
  } catch (error) {
    console.error('Create theme error:', error);
    return res.status(500).json({ error: 'Server error while creating theme.' });
  }
};

/**
 * PUT /api/themes/:id
 * Admin endpoint to update a dining theme.
 */
export const updateTheme = async (req, res) => {
  const { id } = req.params;
  const { name, description, colors } = req.body;
  
  try {
    const themes = readData('themes.json');
    const index = themes.findIndex(th => th.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Theme not found.' });
    }

    const updated = {
      ...themes[index],
      name: name !== undefined ? name : themes[index].name,
      description: description !== undefined ? description : themes[index].description,
      colors: colors !== undefined ? (typeof colors === 'string' ? JSON.parse(colors) : colors) : themes[index].colors
    };

    if (req.file) {
      updated.imagePath = `/uploads/images/${req.file.filename}`;
    }

    themes[index] = updated;
    writeData('themes.json', themes);

    return res.status(200).json(updated);
  } catch (error) {
    console.error('Update theme error:', error);
    return res.status(500).json({ error: 'Server error while updating theme.' });
  }
};

/**
 * DELETE /api/themes/:id
 * Admin endpoint to delete a theme.
 */
export const deleteTheme = async (req, res) => {
  const { id } = req.params;
  try {
    const themes = readData('themes.json');
    const filtered = themes.filter(th => th.id !== id);

    if (themes.length === filtered.length) {
      return res.status(404).json({ error: 'Theme not found.' });
    }

    writeData('themes.json', filtered);
    return res.status(200).json({ message: 'Theme deleted successfully.' });
  } catch (error) {
    console.error('Delete theme error:', error);
    return res.status(500).json({ error: 'Server error while deleting theme.' });
  }
};
