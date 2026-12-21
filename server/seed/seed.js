const mongoose = require('mongoose');
const config = require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/User');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const ExhibitorApplication = require('../models/ExhibitorApplication');
const Session = require('../models/Session');
const Registration = require('../models/Registration');
const Message = require('../models/Message');
const Feedback = require('../models/Feedback');
const Notification = require('../models/Notification');

const seedDatabase = async () => {
  try {
    await connectDB(config.mongoUri);

    await Promise.all([
      User.deleteMany({}),
      Expo.deleteMany({}),
      Booth.deleteMany({}),
      ExhibitorApplication.deleteMany({}),
      Session.deleteMany({}),
      Registration.deleteMany({}),
      Message.deleteMany({}),
      Feedback.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    // 1. Demo Accounts: 1 Admin, 2 Exhibitors, 2 Attendees
    const admin = await User.create({
      name: 'Elena Vance',
      email: 'admin@eventsphere.com',
      password: 'Password123!',
      role: 'admin',
      organization: 'EventSphere Global Operations',
      jobTitle: 'Director of Expo Operations',
      phone: '+1-555-0100',
      gdprConsent: { accepted: true, marketingOptIn: true },
    });

    const exhibitor1 = await User.create({
      name: 'Marcus Chen',
      email: 'exhibitor1@eventsphere.com',
      password: 'Password123!',
      role: 'exhibitor',
      organization: 'Verdant Grid Energy',
      jobTitle: 'VP of CleanTech Partnerships',
      phone: '+1-555-0142',
      gdprConsent: { accepted: true, marketingOptIn: true },
    });

    const exhibitor2 = await User.create({
      name: 'Priya Nair',
      email: 'exhibitor2@eventsphere.com',
      password: 'Password123!',
      role: 'exhibitor',
      organization: 'Kinetix Robotics Labs',
      jobTitle: 'Head of Enterprise Demos',
      phone: '+1-555-0188',
      gdprConsent: { accepted: true, marketingOptIn: false },
    });

    const attendee1 = await User.create({
      name: 'Daniel Brooks',
      email: 'attendee1@eventsphere.com',
      password: 'Password123!',
      role: 'attendee',
      organization: 'Meridian Venture Partners',
      jobTitle: 'Principal Analyst',
      phone: '+1-555-0211',
      gdprConsent: { accepted: true, marketingOptIn: true },
    });

    const attendee2 = await User.create({
      name: 'Sofia Alvarez',
      email: 'attendee2@eventsphere.com',
      password: 'Password123!',
      role: 'attendee',
      organization: 'Northstar Logistics',
      jobTitle: 'Supply Chain Architect',
      phone: '+1-555-0255',
      gdprConsent: { accepted: true, marketingOptIn: false },
    });

    // 2. Sample Expos
    const now = new Date();
    const daysFromNow = (d, hour = 9) => {
      const dt = new Date(now);
      dt.setDate(dt.getDate() + d);
      dt.setHours(hour, 0, 0, 0);
      return dt;
    };

    const expo1 = await Expo.create({
      title: 'Global Sustainable Infrastructure & CleanTech Expo 2027',
      theme: 'Decarbonized Cities, Smart Grids & Industrial Automation',
      location: 'McCormick Place Convention Center, Chicago',
      venueHall: 'West Building — Hall A',
      description:
        'A three-day international trade show bringing together clean energy pioneers, industrial robotics leaders, municipal planners, and institutional investors.',
      startDate: daysFromNow(14, 9),
      endDate: daysFromNow(16, 18),
      status: 'published',
      floorPlan: {
        rows: 4,
        cols: 6,
        notes: 'Central atrium spine with Island 6x6m flagship pavilions at A1 & A6.',
      },
      capacity: 2500,
      organizer: admin._id,
    });

    const expo2 = await Expo.create({
      title: 'Enterprise AI & Supply Chain Summit 2027',
      theme: 'Autonomous Logistics, Resilient Manufacturing & Applied AI',
      location: 'Austin Convention Center, Austin',
      venueHall: 'Grand Ballroom & Exhibition Wing B',
      description:
        'Hands-on hardware showcases, executive roundtables, and live floor demonstrations across enterprise AI systems and autonomous warehousing.',
      startDate: daysFromNow(38, 9),
      endDate: daysFromNow(40, 17),
      status: 'published',
      floorPlan: {
        rows: 3,
        cols: 5,
        notes: 'Compact executive showcase floor with 15 modular booths.',
      },
      capacity: 1200,
      organizer: admin._id,
    });

    const createBooths = async (expo) => {
      const zones = ['North Pavilion', 'Central Atrium', 'East Tech Wing', 'South Showcase'];
      const prices = { 'Island 6x6m': 3200, 'Corner 4x4m': 2000, 'Standard 3x3m': 1200, 'Startup Pod': 750 };
      const docs = [];
      for (let r = 1; r <= expo.floorPlan.rows; r++) {
        const rowChar = String.fromCharCode(64 + r);
        for (let c = 1; c <= expo.floorPlan.cols; c++) {
          let size = 'Standard 3x3m';
          if (r === 1 && (c === 1 || c === expo.floorPlan.cols)) size = 'Island 6x6m';
          else if (c === 1 || c === expo.floorPlan.cols) size = 'Corner 4x4m';
          else if (r === expo.floorPlan.rows) size = 'Startup Pod';

          docs.push({
            expo: expo._id,
            boothNumber: `${rowChar}${c}`,
            zone: zones[(r - 1) % zones.length],
            row: r,
            col: c,
            size,
            price: prices[size],
            amenities: ['Power Outlet 16A', 'High-Speed Wi-Fi', '2 Exhibitor Badges'],
            status: 'available',
            visitCount: Math.floor(Math.random() * 18),
          });
        }
      }
      return Booth.insertMany(docs);
    };

    const expo1Booths = await createBooths(expo1);
    const expo2Booths = await createBooths(expo2);

    // 3. Exhibitor Applications & Booth Assignments
    const boothA1 = expo1Booths.find((b) => b.boothNumber === 'A1');
    const boothB2 = expo1Booths.find((b) => b.boothNumber === 'B2');
    const boothE2A2 = expo2Booths.find((b) => b.boothNumber === 'A2');

    const app1 = await ExhibitorApplication.create({
      expo: expo1._id,
      exhibitor: exhibitor1._id,
      companyName: 'Verdant Grid Energy',
      category: 'Clean Energy & Microgrids',
      description:
        'Enterprise battery storage microgrids and AI-driven load balancing controllers for commercial campuses and industrial parks.',
      productsServices: ['GridPulse Storage 400kWh', 'Smart Substation Controller', 'Carbon Telemetry Suite'],
      website: 'https://verdantgrid.example.com',
      contactEmail: exhibitor1.email,
      contactPhone: exhibitor1.phone,
      documents: [{ label: 'UL-9540A Safety Certification.pdf', url: 'https://docs.example.com/ul9540a' }],
      staffMembers: [
        { name: 'Marcus Chen', role: 'Lead Architect', email: exhibitor1.email },
        { name: 'Hannah Lin', role: 'Solutions Engineer', email: 'hannah@verdantgrid.example.com' },
      ],
      preferredBooth: boothA1._id,
      assignedBooth: boothA1._id,
      status: 'approved',
      reviewNotes: 'Flagship corner island approved.',
      profileViews: 142,
    });

    boothA1.status = 'occupied';
    boothA1.exhibitor = exhibitor1._id;
    boothA1.application = app1._id;
    boothA1.visitCount = 86;
    await boothA1.save();

    const app2 = await ExhibitorApplication.create({
      expo: expo1._id,
      exhibitor: exhibitor2._id,
      companyName: 'Kinetix Robotics Labs',
      category: 'Industrial Automation',
      description:
        'Autonomous warehouse inspection rovers and collaborative assembly arms built for continuous-operation logistics hubs.',
      productsServices: ['Kinetix Rover M4', 'VisionPick Cobot Arm', 'Fleet Orchestrator SDK'],
      website: 'https://kinetixlabs.example.com',
      contactEmail: exhibitor2.email,
      contactPhone: exhibitor2.phone,
      documents: [{ label: 'CE Compliance Dossier.pdf', url: 'https://docs.example.com/ce-kinetix' }],
      staffMembers: [{ name: 'Priya Nair', role: 'Head of Demos', email: exhibitor2.email }],
      preferredBooth: boothB2._id,
      assignedBooth: boothB2._id,
      status: 'approved',
      reviewNotes: 'Approved for Central Atrium demonstration zone.',
      profileViews: 118,
    });

    boothB2.status = 'occupied';
    boothB2.exhibitor = exhibitor2._id;
    boothB2.application = app2._id;
    boothB2.visitCount = 64;
    await boothB2.save();

    // Pending application in Expo 2 for Admin approval demonstration
    await ExhibitorApplication.create({
      expo: expo2._id,
      exhibitor: exhibitor1._id,
      companyName: 'Verdant Grid Energy',
      category: 'Clean Energy & Microgrids',
      description: 'Backup power resilience modules for autonomous fulfillment facilities.',
      productsServices: ['Warehouse Microgrid Node', 'Peak-Shaving Analytics'],
      contactEmail: exhibitor1.email,
      contactPhone: exhibitor1.phone,
      preferredBooth: boothE2A2._id,
      status: 'pending',
    });

    boothE2A2.status = 'reserved';
    boothE2A2.exhibitor = exhibitor1._id;
    await boothE2A2.save();

    // 4. Sessions / Schedules
    await Session.insertMany([
      {
        expo: expo1._id,
        title: 'Keynote: Architecting Zero-Downtime Industrial Microgrids',
        description: 'How commercial ports and manufacturing campuses achieve 99.98% resilience with distributed storage.',
        speaker: 'Dr. Helena Mercer',
        speakerRole: 'Chief Grid Strategist, North American CleanTech Council',
        topic: 'Clean Energy',
        track: 'Executive Keynote',
        location: 'Keynote Auditorium A',
        startTime: daysFromNow(14, 10),
        endTime: daysFromNow(14, 11),
        capacity: 300,
        bookmarkedBy: [attendee1._id, attendee2._id],
        registeredBy: [attendee1._id],
      },
      {
        expo: expo1._id,
        title: 'Live Floor Workshop: Fleet Orchestration for Autonomous Rovers',
        description: 'Practical walkthrough of multi-vendor telemetry, safety zoning, and real-time floor mapping.',
        speaker: 'Priya Nair',
        speakerRole: 'Head of Enterprise Demos, Kinetix Robotics Labs',
        topic: 'Robotics',
        track: 'Technical Workshop',
        location: 'Innovation Stage B',
        startTime: daysFromNow(14, 13),
        endTime: daysFromNow(14, 14),
        capacity: 90,
        bookmarkedBy: [attendee2._id],
        registeredBy: [attendee1._id, attendee2._id],
      },
      {
        expo: expo1._id,
        title: 'Panel: Institutional Capital in Decarbonized Infrastructure',
        description: 'Evaluating unit economics, hardware warranties, and municipal procurement timelines.',
        speaker: 'Daniel Brooks & Marcus Chen',
        speakerRole: 'Meridian Venture Partners / Verdant Grid Energy',
        topic: 'Investment & Policy',
        track: 'Finance Track',
        location: 'Forum Room 204',
        startTime: daysFromNow(15, 11),
        endTime: daysFromNow(15, 12),
        capacity: 150,
        bookmarkedBy: [attendee1._id],
        registeredBy: [],
      },
      {
        expo: expo2._id,
        title: 'Opening Plenary: Autonomous Supply Chains at Global Scale',
        description: 'Benchmarking predictive inventory routing and edge computer vision across 40+ distribution centers.',
        speaker: 'Arthur Pendelton',
        speakerRole: 'SVP Global Operations, Meridian Logistics',
        topic: 'Supply Chain AI',
        track: 'Main Stage',
        location: 'Grand Ballroom',
        startTime: daysFromNow(38, 10),
        endTime: daysFromNow(38, 11),
        capacity: 400,
        bookmarkedBy: [attendee2._id],
        registeredBy: [attendee2._id],
      },
    ]);

    // 5. Registrations
    await Registration.insertMany([
      {
        expo: expo1._id,
        attendee: attendee1._id,
        ticketCode: 'ES-9821-VIP',
        passType: 'VIP Pass',
        status: 'registered',
        gdprConsent: true,
      },
      {
        expo: expo1._id,
        attendee: attendee2._id,
        ticketCode: 'ES-4410-GEN',
        passType: 'General Pass',
        status: 'checked-in',
        gdprConsent: true,
      },
      {
        expo: expo2._id,
        attendee: attendee2._id,
        ticketCode: 'ES-7192-WRK',
        passType: 'Workshop Pass',
        status: 'registered',
        gdprConsent: true,
      },
    ]);

    // 6. Messages
    await Message.insertMany([
      {
        expo: expo1._id,
        sender: attendee1._id,
        recipient: exhibitor1._id,
        subject: '400kWh Microgrid Spec Sheet & Booth Meeting',
        body: 'Hello Marcus, we are evaluating microgrid deployments for three Midwest portfolios. Can we schedule a 20-minute briefing at Booth A1?',
        threadType: 'attendee-exhibitor',
        appointmentDate: 'Day 1 - 15:00',
      },
      {
        expo: expo1._id,
        sender: exhibitor2._id,
        recipient: admin._id,
        subject: 'Heavy Freight Loading Dock Window',
        body: 'Hi Elena, our Kinetix Rover M4 crate arrives Tuesday at 07:30. Could you confirm Dock Gate 3 clearance for Booth B2?',
        threadType: 'exhibitor-admin',
      },
      {
        expo: expo1._id,
        sender: exhibitor1._id,
        recipient: exhibitor2._id,
        subject: 'Co-hosted Clean Robotics Demo',
        body: 'Hi Priya, since our booths are adjacent in Hall A, would you like to power your mobile charging dock from our GridPulse demo unit?',
        threadType: 'exhibitor-exhibitor',
      },
    ]);

    // 7. Feedback
    await Feedback.insertMany([
      {
        expo: expo1._id,
        user: attendee1._id,
        category: 'suggestion',
        rating: 5,
        subject: 'Clear Floor Plan Navigation',
        message: 'The interactive booth map makes locating CleanTech exhibitors effortless. Adding a calendar export for bookmarked sessions would be a nice future enhancement.',
        status: 'open',
      },
      {
        expo: expo1._id,
        user: exhibitor2._id,
        category: 'support',
        rating: 4,
        subject: 'Additional Badge Request',
        message: 'We have two additional field engineers joining on Day 2. Can our badge allocation be bumped from 2 to 4?',
        status: 'in-review',
        adminResponse: 'Ops team has noted your request; extra badges will be ready at Exhibitor Desk A.',
      },
    ]);

    // 8. Notifications
    await Notification.insertMany([
      {
        user: exhibitor1._id,
        expo: expo1._id,
        title: 'Booth A1 Confirmed',
        message: 'Your Island 6x6m booth (A1) at North Pavilion is officially occupied and live in the directory.',
        type: 'booth',
      },
      {
        user: attendee1._id,
        expo: expo1._id,
        title: 'Session Reminder: Keynote',
        message: 'You bookmarked "Keynote: Architecting Zero-Downtime Industrial Microgrids" in Keynote Auditorium A.',
        type: 'schedule',
      },
    ]);

    console.log('EventSphere database seeded successfully.');
    console.log('Demo Accounts (Password for all: Password123!):');
    console.log('  Admin:      admin@eventsphere.com');
    console.log('  Exhibitor1: exhibitor1@eventsphere.com');
    console.log('  Exhibitor2: exhibitor2@eventsphere.com');
    console.log('  Attendee1:  attendee1@eventsphere.com');
    console.log('  Attendee2:  attendee2@eventsphere.com');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seedDatabase();
