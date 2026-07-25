import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.join(process.cwd(), '../data');
const UPLOADS_DIR = path.join(process.cwd(), '../uploads');
const UPLOADS_IMAGES_DIR = path.join(process.cwd(), '../uploads/images');
const UPLOADS_QR_DIR = path.join(process.cwd(), '../uploads/qrcodes');

// Ensure directories exist
[DATA_DIR, UPLOADS_DIR, UPLOADS_IMAGES_DIR, UPLOADS_QR_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

const saveJSON = (filename, data) => {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`Initialized file: ${filePath}`);
};

async function seed() {
  console.log('Seeding P&A Table database...');

  // Hash password for default admin
  const adminPassword = 'admin123';
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(adminPassword, salt);

  const defaultAdmin = {
    id: 'admin-1',
    email: 'admin@pandatable.com',
    name: 'Executive Chef Admin',
    role: 'admin',
    createdAt: new Date().toISOString()
  };

  const defaultUser = {
    id: 'user-admin-1',
    email: 'admin@pandatable.com',
    passwordHash: passwordHash,
    role: 'admin',
    profileId: 'admin-1',
    createdAt: new Date().toISOString()
  };

  saveJSON('admins.json', [defaultAdmin]);
  saveJSON('users.json', [defaultUser]);

  // Seed Themes
  const themes = [
    {
      id: 'theme-1',
      name: 'Truffle & Gold Aura',
      description: 'An opulent journey focusing on winter black truffles, edible 24k gold leaf, and vintage wines. A dark, candlelit aesthetic designed for sensory indulgence.',
      colors: { primary: '#0B0B0B', gold: '#C8A96A' },
      imagePath: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800'
    },
    {
      id: 'theme-2',
      name: 'Midnight in Tokyo',
      description: 'Modern Japanese Kaiseki fusion. Minimalism meets mastery with bluefin tuna, wagyu beef, and single-malt pairings, accompanied by contemporary ambient soundscapes.',
      colors: { primary: '#0F1219', gold: '#D4AF37' },
      imagePath: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=800'
    },
    {
      id: 'theme-3',
      name: 'Renaissance Candlelight',
      description: 'Step back into 16th-century Florence. Historic European culinary techniques, long slow-cooked wild game, and spiced meads served on heavy oak under soft amber light.',
      colors: { primary: '#1A0F0F', gold: '#E5C158' },
      imagePath: 'https://images.unsplash.com/photo-1615887023516-9b6bcd559e87?q=80&w=800'
    }
  ];
  saveJSON('themes.json', themes);

  // Seed Events
  const events = [
    {
      id: 'event-1',
      title: 'The Truffle & Gold Autumn Assembly',
      theme: 'Truffle & Gold Aura',
      description: 'Our flagship dining experience, highlighting the pairing of Italian white truffles and delicate gold leaf plating.',
      eventDate: '2026-10-15',
      startTime: '19:30',
      endTime: '22:30',
      venue: 'The Gilded Chamber, Secret Location',
      capacity: 10,
      bookedSeats: 0,
      status: 'scheduled'
    },
    {
      id: 'event-2',
      title: 'Midnight in Tokyo: Autumn Equinox',
      theme: 'Midnight in Tokyo',
      description: 'An exclusive 9-course Kaiseki dinner exploring clean, seasonal Japanese flavors and exceptional sakes.',
      eventDate: '2026-11-20',
      startTime: '20:00',
      endTime: '23:00',
      venue: 'The Zen Atelier, Secret Location',
      capacity: 10,
      bookedSeats: 0,
      status: 'scheduled'
    }
  ];
  saveJSON('events.json', events);

  // Seed Menu Items
  const menuItems = [
    {
      id: 'menu-1',
      eventId: 'event-1',
      course: 'Amuse-Bouche',
      name: 'Gilded Quail Egg',
      cuisine: 'French Contemporary',
      description: 'Soft-boiled quail egg wrapped in 24k gold leaf, served over a micro-nest of crispy leeks with a drop of white truffle oil.',
      ingredients: ['Quail egg', '24k gold leaf', 'Leeks', 'White truffle oil', 'Fleur de sel'],
      allergens: ['Eggs'],
      chefNote: 'Eat it in one bite to experience the release of warm truffle yolk combined with the crunch of gilded leeks.',
      dietType: ['Gluten-Free'],
      imagePath: '/images/menu/quail_egg.jpg',
      available: true
    },
    {
      id: 'menu-2',
      eventId: 'event-1',
      course: 'Appetizer',
      name: 'Forest Floor Tartlet',
      cuisine: 'Modern European',
      description: 'Wild forest mushrooms sautéed in thyme butter, layered on a flaky charcoal pastry shell, topped with freshly shaved black truffles.',
      ingredients: ['Wild mushrooms', 'Thyme', 'Butter', 'Charcoal pastry', 'Black truffle', 'Parmigiano-Reggiano'],
      allergens: ['Gluten', 'Dairy'],
      chefNote: 'The charcoal tart shell reflects our dark, moody aesthetic while adding an earthy bitterness that cuts through the rich butter.',
      dietType: ['Vegetarian'],
      imagePath: '/images/menu/mushroom_tart.jpg',
      available: true
    },
    {
      id: 'menu-3',
      eventId: 'event-1',
      course: 'Main',
      name: 'Wagyu Tenderloin in Gold Leaf',
      cuisine: 'Fusion Luxury',
      description: 'A5 Wagyu tenderloin pan-seared and wrapped in edible gold leaf, served with parsnip puree and a rich black truffle bordelaise sauce.',
      ingredients: ['A5 Wagyu beef', 'Gold leaf', 'Parsnips', 'Beef bone broth', 'Black truffle', 'Red wine'],
      allergens: ['Dairy', 'Sulphites'],
      chefNote: 'We rest the Wagyu for exactly 8 minutes before wrapping to preserve the moisture and allow the gold foil to melt slightly onto the crust.',
      dietType: ['Gluten-Free'],
      imagePath: '/images/menu/wagyu_gold.jpg',
      available: true
    },
    {
      id: 'menu-4',
      eventId: 'event-1',
      course: 'Dessert',
      name: 'The Golden Cocoon',
      cuisine: 'Pastry Art',
      description: 'A delicate white chocolate sphere filled with dark chocolate truffle mousse, gold-dusted honeycomb, and a warm caramel sauce pour-over.',
      ingredients: ['White chocolate', 'Dark chocolate', 'Cream', 'Honeycomb', 'Gold dust', 'Caramel'],
      allergens: ['Dairy', 'Soy'],
      chefNote: 'Watch the outer white chocolate cocoon dissolve as we pour the warm salted caramel at your table.',
      dietType: ['Vegetarian', 'Gluten-Free'],
      imagePath: '/images/menu/golden_cocoon.jpg',
      available: true
    }
  ];
  saveJSON('menu.json', menuItems);

  // Seed Testimonials
  const testimonials = [
    {
      id: 'test-1',
      name: 'Evelyn Mercer',
      profession: 'Art Curator & Critic',
      review: 'The absolute peak of dining in the city. The secrecy, the detail, and the 10-seat limit make it feel like an elite club of culinary art. The gold-wrapped Wagyu is a masterpiece.',
      rating: 5,
      photo: '/images/testimonials/evelyn.jpg'
    },
    {
      id: 'test-2',
      name: 'Dr. Julian Vance',
      profession: 'Neurosurgeon',
      review: 'An unforgettable experience. The chef explained the story of each dish, and the wine pairings were divine. It transcends dining and becomes a sensory performance.',
      rating: 5,
      photo: '/images/testimonials/julian.jpg'
    },
    {
      id: 'test-3',
      name: 'Clara Sterling',
      profession: 'Fashion Director',
      review: 'P&A Table is not a restaurant. It is theater, intimacy, and gastronomy combined. The candlelit atmosphere creates an instant bond among the ten selected guests.',
      rating: 5,
      photo: '/images/testimonials/clara.jpg'
    }
  ];
  saveJSON('testimonials.json', testimonials);

  // Seed Gallery Images (sample items)
  const gallery = [
    {
      id: 'gal-1',
      imagePath: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=800',
      caption: 'The candlelit symmetry of our Truffle & Gold Assembly. Ten selected visionaries gather to spark dialogue, build connections, and exchange diverse ideas.',
      category: 'connections',
      eventId: 'event-1'
    },
    {
      id: 'gal-2',
      imagePath: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?q=80&w=800',
      caption: 'Chef admin describing the menu composition to our guests. Culinary craftsmanship meets storytelling, turning each dish into a narrative chapter.',
      category: 'gastronomy',
      eventId: 'event-1'
    },
    {
      id: 'gal-3',
      imagePath: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800',
      caption: 'Computer scientists, designers, and innovators conversing. Where emerging technologies, books, and entrepreneurship merge with the art of fine hospitality.',
      category: 'innovation',
      eventId: 'event-1'
    },
    {
      id: 'gal-4',
      imagePath: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?q=80&w=800',
      caption: 'Thoughtful conversations and genuine respect for different perspectives. Creating lasting bonds that leave everyone with a fresh point of view.',
      category: 'connections',
      eventId: 'event-2'
    },
    {
      id: 'gal-5',
      imagePath: 'https://images.unsplash.com/photo-1607190074257-dd4b7af0309f?q=80&w=800',
      caption: 'A sensory journey of flavor details. Exceptional dining is about highlighting creativity, craftsmanship, and local organic ingredients.',
      category: 'gastronomy',
      eventId: 'event-2'
    },
    {
      id: 'gal-6',
      imagePath: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=800',
      caption: 'Exploring modern, clean design symmetries. Merging technology, problem-solving, and clean interfaces with high-end culinary hospitality.',
      category: 'innovation',
      eventId: 'event-2'
    }
  ];
  saveJSON('gallery.json', gallery);

  // Initialize other files as empty arrays
  saveJSON('applications.json', []);
  saveJSON('members.json', []);
  saveJSON('bookings.json', []);
  saveJSON('newsletter.json', []);
  saveJSON('contact.json', []);

  console.log('Database seeded successfully!');
}

seed().catch(err => {
  console.error('Seeding failed:', err);
});
