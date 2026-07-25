import express from 'express';
import { authenticateJWT, authorizeRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

// Controller Imports
import { adminLogin, memberLogin } from '../controllers/authController.js';
import { submitApplication, listApplications, updateApplicationStatus, deleteApplication } from '../controllers/applicationController.js';
import { getMyProfile, resendInvite } from '../controllers/memberController.js';
import { getEvents, createEvent, updateEvent, deleteEvent } from '../controllers/eventController.js';
import { getThemes, createTheme, updateTheme, deleteTheme } from '../controllers/themeController.js';
import { getMenu, createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menuController.js';
import { getBookings, memberRSVP, updateBooking, deleteBooking } from '../controllers/bookingController.js';
import { getGallery, uploadGalleryImage, deleteGalleryImage } from '../controllers/galleryController.js';
import { getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } from '../controllers/testimonialController.js';
import { subscribeNewsletter, getSubscribers, deleteSubscriber } from '../controllers/newsletterController.js';
import { submitContactForm, getContactInquiries, deleteInquiry } from '../controllers/contactController.js';
import { getDashboardStats } from '../controllers/dashboardController.js';

const router = express.Router();

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================
router.post('/auth/admin/login', adminLogin);
router.post('/auth/member/login', memberLogin);

// ==========================================
// 2. APPLICATIONS ROUTES
// ==========================================
router.post('/applications', submitApplication); // Public submission
router.get('/applications', authenticateJWT, authorizeRole(['admin']), listApplications);
router.put('/applications/:id', authenticateJWT, authorizeRole(['admin']), updateApplicationStatus);
router.delete('/applications/:id', authenticateJWT, authorizeRole(['admin']), deleteApplication);

// ==========================================
// 3. MEMBERS ROUTES
// ==========================================
router.get('/members/me', authenticateJWT, authorizeRole(['member', 'admin']), getMyProfile);
router.post('/members/resend-invite', authenticateJWT, authorizeRole(['admin']), resendInvite);

// ==========================================
// 4. EVENTS ROUTES
// ==========================================
router.get('/events', getEvents); // Public event lookup
router.post('/events', authenticateJWT, authorizeRole(['admin']), createEvent);
router.put('/events/:id', authenticateJWT, authorizeRole(['admin']), updateEvent);
router.delete('/events/:id', authenticateJWT, authorizeRole(['admin']), deleteEvent);

// ==========================================
// 5. THEMES ROUTES
// ==========================================
router.get('/themes', getThemes); // Public theme lookup
router.post('/themes', authenticateJWT, authorizeRole(['admin']), uploadImage.single('image'), createTheme);
router.put('/themes/:id', authenticateJWT, authorizeRole(['admin']), uploadImage.single('image'), updateTheme);
router.delete('/themes/:id', authenticateJWT, authorizeRole(['admin']), deleteTheme);

// ==========================================
// 6. MENU ROUTES
// ==========================================
router.get('/menu', getMenu); // Public or authenticated menu list
router.post('/menu', authenticateJWT, authorizeRole(['admin']), uploadImage.single('image'), createMenuItem);
router.put('/menu/:id', authenticateJWT, authorizeRole(['admin']), uploadImage.single('image'), updateMenuItem);
router.delete('/menu/:id', authenticateJWT, authorizeRole(['admin']), deleteMenuItem);

// ==========================================
// 7. BOOKINGS ROUTES
// ==========================================
router.get('/bookings', authenticateJWT, authorizeRole(['admin']), getBookings);
router.put('/bookings/rsvp', authenticateJWT, authorizeRole(['member']), memberRSVP); // Member confirms/declines
router.put('/bookings/:id', authenticateJWT, authorizeRole(['admin']), updateBooking);
router.delete('/bookings/:id', authenticateJWT, authorizeRole(['admin']), deleteBooking);

// ==========================================
// 8. GALLERY ROUTES
// ==========================================
router.get('/gallery', getGallery); // Public gallery
router.post('/gallery', authenticateJWT, authorizeRole(['admin']), uploadImage.single('image'), uploadGalleryImage);
router.delete('/gallery/:id', authenticateJWT, authorizeRole(['admin']), deleteGalleryImage);

// ==========================================
// 9. TESTIMONIALS ROUTES
// ==========================================
router.get('/testimonials', getTestimonials); // Public testimonials
router.post('/testimonials', authenticateJWT, authorizeRole(['member', 'admin']), createTestimonial); // Authenticated users can write one
router.put('/testimonials/:id', authenticateJWT, authorizeRole(['admin']), updateTestimonial);
router.delete('/testimonials/:id', authenticateJWT, authorizeRole(['admin']), deleteTestimonial);

// ==========================================
// 10. NEWSLETTER ROUTES
// ==========================================
router.post('/newsletter', subscribeNewsletter); // Public signup
router.get('/newsletter', authenticateJWT, authorizeRole(['admin']), getSubscribers);
router.delete('/newsletter/:id', authenticateJWT, authorizeRole(['admin']), deleteSubscriber);

// ==========================================
// 11. CONTACT ROUTES
// ==========================================
router.post('/contact', submitContactForm); // Public contact message
router.get('/contact', authenticateJWT, authorizeRole(['admin']), getContactInquiries);
router.delete('/contact/:id', authenticateJWT, authorizeRole(['admin']), deleteInquiry);

// ==========================================
// 12. DASHBOARD METRICS ROUTES
// ==========================================
router.get('/dashboard/stats', authenticateJWT, authorizeRole(['admin']), getDashboardStats);

export default router;
