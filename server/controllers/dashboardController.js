import { readData } from '../utils/jsonFileService.js';
import { refreshEventStatuses } from './eventController.js';

/**
 * GET /api/dashboard/stats
 * Retrieve statistics and charts aggregated metrics for Admin Dashboard KPIs.
 */
export const getDashboardStats = async (req, res) => {
  try {
    const applications = readData('applications.json');
    const members = readData('members.json');
    const events = refreshEventStatuses();
    const bookings = readData('bookings.json');
    const newsletter = readData('newsletter.json');
    const contact = readData('contact.json');

    // Counts
    const appStats = {
      total: applications.length,
      pending: applications.filter(a => a.status === 'pending').length,
      approved: applications.filter(a => a.status === 'approved').length,
      rejected: applications.filter(a => a.status === 'rejected').length
    };

    const selectedMembersCount = members.length;
    const upcomingEventsCount = events.filter(e => e.status === 'scheduled' || e.status === 'active').length;
    const totalBookingsCount = bookings.length;
    const confirmedBookingsCount = bookings.filter(b => b.rsvpStatus === 'confirmed').length;
    const newsletterCount = newsletter.length;

    // RSVP Rate
    const rsvpRate = totalBookingsCount > 0 
      ? Math.round((confirmedBookingsCount / totalBookingsCount) * 100) 
      : 0;

    // Monthly applications analytics (grouping by month, e.g. "Jan", "Feb")
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyApps = {};
    
    // Set default values for last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthlyApps[monthNames[d.getMonth()]] = 0;
    }

    applications.forEach(app => {
      if (app.createdAt) {
        const date = new Date(app.createdAt);
        const monthLabel = monthNames[date.getMonth()];
        if (monthlyApps[monthLabel] !== undefined) {
          monthlyApps[monthLabel]++;
        }
      }
    });

    const monthlyAppsChart = Object.keys(monthlyApps).map(month => ({
      month,
      count: monthlyApps[month]
    }));

    // Theme popularity analytics (based on events counts)
    const themeCounts = {};
    events.forEach(ev => {
      themeCounts[ev.theme] = (themeCounts[ev.theme] || 0) + 1;
    });

    const themeChart = Object.keys(themeCounts).map(theme => ({
      theme,
      count: themeCounts[theme]
    }));

    // Recent activities (merged list of latest applications and inquiries)
    const recentApps = [...applications]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(a => ({
        id: a.id,
        type: 'application',
        title: `New application: ${a.fullName}`,
        time: a.createdAt,
        status: a.status
      }));

    const recentInquiries = [...contact]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(c => ({
        id: c.id,
        type: 'contact',
        title: `Message from ${c.name}`,
        time: c.createdAt,
        status: 'new'
      }));

    const recentActivity = [...recentApps, ...recentInquiries]
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 7);

    return res.status(200).json({
      kpis: {
        applications: appStats.total,
        pendingApplications: appStats.pending,
        selectedMembers: selectedMembersCount,
        upcomingEvents: upcomingEventsCount,
        bookings: totalBookingsCount,
        newsletterSubscribers: newsletterCount,
        rsvpRate: `${rsvpRate}%`
      },
      charts: {
        monthlyApplications: monthlyAppsChart,
        themes: themeChart
      },
      recentActivity
    });
  } catch (error) {
    console.error('Fetch dashboard stats error:', error);
    return res.status(500).json({ error: 'Server error while compiling dashboard stats.' });
  }
};
