import { readData, writeData } from '../utils/jsonFileService.js';
import { generateId } from '../utils/generators.js';

/**
 * GET /api/menu
 * Public or authenticated endpoint to list menu items.
 * Can be filtered by ?eventId=xxx
 */
export const getMenu = async (req, res) => {
  const { eventId } = req.query;

  try {
    const menuItems = readData('menu.json');
    if (eventId) {
      const filtered = menuItems.filter(item => item.eventId === eventId);
      return res.status(200).json(filtered);
    }
    return res.status(200).json(menuItems);
  } catch (error) {
    console.error('Get menu error:', error);
    return res.status(500).json({ error: 'Server error while fetching menu items.' });
  }
};

/**
 * POST /api/menu
 * Admin endpoint to create a new fine-dining dish.
 */
export const createMenuItem = async (req, res) => {
  const {
    eventId,
    course,
    name,
    cuisine,
    description,
    ingredients,
    allergens,
    chefNote,
    dietType,
    available
  } = req.body;

  const imagePath = req.file ? `/uploads/images/${req.file.filename}` : '/images/menu/default.jpg';

  if (!eventId || !course || !name || !cuisine || !description) {
    return res.status(400).json({ error: 'Please provide all required menu item fields.' });
  }

  try {
    const menuItems = readData('menu.json');

    const parseField = (field) => {
      if (!field) return [];
      if (Array.isArray(field)) return field;
      try {
        return JSON.parse(field);
      } catch {
        return field.split(',').map(s => s.trim());
      }
    };

    const newItem = {
      id: generateId('menu'),
      eventId,
      course,
      name,
      cuisine,
      description,
      ingredients: parseField(ingredients),
      allergens: parseField(allergens),
      chefNote: chefNote || '',
      dietType: parseField(dietType),
      imagePath,
      available: available === 'false' ? false : true
    };

    menuItems.push(newItem);
    writeData('menu.json', menuItems);

    return res.status(201).json(newItem);
  } catch (error) {
    console.error('Create menu item error:', error);
    return res.status(500).json({ error: 'Server error while creating menu item.' });
  }
};

/**
 * PUT /api/menu/:id
 * Admin endpoint to edit an existing menu item.
 */
export const updateMenuItem = async (req, res) => {
  const { id } = req.params;
  const {
    eventId,
    course,
    name,
    cuisine,
    description,
    ingredients,
    allergens,
    chefNote,
    dietType,
    available
  } = req.body;

  try {
    const menuItems = readData('menu.json');
    const index = menuItems.findIndex(item => item.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }

    const parseField = (field) => {
      if (field === undefined) return undefined;
      if (Array.isArray(field)) return field;
      try {
        return JSON.parse(field);
      } catch {
        return field.split(',').map(s => s.trim());
      }
    };

    const updatedItem = {
      ...menuItems[index],
      eventId: eventId !== undefined ? eventId : menuItems[index].eventId,
      course: course !== undefined ? course : menuItems[index].course,
      name: name !== undefined ? name : menuItems[index].name,
      cuisine: cuisine !== undefined ? cuisine : menuItems[index].cuisine,
      description: description !== undefined ? description : menuItems[index].description,
      chefNote: chefNote !== undefined ? chefNote : menuItems[index].chefNote,
      available: available !== undefined ? (available === 'true' || available === true) : menuItems[index].available
    };

    const parsedIngredients = parseField(ingredients);
    if (parsedIngredients !== undefined) updatedItem.ingredients = parsedIngredients;

    const parsedAllergens = parseField(allergens);
    if (parsedAllergens !== undefined) updatedItem.allergens = parsedAllergens;

    const parsedDietType = parseField(dietType);
    if (parsedDietType !== undefined) updatedItem.dietType = parsedDietType;

    if (req.file) {
      updatedItem.imagePath = `/uploads/images/${req.file.filename}`;
    }

    menuItems[index] = updatedItem;
    writeData('menu.json', menuItems);

    return res.status(200).json(updatedItem);
  } catch (error) {
    console.error('Update menu item error:', error);
    return res.status(500).json({ error: 'Server error while updating menu item.' });
  }
};

/**
 * DELETE /api/menu/:id
 * Admin endpoint to delete a menu item.
 */
export const deleteMenuItem = async (req, res) => {
  const { id } = req.params;

  try {
    const menuItems = readData('menu.json');
    const filtered = menuItems.filter(item => item.id !== id);

    if (menuItems.length === filtered.length) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }

    writeData('menu.json', filtered);
    return res.status(200).json({ message: 'Menu item deleted successfully.' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    return res.status(500).json({ error: 'Server error while deleting menu item.' });
  }
};
