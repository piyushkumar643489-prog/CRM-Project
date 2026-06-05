require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Activity = require('../models/Activity');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/enterprise_crm';

const STAGES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
const SOURCES = ['website', 'referral', 'cold_call', 'email_campaign', 'social_media'];
const ACTIVITY_TYPES = ['call', 'email', 'meeting', 'note'];

const companies = ['Acme Corp', 'TechNova', 'BlueSky Ltd', 'Orion Systems', 'Vertex AI', 'CloudPeak', 'DataStream', 'FuturePath', 'InnovateCo', 'NexGen Solutions'];
const firstNames = ['James', 'Sophia', 'Liam', 'Olivia', 'Noah', 'Emma', 'Mason', 'Ava', 'Ethan', 'Isabella'];
const lastNames = ['Anderson', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Taylor'];
const subjects = ['Follow-up call', 'Product demo', 'Proposal sent', 'Contract review', 'Onboarding call', 'Check-in email', 'Meeting notes'];

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randNum = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randDate = (daysBack) => new Date(Date.now() - randNum(0, daysBack) * 86400000);

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany(), Lead.deleteMany(), Customer.deleteMany(), Deal.deleteMany(), Activity.deleteMany()]);
    console.log('🗑️  Cleared existing data');

    // Create users
    const users = await User.create([
      { name: 'Alex Carter', email: 'admin@crm.com', password: 'Admin@123', role: 'super_admin', phone: '+1-555-0100', department: 'Management' },
      { name: 'Jordan Lee', email: 'manager@crm.com', password: 'Manager@123', role: 'manager', phone: '+1-555-0101', department: 'Sales' },
      { name: 'Sam Rivera', email: 'rep1@crm.com', password: 'Rep@123', role: 'sales_rep', phone: '+1-555-0102', department: 'Sales' },
      { name: 'Taylor Brooks', email: 'rep2@crm.com', password: 'Rep@123', role: 'sales_rep', phone: '+1-555-0103', department: 'Sales' },
      { name: 'Morgan Chase', email: 'viewer@crm.com', password: 'View@123', role: 'viewer', phone: '+1-555-0104', department: 'Marketing' },
    ]);
    console.log(`👥 Created ${users.length} users`);

    const salesUsers = users.filter((u) => ['sales_rep', 'manager', 'super_admin'].includes(u.role));

    // Create 30 leads
    const leadsData = Array.from({ length: 30 }, (_, i) => ({
      firstName: rand(firstNames),
      lastName: rand(lastNames),
      email: `lead${i + 1}@${rand(companies).toLowerCase().replace(/\s/g, '')}.com`,
      phone: `+1-555-${String(randNum(1000, 9999))}`,
      company: rand(companies),
      jobTitle: rand(['CEO', 'CTO', 'VP Sales', 'Director', 'Manager']),
      source: rand(SOURCES),
      status: rand(STAGES),
      value: randNum(5000, 150000),
      probability: randNum(10, 90),
      assignedTo: rand(salesUsers)._id,
      expectedCloseDate: randDate(-60),
      tags: [rand(['enterprise', 'smb', 'startup', 'hot', 'warm', 'cold'])],
      notes: `Initial contact made. ${rand(['Very interested.', 'Needs follow-up.', 'Budget confirmed.', 'Evaluating competitors.'])}`,
      createdAt: randDate(90),
    }));
    const leads = await Lead.create(leadsData);
    console.log(`📋 Created ${leads.length} leads`);

    // Create 20 customers (from first 20 leads)
    const customersData = leads.slice(0, 20).map((lead) => ({
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      jobTitle: lead.jobTitle,
      assignedTo: lead.assignedTo,
      convertedFrom: lead._id,
      status: rand(['active', 'active', 'active', 'inactive']),
      industry: rand(['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing']),
      annualRevenue: randNum(500000, 50000000),
      tags: lead.tags,
      createdAt: randDate(60),
    }));
    const customers = await Customer.create(customersData);
    console.log(`👥 Created ${customers.length} customers`);

    // Create 40 deals
    const dealsData = Array.from({ length: 40 }, (_, i) => {
      const stage = rand(STAGES);
      const isWon = stage === 'won';
      const isLost = stage === 'lost';
      const closeDate = randDate(120);
      return {
        title: `Deal with ${rand(companies)} - ${rand(['Enterprise Plan', 'Pro License', 'Annual Subscription', 'Custom Solution'])}`,
        relatedTo: { model: i % 2 === 0 ? 'Customer' : 'Lead', id: i % 2 === 0 ? rand(customers)._id : rand(leads)._id },
        stage,
        value: randNum(10000, 500000),
        probability: isWon ? 100 : isLost ? 0 : randNum(10, 90),
        assignedTo: rand(salesUsers)._id,
        expectedCloseDate: closeDate,
        actualCloseDate: (isWon || isLost) ? closeDate : undefined,
        currency: 'USD',
        createdAt: randDate(90),
      };
    });
    const deals = await Deal.create(dealsData);
    console.log(`💼 Created ${deals.length} deals`);

    // Create 80 activities
    const activitiesData = Array.from({ length: 80 }, () => {
      const type = rand(ACTIVITY_TYPES);
      const relModel = rand(['Lead', 'Customer', 'Deal']);
      const relId = relModel === 'Lead' ? rand(leads)._id : relModel === 'Customer' ? rand(customers)._id : rand(deals)._id;
      return {
        type,
        subject: rand(subjects),
        description: rand([
          'Discussed pricing and product features in detail.',
          'Left a voicemail. Will follow up tomorrow.',
          'Sent a detailed proposal document.',
          'Customer expressed strong interest.',
          'Scheduled a product demonstration.',
          'Reviewed contract terms. Minor revisions needed.',
        ]),
        relatedTo: { model: relModel, id: relId },
        createdBy: rand(salesUsers)._id,
        status: rand(['completed', 'completed', 'completed', 'pending']),
        scheduledAt: randDate(30),
        completedAt: randDate(30),
        duration: type === 'call' || type === 'meeting' ? randNum(15, 90) : undefined,
        createdAt: randDate(60),
      };
    });
    await Activity.create(activitiesData);
    console.log(`📅 Created 80 activities`);

    console.log('\n✨ Database seeded successfully!\n');
    console.log('Demo Credentials:');
    console.log('┌─────────────────────────────────────────────────────────────┐');
    console.log('│  Role         │ Email                │ Password              │');
    console.log('├─────────────────────────────────────────────────────────────┤');
    console.log('│  Super Admin  │ admin@crm.com        │ Admin@123             │');
    console.log('│  Manager      │ manager@crm.com      │ Manager@123           │');
    console.log('│  Sales Rep    │ rep1@crm.com         │ Rep@123               │');
    console.log('│  Sales Rep 2  │ rep2@crm.com         │ Rep@123               │');
    console.log('│  Viewer       │ viewer@crm.com       │ View@123              │');
    console.log('└─────────────────────────────────────────────────────────────┘\n');
    process.exit(0);
  } catch (err) {
    console.error('Seeder error:', err);
    process.exit(1);
  }
};

seed();
