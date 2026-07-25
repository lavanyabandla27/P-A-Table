import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), '../data');

/**
 * Read data from a JSON file in the data/ directory.
 * @param {string} filename Name of the file (e.g. 'applications.json')
 * @returns {Array|Object} Parsed JSON data, default to empty array
 */
export const readData = (filename) => {
  const filePath = path.join(DATA_DIR, filename);
  try {
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error(`Error reading data from ${filename}:`, error);
    return [];
  }
};

/**
 * Write data to a JSON file in the data/ directory.
 * @param {string} filename Name of the file
 * @param {Array|Object} data Data to write
 * @returns {boolean} Success state
 */
export const writeData = (filename, data) => {
  const filePath = path.join(DATA_DIR, filename);
  try {
    // Ensure data directory exists
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error(`Error writing data to ${filename}:`, error);
    return false;
  }
};
