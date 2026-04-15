import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = 'Neev@2026';

async function main() {
  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  console.log(`Demo password for all users: ${DEMO_PASSWORD}`);

  // Organization
  const org = await prisma.organization.upsert({
    where: { slug: 'sita-shelters' },
    update: {},
    create: {
      name: 'Sita Shelters Pvt. Ltd.',
      slug: 'sita-shelters',
      gstin: '36AABCS1234A1Z5',
      pan: 'AABCS1234A',
      address: 'Jubilee Hills, Road No. 36',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500033',
      phone: '+919876543210',
      email: 'info@sitashelters.com',
      website: 'https://sitashelters.com',
      plan: 'PROFESSIONAL',
      subscriptionStatus: 'ACTIVE',
      billingCycle: 'MONTHLY',
      maxUnits: 1000,
      maxProjects: 10,
      maxUsers: 50,
      unitCount: 330,
      monthlyRate: BigInt(3500),
      trialEndsAt: null,
      subscriptionEndsAt: new Date('2027-03-31'),
      lastPaymentAt: new Date('2026-03-15'),
      nextBillingAt: new Date('2026-04-15'),
    },
  });
  console.log('Created organization:', org.name);

  // Users (25)
  const userDefs = [
    { email: 'rajesh@sitashelters.com', name: 'Rajesh Sharma', role: 'SUPER_ADMIN' as const, phone: '+919800000001' },
    { email: 'priya@sitashelters.com', name: 'Priya Reddy', role: 'ORG_ADMIN' as const, phone: '+919800000002' },
    { email: 'venkat@sitashelters.com', name: 'Venkat Rao', role: 'PROJECT_MANAGER' as const, phone: '+919800000003' },
    { email: 'anand@sitashelters.com', name: 'Anand Kumar', role: 'PROJECT_MANAGER' as const, phone: '+919800000004' },
    { email: 'srinivas@sitashelters.com', name: 'Srinivas Rao', role: 'SALES_HEAD' as const, phone: '+919800000005' },
    { email: 'ravi@sitashelters.com', name: 'Ravi Teja', role: 'SALES_EXEC' as const, phone: '+919800000006' },
    { email: 'mounika@sitashelters.com', name: 'Mounika Devi', role: 'SALES_EXEC' as const, phone: '+919800000007' },
    { email: 'kiran@sitashelters.com', name: 'Kiran Kumar', role: 'SALES_EXEC' as const, phone: '+919800000008' },
    { email: 'naresh@sitashelters.com', name: 'Naresh Reddy', role: 'SITE_ENGINEER' as const, phone: '+919800000009' },
    { email: 'suresh@sitashelters.com', name: 'Suresh Babu', role: 'SITE_ENGINEER' as const, phone: '+919800000010' },
    { email: 'lakshmi@sitashelters.com', name: 'Lakshmi Prasad', role: 'FINANCE_MANAGER' as const, phone: '+919800000011' },
    { email: 'deepika@sitashelters.com', name: 'Deepika Rani', role: 'FINANCE_EXEC' as const, phone: '+919800000012' },
    { email: 'padma@sitashelters.com', name: 'Padma Rao', role: 'COMMUNITY_MANAGER' as const, phone: '+919800000013' },
    { email: 'rameshg@sitashelters.com', name: 'Ramesh Goud', role: 'FACILITY_MANAGER' as const, phone: '+919800000014' },
    { email: 'mahesh@sitashelters.com', name: 'Mahesh Kumar', role: 'STORE_MANAGER' as const, phone: '+919800000015' },
    { email: 'ganesh@sitashelters.com', name: 'Ganesh', role: 'TECHNICIAN' as const, phone: '+919800000016' },
    { email: 'sunil@sitashelters.com', name: 'Sunil', role: 'TECHNICIAN' as const, phone: '+919800000017' },
    { email: 'raju@sitashelters.com', name: 'Raju', role: 'SECURITY_GUARD' as const, phone: '+919800000018' },
    { email: 'yellaiah@sitashelters.com', name: 'Yellaiah', role: 'SECURITY_GUARD' as const, phone: '+919800000019' },
    { email: 'mallesh@sitashelters.com', name: 'Mallesh', role: 'SECURITY_GUARD' as const, phone: '+919800000020' },
    { email: 'resident1@example.com', name: 'Ramesh Kumar', role: 'RESIDENT_USER' as const, phone: '+919800100001' },
    { email: 'resident2@example.com', name: 'Swetha Reddy', role: 'RESIDENT_USER' as const, phone: '+919800100002' },
    { email: 'resident3@example.com', name: 'Anil Gupta', role: 'RESIDENT_USER' as const, phone: '+919800100003' },
    { email: 'resident4@example.com', name: 'Meena Devi', role: 'RESIDENT_USER' as const, phone: '+919800100004' },
    { email: 'resident5@example.com', name: 'Prakash Rao', role: 'RESIDENT_USER' as const, phone: '+919800100005' },
  ];

  const users: Record<string, { id: string }> = {};
  for (const u of userDefs) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { passwordHash },
      create: { ...u, passwordHash, orgId: org.id },
    });
    users[u.email] = user;
  }
  console.log(`Created ${userDefs.length} users`);

  // Projects
  const exotica = await prisma.project.upsert({
    where: { orgId_slug: { orgId: org.id, slug: 'sita-exotica' } },
    update: {},
    create: {
      name: 'Sita Exotica', slug: 'sita-exotica', type: 'RESIDENTIAL', status: 'ONGOING', orgId: org.id,
      address: 'Tellapur, Near ORR Exit 2', city: 'Hyderabad', state: 'Telangana', pincode: '502032',
      totalUnits: 330, totalArea: 597300, landArea: 15000, gstRate: 5.0,
      reraNumber: 'P02400005678',
      projectStartDate: new Date('2024-01-15'), completionDate: new Date('2027-06-30'),
      estimatedCost: BigInt(35000000000),
      description: 'Premium 3-tower residential complex with 330 luxury apartments',
    },
  });

  const sarovar = await prisma.project.upsert({
    where: { orgId_slug: { orgId: org.id, slug: 'sita-sarovar' } },
    update: {},
    create: {
      name: 'Sita Sarovar', slug: 'sita-sarovar', type: 'RESIDENTIAL', status: 'COMPLETED', orgId: org.id,
      address: 'Gachibowli', city: 'Hyderabad', state: 'Telangana', pincode: '500032',
      totalUnits: 180, gstRate: 5.0,
      projectStartDate: new Date('2020-06-01'), completionDate: new Date('2024-03-31'),
    },
  });

  const cityOne = await prisma.project.upsert({
    where: { orgId_slug: { orgId: org.id, slug: 'sita-city-one' } },
    update: {},
    create: {
      name: 'Sita City One', slug: 'sita-city-one', type: 'COMMERCIAL', status: 'ONGOING', orgId: org.id,
      address: 'HITEC City', city: 'Hyderabad', state: 'Telangana', pincode: '500081',
      totalUnits: 150, gstRate: 18.0,
      projectStartDate: new Date('2024-06-01'),
    },
  });
  console.log('Created 3 projects');

  // Towers for Sita Exotica
  const towerDefs = [
    { name: 'Tower Celosia', floors: 11, unitsPerFloor: 10 },
    { name: 'Tower Astrantia', floors: 11, unitsPerFloor: 10 },
    { name: 'Tower Dahlia', floors: 11, unitsPerFloor: 10 },
  ];

  const towers: Array<{ id: string; name: string; floors: number; unitsPerFloor: number }> = [];
  for (const t of towerDefs) {
    const tower = await prisma.tower.upsert({
      where: { projectId_name: { projectId: exotica.id, name: t.name } },
      update: {},
      create: { ...t, projectId: exotica.id },
    });
    towers.push(tower);
  }
  console.log('Created 3 towers');

  // Units for Sita Exotica (330 units)
  const facings = ['EAST' as const, 'WEST' as const, 'NORTH' as const, 'SOUTH' as const, 'NORTH_EAST' as const, 'SOUTH_EAST' as const, 'NORTH_WEST' as const, 'SOUTH_WEST' as const];
  const bhkTypes = ['TWO_BHK' as const, 'THREE_BHK' as const];
  const statuses = ['AVAILABLE' as const, 'AVAILABLE' as const, 'AVAILABLE' as const, 'AVAILABLE' as const, 'AVAILABLE' as const, 'AVAILABLE' as const, 'BOOKED' as const, 'SOLD' as const];

  let unitCount = 0;
  for (const tower of towers) {
    for (let floor = 0; floor < tower.floors; floor++) {
      for (let u = 1; u <= tower.unitsPerFloor; u++) {
        const prefix = tower.name.split(' ')[1][0];
        const unitNumber = `${prefix}-${floor}${String(u).padStart(2, '0')}`;
        const bhk = bhkTypes[u % 2];
        const superArea = bhk === 'TWO_BHK' ? 1290 : 1880;
        const carpetArea = Math.round(superArea * 0.75);
        const basePrice = BigInt(superArea * 650000);
        const floorPremium = BigInt(floor * superArea * 5000);
        const facing = facings[(u - 1) % facings.length];
        const facingPremium = facing === 'EAST' || facing === 'WEST' ? BigInt(superArea * 10000) : BigInt(0);
        const currentPrice = basePrice + floorPremium + facingPremium;
        const status = statuses[Math.floor(Math.random() * statuses.length)];

        await prisma.unit.upsert({
          where: { towerId_unitNumber: { towerId: tower.id, unitNumber } },
          update: {},
          create: {
            unitNumber, towerId: tower.id, floor, bhk, superArea, carpetArea, balconyArea: superArea * 0.08,
            facing, basePrice, currentPrice, floorPremium, facingPremium, status,
            parkingSlots: bhk === 'THREE_BHK' ? 2 : 1, parkingType: 'Covered',
          },
        });
        unitCount++;
      }
    }
  }
  console.log(`Created ${unitCount} units`);

  // Payment Plans
  const clpPlan = await prisma.paymentPlan.create({
    data: {
      name: 'Construction Linked Plan', description: 'Pay as construction progresses', orgId: org.id,
      templates: {
        create: [
          { name: 'Booking Amount', percentage: 10, sortOrder: 1 },
          { name: 'Agreement Signing', percentage: 10, dueAfterDays: 30, sortOrder: 2 },
          { name: 'Foundation', percentage: 10, constructionStage: 'FOUNDATION', sortOrder: 3 },
          { name: 'Slab', percentage: 20, constructionStage: 'SLAB', sortOrder: 4 },
          { name: 'Brickwork', percentage: 15, constructionStage: 'BRICKWORK', sortOrder: 5 },
          { name: 'Plastering', percentage: 15, constructionStage: 'PLASTERING', sortOrder: 6 },
          { name: 'Possession', percentage: 20, constructionStage: 'HANDOVER', sortOrder: 7 },
        ],
      },
    },
  });

  await prisma.paymentPlan.create({
    data: {
      name: '50:50 Plan', description: 'Pay 50% upfront, 50% on possession', orgId: org.id,
      templates: {
        create: [
          { name: 'Booking Amount', percentage: 10, sortOrder: 1 },
          { name: 'Agreement Signing', percentage: 20, dueAfterDays: 30, sortOrder: 2 },
          { name: 'Slab Completion', percentage: 20, constructionStage: 'SLAB', sortOrder: 3 },
          { name: 'Possession', percentage: 50, constructionStage: 'HANDOVER', sortOrder: 4 },
        ],
      },
    },
  });
  console.log('Created 2 payment plans');

  // Vendors
  const vendorDefs = [
    { name: 'UltraTech Cement Dealer', category: 'CEMENT_DEALER' as const, phone: '+919700000001' },
    { name: 'Ramco Cement Dealer', category: 'CEMENT_DEALER' as const, phone: '+919700000002' },
    { name: 'JSW Steel', category: 'STEEL_SUPPLIER' as const, phone: '+919700000003' },
    { name: 'Sarwotham Steel', category: 'STEEL_SUPPLIER' as const, phone: '+919700000004' },
    { name: 'Kalinga Steel', category: 'STEEL_SUPPLIER' as const, phone: '+919700000005' },
    { name: 'Krishna Sand Suppliers', category: 'SAND_SUPPLIER' as const, phone: '+919700000006' },
    { name: 'Godavari Sand Works', category: 'SAND_SUPPLIER' as const, phone: '+919700000007' },
    { name: 'Rajesh Aggregates', category: 'AGGREGATE_SUPPLIER' as const, phone: '+919700000008' },
    { name: 'Deccan Aggregates', category: 'AGGREGATE_SUPPLIER' as const, phone: '+919700000009' },
  ];

  for (const v of vendorDefs) {
    await prisma.vendor.create({ data: { ...v, orgId: org.id, isApproved: true, city: 'Hyderabad', state: 'Telangana' } });
  }
  console.log(`Created ${vendorDefs.length} vendors`);

  // Sample Leads (10)
  const leadSources = ['WEBSITE', 'WALK_IN', 'REFERRAL', 'NINETY_NINE_ACRES', 'MAGICBRICKS', 'FACEBOOK', 'GOOGLE_ADS', 'JUST_DIAL', 'COLD_CALL', 'NEWSPAPER'] as const;
  const leadStatuses = ['NEW', 'CONTACTED', 'SITE_VISIT_SCHEDULED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'CONVERTED', 'LOST', 'NEW', 'CONTACTED'] as const;
  const leadNames = ['Suresh Kumar', 'Kavitha Reddy', 'Rajendra Prasad', 'Sunitha Devi', 'Vishnu Vardhan', 'Aruna Kumari', 'Sai Krishna', 'Padmini Rao', 'Ganesh Babu', 'Lakshmi Narayana'];

  for (let i = 0; i < 10; i++) {
    await prisma.lead.create({
      data: {
        name: leadNames[i], phone: `+91980010${String(i + 1).padStart(4, '0')}`,
        email: `${leadNames[i].toLowerCase().replace(/\s/g, '.')}@gmail.com`,
        source: leadSources[i], status: leadStatuses[i],
        projectId: exotica.id,
        assignedToId: users['ravi@sitashelters.com'].id,
        createdById: users['srinivas@sitashelters.com'].id,
        interestedBHK: i % 2 === 0 ? 'THREE_BHK' : 'TWO_BHK',
        budget: BigInt((i + 1) * 1500000000),
        score: Math.floor(Math.random() * 80) + 20,
      },
    });
  }
  console.log('Created 10 leads');

  // Clean up previously seeded data (children first to satisfy FK constraints)
  await prisma.pollVote.deleteMany({});
  await prisma.pollOption.deleteMany({});
  await prisma.poll.deleteMany({});
  await prisma.eventRegistration.deleteMany({});
  await prisma.event.deleteMany({});
  await prisma.broadcastRead.deleteMany({});
  await prisma.broadcastReply.deleteMany({});
  await prisma.broadcast.deleteMany({});
  await prisma.vehicle.deleteMany({});
  await prisma.facilityBooking.deleteMany({});
  await prisma.ticketComment.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.paymentMilestone.deleteMany({});
  await prisma.costSheet.deleteMany({});
  await prisma.bookingDocument.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.siteVisit.deleteMany({});
  await prisma.billLineItem.deleteMany({});
  await prisma.maintenanceBill.deleteMany({});
  await prisma.helpdeskTicket.deleteMany({});
  await prisma.resident.deleteMany({ where: { projectId: sarovar.id } });
  console.log('Cleaned up prior core seed data');

  // Additional leads (40 more for realistic pipeline)
  const moreLeadNames = [
    'Harish Chandra', 'Deepa Joshi', 'Ramana Murthy', 'Shobha Rani', 'Nagendra Babu',
    'Bharathi Devi', 'Chandrasekhar', 'Madhavi Latha', 'Sridhar Reddy', 'Bhavani Shankar',
    'Aparna Gupta', 'Vijay Kumar', 'Rekha Nair', 'Naveen Chand', 'Jyothi Lakshmi',
    'Satish Babu', 'Uma Maheshwari', 'Pavan Kumar', 'Anuradha Devi', 'Mahendra Singh',
    'Sandhya Rani', 'Gopal Krishna', 'Nirmala Devi', 'Ranga Rao', 'Vasantha Kumari',
    'Kishore Babu', 'Sunanda Devi', 'Murali Krishna', 'Swapna Rani', 'Raghunath Reddy',
    'Tejaswini', 'Prashanth Kumar', 'Lata Mangeshkar', 'Aravind Reddy', 'Divya Bharathi',
    'Nagarjuna Rao', 'Sushma Reddy', 'Balaji Iyer', 'Girija Devi', 'Chakravarthy',
  ];
  const moreLeadStatuses = [
    'NEW', 'NEW', 'CONTACTED', 'CONTACTED', 'SITE_VISIT_SCHEDULED',
    'SITE_VISIT_DONE', 'NEGOTIATION', 'NEW', 'CONTACTED', 'SITE_VISIT_SCHEDULED',
    'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'CONVERTED', 'LOST',
    'NEW', 'CONTACTED', 'SITE_VISIT_SCHEDULED', 'NEGOTIATION', 'NEW',
    'CONTACTED', 'SITE_VISIT_DONE', 'BOOKING_INITIATED', 'NEW', 'LOST',
    'NEW', 'CONTACTED', 'NEGOTIATION', 'SITE_VISIT_DONE', 'NEW',
    'CONTACTED', 'NEW', 'SITE_VISIT_SCHEDULED', 'NEGOTIATION', 'NEW',
    'CONTACTED', 'NEW', 'SITE_VISIT_DONE', 'NEW', 'CONTACTED',
  ] as const;
  const salesExecs = [users['ravi@sitashelters.com'].id, users['mounika@sitashelters.com'].id, users['kiran@sitashelters.com'].id];
  const moreLeadIds: string[] = [];
  for (let i = 0; i < 40; i++) {
    const lead = await prisma.lead.create({
      data: {
        name: moreLeadNames[i], phone: `+91980020${String(i + 1).padStart(4, '0')}`,
        email: `${moreLeadNames[i].toLowerCase().replace(/\s/g, '.')}@gmail.com`,
        source: leadSources[i % leadSources.length], status: moreLeadStatuses[i],
        projectId: exotica.id,
        assignedToId: salesExecs[i % 3],
        createdById: users['srinivas@sitashelters.com'].id,
        interestedBHK: i % 3 === 0 ? 'THREE_BHK' : 'TWO_BHK',
        budget: BigInt((Math.floor(Math.random() * 10) + 8) * 100000000),
        score: Math.floor(Math.random() * 60) + 30,
      },
    });
    moreLeadIds.push(lead.id);
  }
  console.log('Created 40 more leads (total 50)');

  // Site Visits (35)
  const allLeads = await prisma.lead.findMany({
    where: { projectId: exotica.id },
    take: 35,
    orderBy: { createdAt: 'asc' },
  });
  const visitFeedbacks = [
    'Very impressed with the layout and ventilation. Wants east-facing unit.',
    'Liked the amenities but asking for better price. Will follow up.',
    'Concerned about timeline. Needs possession by Dec 2026.',
    'Loved the location. Wants to bring family for second visit.',
    'Looking for investor-friendly unit. Wants rental yield data.',
    'Comparing with Aparna and My Home. Needs competitive pricing.',
    'Ready to book if 3BHK east facing is available on 7th floor.',
    'Very positive. Husband will visit next weekend.',
    'Wants vastu-compliant unit. Showed C-705 and C-708.',
    'Corporate buyer. Interested in bulk deal for 5 units.',
  ];
  for (let i = 0; i < 35; i++) {
    const daysAgo = Math.floor(Math.random() * 60);
    const scheduledAt = new Date(Date.now() - daysAgo * 86400000);
    const visitStatuses = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'SCHEDULED', 'NO_SHOW'] as const;
    await prisma.siteVisit.create({
      data: {
        leadId: allLeads[i % allLeads.length].id,
        scheduledAt,
        status: visitStatuses[i % visitStatuses.length],
        conductedById: salesExecs[i % 3],
        interestLevel: Math.floor(Math.random() * 5) + 5,
        preferredUnits: `${['C', 'A', 'D'][i % 3]}-${Math.floor(Math.random() * 10)}${String(Math.floor(Math.random() * 10) + 1).padStart(2, '0')}`,
        feedback: visitFeedbacks[i % visitFeedbacks.length],
        rating: Math.floor(Math.random() * 3) + 3,
      },
    });
  }
  console.log('Created 35 site visits');

  // Bookings (25) — use "BOOKED" units from Sita Exotica
  const bookedUnits = await prisma.unit.findMany({
    where: { tower: { projectId: exotica.id }, status: 'BOOKED' },
    take: 25,
    include: { tower: true },
  });
  const convertedLeads = allLeads.slice(0, bookedUnits.length);
  const bookingStatuses = [
    'REGISTERED', 'REGISTERED', 'AGREEMENT_SIGNED', 'AGREEMENT_SIGNED',
    'LOAN_APPROVED', 'TOKEN_PAID', 'TOKEN_PAID', 'AGREEMENT_SIGNED',
    'REGISTRATION_PENDING', 'REGISTERED', 'LOAN_APPLIED', 'AGREEMENT_SIGNED',
    'TOKEN_PAID', 'REGISTERED', 'AGREEMENT_SIGNED', 'LOAN_APPROVED',
    'TOKEN_PAID', 'REGISTERED', 'REGISTRATION_PENDING', 'AGREEMENT_SIGNED',
    'TOKEN_PAID', 'INITIATED', 'REGISTERED', 'AGREEMENT_SIGNED', 'TOKEN_PAID',
  ] as const;
  const customerNames = [
    'Ramesh Kumar', 'Swetha Reddy', 'Anil Gupta', 'Meena Devi', 'Prakash Rao',
    'Harish Chandra', 'Deepa Joshi', 'Ramana Murthy', 'Shobha Rani', 'Nagendra Babu',
    'Bharathi Devi', 'Chandrasekhar', 'Madhavi Latha', 'Sridhar Reddy', 'Bhavani Shankar',
    'Aparna Gupta', 'Vijay Kumar', 'Rekha Nair', 'Naveen Chand', 'Jyothi Lakshmi',
    'Satish Babu', 'Uma Maheshwari', 'Pavan Kumar', 'Anuradha Devi', 'Mahendra Singh',
  ];
  const bookingIds: string[] = [];
  for (let i = 0; i < bookedUnits.length; i++) {
    const unit = bookedUnits[i];
    const baseValue = Number(unit.currentPrice);
    const parkingCharge = 500000 * 100;
    const clubhouseCharge = 300000 * 100;
    const maintenanceDeposit = 200000 * 100;
    const legalCharge = 50000 * 100;
    const stampDuty = Math.round(baseValue * 0.06);
    const regFee = Math.round(baseValue * 0.005);
    const gstAmt = Math.round(baseValue * 0.05);
    const totalValue = baseValue + parkingCharge + clubhouseCharge + maintenanceDeposit + legalCharge + stampDuty + regFee + gstAmt;
    const daysAgo = Math.floor(Math.random() * 120) + 10;
    const booking = await prisma.booking.create({
      data: {
        bookingNumber: `BK-2026-${String(i + 1).padStart(4, '0')}`,
        leadId: convertedLeads[i % convertedLeads.length].id,
        unitId: unit.id,
        projectId: exotica.id,
        createdById: salesExecs[i % 3],
        status: bookingStatuses[i],
        customerName: customerNames[i],
        customerPhone: `+91980030${String(i + 1).padStart(4, '0')}`,
        customerEmail: `${customerNames[i].toLowerCase().replace(/\s/g, '.')}@gmail.com`,
        customerPan: `ABCPD${String(1000 + i)}E`,
        agreementValue: BigInt(baseValue),
        parkingCharge: BigInt(parkingCharge),
        clubhouseCharge: BigInt(clubhouseCharge),
        maintenanceDeposit: BigInt(maintenanceDeposit),
        legalCharge: BigInt(legalCharge),
        stampDuty: BigInt(stampDuty),
        registrationFee: BigInt(regFee),
        gstAmount: BigInt(gstAmt),
        totalValue: BigInt(totalValue),
        paymentPlanId: clpPlan.id,
        loanRequired: i % 3 === 0,
        loanBank: i % 3 === 0 ? ['SBI', 'HDFC', 'ICICI', 'Axis', 'PNB'][i % 5] : null,
        loanAmount: i % 3 === 0 ? BigInt(Math.round(baseValue * 0.75)) : null,
        createdAt: new Date(Date.now() - daysAgo * 86400000),
      },
    });
    bookingIds.push(booking.id);
  }
  console.log(`Created ${bookedUnits.length} bookings`);

  // Payment Milestones & Payments for each booking
  const milestoneNames = ['Booking Amount', 'Agreement Signing', 'Foundation', 'Slab', 'Brickwork', 'Plastering', 'Possession'];
  const milestonePercents = [10, 10, 10, 20, 15, 15, 20];
  const paymentMethods = ['BANK_TRANSFER', 'CHEQUE', 'UPI', 'RAZORPAY', 'DD', 'BANK_TRANSFER'] as const;
  for (let b = 0; b < bookingIds.length; b++) {
    const bookingValue = Number(bookedUnits[b].currentPrice);
    const paidMilestones = Math.floor(Math.random() * 4) + 1;
    for (let m = 0; m < milestoneNames.length; m++) {
      const amount = Math.round(bookingValue * milestonePercents[m] / 100);
      const isPaid = m < paidMilestones;
      const milestone = await prisma.paymentMilestone.create({
        data: {
          bookingId: bookingIds[b],
          name: milestoneNames[m],
          amount: BigInt(amount),
          dueDate: new Date(Date.now() + (m - paidMilestones) * 30 * 86400000),
          status: isPaid ? 'PAID' : m === paidMilestones ? 'DUE' : 'UPCOMING',
          paidAmount: isPaid ? BigInt(amount) : BigInt(0),
          sortOrder: m,
        },
      });
      if (isPaid) {
        await prisma.payment.create({
          data: {
            bookingId: bookingIds[b],
            milestoneId: milestone.id,
            amount: BigInt(amount),
            method: paymentMethods[m % paymentMethods.length],
            status: 'SUCCESS',
            reference: `TXN-${String(b + 1).padStart(3, '0')}-${String(m + 1).padStart(2, '0')}`,
            paymentDate: new Date(Date.now() - (paidMilestones - m) * 25 * 86400000),
          },
        });
      }
    }
  }
  console.log('Created payment milestones and payments');

  // Residents (120) — for Sita Sarovar (completed project)
  const sarovarUnits = await prisma.unit.findMany({
    where: { tower: { projectId: sarovar.id } },
    take: 120,
  });
  let sarovarUnitIds: string[] = [];
  if (sarovarUnits.length === 0) {
    const sarovarTower = await prisma.tower.upsert({
      where: { projectId_name: { projectId: sarovar.id, name: 'Tower A' } },
      update: {},
      create: { name: 'Tower A', floors: 12, unitsPerFloor: 10, projectId: sarovar.id },
    });
    for (let f = 0; f < 12; f++) {
      for (let u = 1; u <= 10; u++) {
        const unit = await prisma.unit.create({
          data: {
            unitNumber: `A-${f}${String(u).padStart(2, '0')}`,
            towerId: sarovarTower.id, floor: f,
            bhk: u <= 6 ? 'TWO_BHK' : 'THREE_BHK',
            superArea: u <= 6 ? 1180 : 1650,
            carpetArea: u <= 6 ? 885 : 1238,
            facing: facings[(u - 1) % facings.length],
            basePrice: BigInt(u <= 6 ? 76700000 : 107250000),
            currentPrice: BigInt(u <= 6 ? 76700000 : 107250000),
            status: 'SOLD',
          },
        });
        sarovarUnitIds.push(unit.id);
      }
    }
    console.log('Created 120 units for Sita Sarovar');
  } else {
    sarovarUnitIds = sarovarUnits.map((u) => u.id);
  }

  const residentNames = [
    'Anand Sharma', 'Priya Menon', 'Vikram Reddy', 'Lakshmi Narayan', 'Suresh Iyer',
    'Kavitha Prasad', 'Rajkumar Singh', 'Deepika Rao', 'Naveen Chandra', 'Sunitha Kumari',
    'Arjun Nair', 'Shalini Gupta', 'Mahesh Babu', 'Revathi Devi', 'Krishna Murthy',
    'Anjali Mehta', 'Venkatesh Rao', 'Padmini Iyer', 'Ganesh Kumar', 'Swapna Reddy',
    'Ravi Shankar', 'Meenakshi Devi', 'Bhaskar Rao', 'Jaya Lakshmi', 'Srikanth Reddy',
    'Nandini Sharma', 'Karthik Iyer', 'Radha Kumari', 'Arun Prakash', 'Savithri Devi',
    'Prashanth Nair', 'Vaishali Rao', 'Mohan Reddy', 'Girija Devi', 'Satya Narayana',
    'Asha Rani', 'Dinesh Kumar', 'Suguna Devi', 'Ramakrishna', 'Vasundara Devi',
    'Naresh Gupta', 'Hema Latha', 'Srinivasa Rao', 'Kalpana Devi', 'Aditya Sharma',
    'Bhanu Priya', 'Chandra Mohan', 'Durga Rani', 'Eswar Rao', 'Farida Begum',
    'Gopal Reddy', 'Hemalata', 'Indira Devi', 'Jagadish Rao', 'Kamala Devi',
    'Lalitha Kumari', 'Manohar Rao', 'Naga Lakshmi', 'Om Prakash', 'Pushpa Devi',
    'Raghu Nandan', 'Sarala Devi', 'Tirumala Rao', 'Usha Rani', 'Venu Gopal',
    'Waheeda Begum', 'Xavier Raj', 'Yamini Devi', 'Zareena Begum', 'Balakrishna',
    'Chandrika Devi', 'Damodar Rao', 'Eswari Devi', 'Firoz Khan', 'Gowri Shankar',
    'Hymavathi Devi', 'Ibrahim Khan', 'Janaki Devi', 'Kalyani Rao', 'Lakshmana Rao',
    'Madhuri Devi', 'Nagaraju', 'Obulamma', 'Parvathi Devi', 'Qureshi Khan',
    'Ramamurthy', 'Sarojini Devi', 'Thulasi Devi', 'Ushasri', 'Vanaja Devi',
    'Warangal Rao', 'Yadagiri', 'Ammaji Devi', 'Bhimsen Rao', 'Champak Rao',
    'Damayanthi', 'Eranna', 'Fatima Begum', 'Govindu', 'Hanumanthu',
    'Indiramma', 'Jayaram', 'Kousalya Devi', 'Lingamaiah', 'Mallamma',
    'Narasimha', 'Obalesh', 'Pentamma', 'Rajamouli', 'Saraswathi',
  ];

  const residentIds: string[] = [];
  const residentCount = Math.min(120, sarovarUnitIds.length);
  for (let i = 0; i < residentCount; i++) {
    const resident = await prisma.resident.create({
      data: {
        name: residentNames[i % residentNames.length],
        email: `${residentNames[i % residentNames.length].toLowerCase().replace(/\s/g, '.')}@gmail.com`,
        phone: `+91980040${String(i + 1).padStart(4, '0')}`,
        unitId: sarovarUnitIds[i],
        projectId: sarovar.id,
        type: i % 8 === 0 ? 'TENANT' : 'OWNER',
        moveInDate: new Date(2024, 3 + Math.floor(i / 20), 1 + (i % 28)),
        isActive: true,
        emergencyName: `Emergency Contact ${i + 1}`,
        emergencyPhone: `+91990040${String(i + 1).padStart(4, '0')}`,
      },
    });
    residentIds.push(resident.id);
  }
  console.log(`Created ${residentCount} residents for Sita Sarovar`);

  // Helpdesk Tickets (30) — mixed statuses for Sita Sarovar
  const ticketSubjects = [
    'Water leakage in bathroom ceiling', 'AC not cooling properly',
    'Lift stuck on 4th floor', 'Power fluctuation in corridor',
    'Drainage blockage in kitchen', 'Main door lock jammed',
    'Intercom not working', 'Parking barrier malfunction',
    'Window glass cracked', 'Street light not working',
    'Water pressure too low', 'Sewage smell from drain',
    'Wall crack near window', 'Gym treadmill broken',
    'Swimming pool water dirty', 'Fire alarm false trigger',
    'CCTV camera offline', 'Garden sprinkler leaking',
    'Common toilet flush broken', 'Terrace waterproofing needed',
    'Elevator noise complaint', 'Children park swing broken',
    'Underground tank cleaning', 'Corridor tiles loose',
    'Generator auto-start failed', 'Club house AC not working',
    'Basement flooding during rain', 'Painting peeling in staircase',
    'Security gate access card issue', 'Borewell motor tripped',
  ];
  const ticketCats = [
    'PLUMBING', 'AC_HVAC', 'ELEVATOR', 'ELECTRICAL', 'PLUMBING', 'CARPENTRY',
    'INTERCOM', 'PARKING', 'CIVIL', 'ELECTRICAL', 'PLUMBING', 'PLUMBING',
    'CIVIL', 'OTHER', 'OTHER', 'SECURITY', 'SECURITY', 'LANDSCAPING',
    'PLUMBING', 'WATERPROOFING', 'ELEVATOR', 'CIVIL', 'PLUMBING', 'CIVIL',
    'ELECTRICAL', 'AC_HVAC', 'PLUMBING', 'PAINTING', 'SECURITY', 'ELECTRICAL',
  ] as const;
  const ticketStatusDist = [
    'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED',
    'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CLOSED',
    'OPEN', 'ASSIGNED', 'RESOLVED', 'CLOSED', 'CLOSED',
    'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CLOSED', 'CLOSED',
    'OPEN', 'OPEN', 'ASSIGNED', 'RESOLVED', 'CLOSED',
    'IN_PROGRESS', 'CLOSED', 'CLOSED', 'RESOLVED', 'OPEN',
  ] as const;
  const priorities = ['LOW', 'MEDIUM', 'MEDIUM', 'HIGH', 'URGENT'] as const;
  for (let i = 0; i < 30; i++) {
    const daysAgo = Math.floor(Math.random() * 45) + 1;
    const createdAt = new Date(Date.now() - daysAgo * 86400000);
    const priority = priorities[i % priorities.length];
    const slaHours = priority === 'URGENT' ? 2 : priority === 'HIGH' ? 4 : priority === 'MEDIUM' ? 24 : 72;
    const slaDue = new Date(createdAt.getTime() + slaHours * 3600000);
    const status = ticketStatusDist[i];
    const isResolved = status === 'RESOLVED' || status === 'CLOSED';
    await prisma.helpdeskTicket.create({
      data: {
        ticketNumber: `HD-2026-${String(i + 1).padStart(4, '0')}`,
        projectId: sarovar.id,
        category: ticketCats[i],
        priority,
        subject: ticketSubjects[i],
        description: `${ticketSubjects[i]}. Reported by resident. Please attend urgently.`,
        status,
        createdById: users[`resident${(i % 5) + 1}@example.com`].id,
        residentId: residentIds.length > 0 ? residentIds[i % residentIds.length] : undefined,
        assignedToId: status !== 'OPEN' ? users['ganesh@sitashelters.com'].id : undefined,
        slaDueAt: slaDue,
        slaBreached: !isResolved && Date.now() > slaDue.getTime(),
        resolvedAt: isResolved ? new Date(createdAt.getTime() + Math.floor(Math.random() * 48 + 2) * 3600000) : undefined,
        resolvedById: isResolved ? users['ganesh@sitashelters.com'].id : undefined,
        resolutionNotes: isResolved ? 'Issue resolved after inspection and repair.' : undefined,
        location: `Tower A, Floor ${Math.floor(Math.random() * 12)}, Unit ${Math.floor(Math.random() * 10) + 1}`,
        createdAt,
      },
    });
  }
  console.log('Created 30 helpdesk tickets');

  // Maintenance Bills (3 months × 120 residents)
  const billMonths = [
    { month: 1, year: 2026 },
    { month: 2, year: 2026 },
    { month: 3, year: 2026 },
  ];
  let billCounter = 0;
  for (const bm of billMonths) {
    for (let r = 0; r < Math.min(residentIds.length, 120); r++) {
      const camCharge = BigInt(350000);
      const corpusFund = BigInt(50000);
      const sinkingFund = BigInt(30000);
      const waterCharge = BigInt(75000);
      const powerCharge = BigInt(120000);
      const parkingCharge = BigInt(100000);
      const subtotal = camCharge + corpusFund + sinkingFund + waterCharge + powerCharge + parkingCharge;
      const isPaid = bm.month <= 2 ? Math.random() > 0.1 : Math.random() > 0.6;
      const isPartial = !isPaid && Math.random() > 0.7;
      billCounter++;
      await prisma.maintenanceBill.create({
        data: {
          billNumber: `MB-${bm.year}-${String(bm.month).padStart(2, '0')}-${String(r + 1).padStart(4, '0')}`,
          residentId: residentIds[r],
          projectId: sarovar.id,
          month: bm.month,
          year: bm.year,
          camCharge, corpusFund, sinkingFund, waterCharge, powerCharge, parkingCharge,
          subtotal,
          totalAmount: subtotal,
          dueDate: new Date(bm.year, bm.month - 1, 10),
          status: isPaid ? 'PAID' : isPartial ? 'PARTIALLY_PAID' : (bm.month < 3 ? 'OVERDUE' : 'GENERATED'),
          paidAt: isPaid ? new Date(bm.year, bm.month - 1, 5 + Math.floor(Math.random() * 5)) : undefined,
        },
      });
    }
  }
  console.log(`Created ${billCounter} maintenance bills`);

  // Sample Notices
  await prisma.notice.create({
    data: {
      projectId: sarovar.id, title: 'Monthly Maintenance Due', body: 'Residents are reminded that maintenance charges for this month are due by the 10th.',
      type: 'FINANCIAL', priority: 'MEDIUM', createdById: users['padma@sitashelters.com'].id,
    },
  });
  await prisma.notice.create({
    data: {
      projectId: sarovar.id, title: 'Water Supply Interruption', body: 'Water supply will be interrupted on Sunday from 6 AM to 12 PM for tank cleaning.',
      type: 'MAINTENANCE', priority: 'HIGH', createdById: users['padma@sitashelters.com'].id, isPinned: true,
    },
  });
  console.log('Created notices');

  // ============================================================
  // PART 5: EXTENDED SEED DATA
  // ============================================================

  // Clean up extended seed data from prior runs
  await prisma.dGFuelLog.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.meterReading.deleteMany({});
  await prisma.utilityMeter.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.constructionPhoto.deleteMany({ where: { projectId: exotica.id } });
  await prisma.snag.deleteMany({ where: { projectId: exotica.id } });
  await prisma.rFQResponse.deleteMany({});
  await prisma.requestForQuote.deleteMany({ where: { projectId: exotica.id } });
  await prisma.rateContract.deleteMany({});
  await prisma.visitorEntry.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.classified.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.discussionReply.deleteMany({});
  await prisma.discussion.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.facilityBooking.deleteMany({});
  await prisma.amenity.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.dailyHelpAttendance.deleteMany({});
  await prisma.dailyHelp.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.patrolCheckpoint.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.helpdeskTicket.deleteMany({ where: { ticketNumber: { startsWith: 'HD-2026-09' } } });
  console.log('Cleaned up prior extended seed data');

  // Patrol Checkpoints with QR codes
  const checkpointLocations = [
    'Main Gate', 'Tower Celosia Lobby', 'Tower Astrantia Lobby', 'Tower Dahlia Lobby',
    'Swimming Pool', 'Gym Area', 'Children\'s Park', 'Parking Basement B1',
    'Parking Basement B2', 'Terrace Tower Celosia',
  ];
  for (let i = 0; i < checkpointLocations.length; i++) {
    await prisma.patrolCheckpoint.create({
      data: {
        projectId: sarovar.id,
        name: checkpointLocations[i],
        location: checkpointLocations[i],
        qrCode: `QR-CP-${String(i + 1).padStart(3, '0')}`,
        sortOrder: i + 1,
      },
    });
  }
  console.log('Created 10 patrol checkpoints');

  // Daily Help Staff (20) with 30 days attendance
  const staffRoles = ['Maid', 'Cook', 'Driver', 'Gardener', 'Plumber'];
  for (let i = 0; i < 20; i++) {
    const staff = await prisma.dailyHelp.create({
      data: {
        projectId: sarovar.id,
        name: `Helper ${i + 1}`,
        phone: `+91970020${String(i + 1).padStart(4, '0')}`,
        type: staffRoles[i % staffRoles.length],
        isActive: true,
      },
    });
    for (let d = 0; d < 30; d++) {
      const attendDate = new Date();
      attendDate.setDate(attendDate.getDate() - d);
      const present = Math.random() > 0.15;
      await prisma.dailyHelpAttendance.create({
        data: {
          dailyHelpId: staff.id,
          date: attendDate,
          checkIn: present ? new Date(attendDate.getFullYear(), attendDate.getMonth(), attendDate.getDate(), 7) : null,
          checkOut: present ? new Date(attendDate.getFullYear(), attendDate.getMonth(), attendDate.getDate(), 17) : null,
          isOnLeave: !present,
        },
      });
    }
  }
  console.log('Created 20 daily help staff with attendance');

  // Amenities (15) with bookings (50)
  const amenityDefs = [
    'Swimming Pool', 'Gym', 'Clubhouse', 'Tennis Court', 'Badminton Court',
    'Table Tennis Room', 'Party Hall', 'Mini Theater', 'Yoga Room', 'Library',
    'Jogging Track', 'Indoor Games', 'Squash Court', 'Basketball Court', 'Co-working Space',
  ];
  const amenitiesArr: Array<{ id: string }> = [];
  for (const amenityName of amenityDefs) {
    const a = await prisma.amenity.create({
      data: {
        projectId: sarovar.id, name: amenityName, description: `${amenityName} facility`,
        isBookable: true, maxCapacity: Math.floor(Math.random() * 20) + 5,
        opensAt: '06:00', closesAt: '22:00', isActive: true,
      },
    });
    amenitiesArr.push(a);
  }
  for (let i = 0; i < 50; i++) {
    const bookingDate = new Date();
    bookingDate.setDate(bookingDate.getDate() + Math.floor(Math.random() * 30) - 15);
    const hour = 6 + (i % 16);
    const startTime = `${String(hour).padStart(2, '0')}:00`;
    const endTime = `${String(hour + 1).padStart(2, '0')}:00`;
    await prisma.facilityBooking.create({
      data: {
        amenityId: amenitiesArr[i % amenitiesArr.length].id,
        residentId: users[`resident${(i % 5) + 1}@example.com`].id,
        bookingDate,
        startTime,
        endTime,
        status: i < 40 ? 'CONFIRMED' : 'CANCELLED',
      },
    });
  }
  console.log('Created 15 amenities with 50 bookings');

  // Discussions (5) with replies (20)
  const discussionTopics = [
    { title: 'Power backup schedule', category: 'GENERAL' as const, body: 'Can the management share the DG schedule for this month?' },
    { title: 'Lost car keys near Tower B', category: 'LOST_AND_FOUND' as const, body: 'Found a set of Toyota car keys near Tower B parking. Contact security.' },
    { title: 'Noise from construction', category: 'COMPLAINT' as const, body: 'The construction noise after 8 PM is disturbing residents. Please enforce timings.' },
    { title: 'Suggest better gym equipment', category: 'SUGGESTION' as const, body: 'The current treadmills are outdated. Can we upgrade to newer models?' },
    { title: 'Community Diwali celebration', category: 'EVENT' as const, body: 'Let\'s organize a community Diwali celebration on the terrace this year!' },
  ];
  for (const d of discussionTopics) {
    const disc = await prisma.discussion.create({
      data: { ...d, authorId: users[`resident${Math.floor(Math.random() * 5) + 1}@example.com`].id, projectId: sarovar.id },
    });
    const replyCount = Math.floor(Math.random() * 5) + 2;
    for (let r = 0; r < replyCount; r++) {
      await prisma.discussionReply.create({
        data: {
          discussionId: disc.id,
          body: `Reply ${r + 1} to "${d.title}". This is a thoughtful response from a resident.`,
          authorId: users[`resident${(r % 5) + 1}@example.com`].id,
          upvotes: Math.floor(Math.random() * 10),
        },
      });
    }
  }
  console.log('Created 5 discussions with replies');

  // Classifieds (10)
  const classifiedDefs = [
    { title: 'L-shaped sofa set', category: 'FURNITURE' as const, price: BigInt(2500000) },
    { title: 'Study table with chair', category: 'FURNITURE' as const, price: BigInt(800000) },
    { title: 'Samsung 55" Smart TV', category: 'ELECTRONICS' as const, price: BigInt(3500000) },
    { title: 'iPhone 14 Pro Max', category: 'ELECTRONICS' as const, price: BigInt(6500000) },
    { title: 'Hero Activa 6G', category: 'VEHICLE' as const, price: BigInt(5500000) },
    { title: 'Engineering textbooks set', category: 'BOOKS' as const, price: BigInt(150000) },
    { title: 'Kids winter clothes', category: 'CLOTHING' as const, price: BigInt(200000) },
    { title: 'Plumbing services', category: 'SERVICES' as const, price: BigInt(50000) },
    { title: '2BHK for rent (same complex)', category: 'RENTAL' as const, price: BigInt(2500000) },
    { title: 'Dining table 6 seater', category: 'FURNITURE' as const, price: BigInt(1800000) },
  ];
  for (const c of classifiedDefs) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    await prisma.classified.create({
      data: {
        ...c, description: `${c.title} in good condition. Contact for details.`,
        sellerId: users[`resident${Math.floor(Math.random() * 5) + 1}@example.com`].id,
        projectId: sarovar.id, expiresAt,
      },
    });
  }
  console.log('Created 10 classifieds');

  // Visitor entries with delivery provider tags (30)
  const visitorPurposes = ['GUEST', 'DELIVERY', 'CAB', 'SERVICE', 'DELIVERY', 'GUEST', 'DELIVERY', 'CAB', 'SERVICE', 'DELIVERY'] as const;
  const deliveryProviders = ['AMAZON', 'FLIPKART', 'SWIGGY', 'ZOMATO', 'DUNZO', 'BIGBASKET', 'BLINKIT', 'OTHER'];
  for (let i = 0; i < 30; i++) {
    const purpose = visitorPurposes[i % visitorPurposes.length];
    const visitorCheckIn = new Date();
    visitorCheckIn.setDate(visitorCheckIn.getDate() - Math.floor(Math.random() * 30));
    const checkedOut = Math.random() > 0.3;
    await prisma.visitorEntry.create({
      data: {
        projectId: sarovar.id,
        visitorName: `Visitor ${i + 1}`,
        visitorPhone: `+91970030${String(i + 1).padStart(4, '0')}`,
        purpose,
        remarks: `Visiting unit A-${Math.floor(Math.random() * 11)}${String(Math.floor(Math.random() * 10) + 1).padStart(2, '0')}`,
        checkIn: visitorCheckIn,
        checkOut: checkedOut ? new Date(visitorCheckIn.getTime() + 3600000) : null,
        status: checkedOut ? 'CHECKED_OUT' : 'CHECKED_IN',
        deliveryProvider: purpose === 'DELIVERY' ? deliveryProviders[Math.floor(Math.random() * deliveryProviders.length)] : null,
        vehicleNumber: purpose === 'CAB' ? `TS09${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}` : null,
      },
    });
  }
  console.log('Created 30 visitor entries');

  // Rate Contracts (5)
  const fetchedVendors = await prisma.vendor.findMany({ where: { orgId: org.id }, take: 5 });
  const rcMaterials = ['OPC 53 Grade Cement', 'TMT Fe 500D 12mm', 'River Sand', 'Blue Metal 20mm', 'Vitrified Tiles'];
  for (let i = 0; i < 5 && i < fetchedVendors.length; i++) {
    await prisma.rateContract.create({
      data: {
        vendorId: fetchedVendors[i].id,
        materialName: rcMaterials[i],
        agreedRate: BigInt([42000, 5850000, 180000, 120000, 8500].map(v => v)[i]),
        validFrom: new Date('2026-01-01'),
        validTo: new Date('2026-12-31'),
        terms: '30 days credit, delivery within 48 hours',
        status: 'ACTIVE',
      },
    });
  }
  console.log('Created 5 rate contracts');

  // RFQs (3) with vendor responses
  for (let i = 0; i < 3; i++) {
    const rfq = await prisma.requestForQuote.create({
      data: {
        projectId: exotica.id,
        materialName: rcMaterials[i],
        quantity: [500, 10, 200][i],
        unit: ['bags', 'tonnes', 'cu.m'][i],
        status: 'RESPONSES_RECEIVED',
        dueDate: new Date('2026-05-01'),
      },
    });
    for (let v = 0; v < Math.min(3, fetchedVendors.length); v++) {
      await prisma.rFQResponse.create({
        data: {
          rfqId: rfq.id,
          vendorId: fetchedVendors[v].id,
          quotedRate: BigInt(Math.floor(Math.random() * 10000 + 30000)),
          deliveryDays: Math.floor(Math.random() * 7) + 1,
          remarks: `Best quality ${rcMaterials[i]}`,
        },
      });
    }
  }
  console.log('Created 3 RFQs with vendor responses');

  // Snags for 10 units
  const snagStatuses = ['IDENTIFIED', 'ASSIGNED', 'RECTIFIED', 'VERIFIED', 'CLOSED'] as const;
  const snagCategories = ['Plumbing', 'Electrical', 'Civil', 'Painting', 'Carpentry', 'Waterproofing'];
  for (let i = 0; i < 10; i++) {
    await prisma.snag.create({
      data: {
        projectId: exotica.id,
        towerName: towers[i % 3].name,
        floor: Math.floor(Math.random() * 11),
        location: `Unit ${i + 1} - ${['Bathroom', 'Kitchen', 'Bedroom', 'Living Room', 'Balcony'][i % 5]}`,
        category: snagCategories[i % snagCategories.length],
        description: `${snagCategories[i % snagCategories.length]} issue found during inspection`,
        status: snagStatuses[i % snagStatuses.length],
        assignedTo: i % 2 === 0 ? 'Ganesh' : 'Sunil',
        identifiedDate: new Date(Date.now() - (30 - i) * 86400000),
        rectifiedDate: i >= 2 ? new Date(Date.now() - (20 - i) * 86400000) : null,
        verifiedDate: i >= 3 ? new Date(Date.now() - (10 - i) * 86400000) : null,
      },
    });
  }
  console.log('Created 10 snags');

  // Construction Photos (20)
  const directions = ['N', 'S', 'E', 'W'];
  for (let i = 0; i < 20; i++) {
    const takenAt = new Date('2026-01-01');
    takenAt.setMonth(takenAt.getMonth() + Math.floor(i / 5));
    await prisma.constructionPhoto.create({
      data: {
        projectId: exotica.id,
        towerName: towers[i % 3].name,
        floor: Math.floor(i / 4) + 1,
        direction: directions[i % 4],
        photoUrl: `/photos/construction/tower-${(i % 3) + 1}-month-${Math.floor(i / 5) + 1}-${directions[i % 4]}.jpg`,
        description: `${towers[i % 3].name} - Floor ${Math.floor(i / 4) + 1} - ${directions[i % 4]} view`,
        takenAt,
      },
    });
  }
  console.log('Created 20 construction photos');

  // Escalated Helpdesk Tickets (3 SLA-breached)
  const ticketCategories = ['ELEVATOR', 'PLUMBING', 'ELECTRICAL'] as const;
  for (let i = 0; i < 3; i++) {
    const ticketCreated = new Date(Date.now() - 72 * 3600000);
    const slaDue = new Date(ticketCreated.getTime() + [2, 4, 24][i] * 3600000);
    await prisma.helpdeskTicket.create({
      data: {
        ticketNumber: `HD-2026-${String(900 + i + 1).padStart(4, '0')}`,
        projectId: sarovar.id,
        category: ticketCategories[i],
        subject: `Urgent: ${ticketCategories[i].toLowerCase()} not working`,
        description: `Multiple residents reporting ${ticketCategories[i].toLowerCase()} issues in Tower A`,
        priority: (['URGENT', 'HIGH', 'MEDIUM'] as const)[i],
        status: 'OPEN',
        createdById: users['resident1@example.com'].id,
        assignedToId: users['ganesh@sitashelters.com'].id,
        slaDueAt: slaDue,
        slaBreached: true,
      },
    });
  }
  console.log('Created 3 SLA-breached helpdesk tickets');

  // Utility Meter Readings (6 months)
  const meter = await prisma.utilityMeter.create({
    data: {
      projectId: sarovar.id, meterType: 'ELECTRICITY', meterNumber: 'EM-001',
      location: 'Main Transformer Room',
    },
  });
  for (let m = 0; m < 6; m++) {
    const readingDate = new Date('2026-01-01');
    readingDate.setMonth(readingDate.getMonth() + m);
    const prevReading = 1000 + m * 850;
    const consumption = 800 + Math.floor(Math.random() * 100);
    await prisma.meterReading.create({
      data: {
        meterId: meter.id,
        readingDate,
        previousReading: prevReading,
        currentReading: prevReading + consumption,
        consumption,
        unit: 'kWh',
      },
    });
  }
  console.log('Created meter readings for 6 months');

  // DG Fuel Logs (5)
  for (let i = 0; i < 5; i++) {
    const fuelDate = new Date();
    fuelDate.setDate(fuelDate.getDate() - (i * 7));
    const litres = Math.floor(Math.random() * 100) + 50;
    await prisma.dGFuelLog.create({
      data: {
        projectId: sarovar.id,
        fillDate: fuelDate,
        litres,
        runningHours: Math.floor(Math.random() * 5) + 2,
        costPerLitre: BigInt(9500),
        totalCost: BigInt(litres * 9500),
      },
    });
  }
  console.log('Created 5 DG fuel logs');

  // Employees (10)
  await prisma.leaveRequest.deleteMany({});
  await prisma.employeeAttendance.deleteMany({});
  await prisma.payrollRecord.deleteMany({});
  await prisma.employee.deleteMany({ where: { projectId: exotica.id } });
  const empDefs = [
    { name: 'Raju Kumar', designation: 'Site Supervisor', department: 'Construction', salary: BigInt(3500000), employeeType: 'PERMANENT' },
    { name: 'Mohan Das', designation: 'Mason Foreman', department: 'Construction', salary: BigInt(2800000), employeeType: 'CONTRACT' },
    { name: 'Sanjay Patel', designation: 'Electrician Head', department: 'Electrical', salary: BigInt(3000000), employeeType: 'PERMANENT' },
    { name: 'Venu Gopal', designation: 'Plumber Head', department: 'Plumbing', salary: BigInt(2500000), employeeType: 'CONTRACT' },
    { name: 'Ramesh Yadav', designation: 'Safety Officer', department: 'Safety', salary: BigInt(3200000), employeeType: 'PERMANENT' },
    { name: 'Kiran Reddy', designation: 'Store Keeper', department: 'Store', salary: BigInt(2000000), employeeType: 'PERMANENT' },
    { name: 'Anil Verma', designation: 'Carpenter', department: 'Construction', salary: BigInt(1800000), employeeType: 'CONTRACT' },
    { name: 'Balu Naik', designation: 'Painter', department: 'Finishing', salary: BigInt(1600000), employeeType: 'CONTRACT' },
    { name: 'Chandraiah', designation: 'Helper', department: 'Construction', salary: BigInt(1200000), employeeType: 'CONTRACT' },
    { name: 'Devender', designation: 'Watchman', department: 'Security', salary: BigInt(1500000), employeeType: 'CONTRACT' },
  ];
  for (let i = 0; i < empDefs.length; i++) {
    await prisma.employee.create({
      data: {
        ...empDefs[i],
        phone: `+91970050${String(i + 1).padStart(4, '0')}`,
        projectId: exotica.id,
        joiningDate: new Date('2024-06-01'),
        isActive: true,
      },
    });
  }
  console.log('Created 10 employees');

  // Payroll Records (3 months)
  const employees = await prisma.employee.findMany({ where: { isActive: true }, take: 10 });
  const payrollMonths = [
    { month: 1, year: 2026 },
    { month: 2, year: 2026 },
    { month: 3, year: 2026 },
  ];
  for (const emp of employees) {
    for (const pm of payrollMonths) {
      const basicSalary = emp.salary ? Number(emp.salary) : 2500000;
      const da = Math.round(basicSalary * 0.10);
      const hra = Math.round(basicSalary * 0.40);
      const conveyance = 160000;
      const grossEarnings = basicSalary + da + hra + conveyance;
      const pfEmployee = basicSalary <= 1500000 ? Math.round(basicSalary * 0.12) : 0;
      const pfEmployer = pfEmployee;
      const esiEmployee = grossEarnings <= 2100000 ? Math.round(grossEarnings * 0.0075) : 0;
      const esiEmployer = grossEarnings <= 2100000 ? Math.round(grossEarnings * 0.0325) : 0;
      const professionalTax = 20000;
      const totalDeductions = pfEmployee + esiEmployee + professionalTax;
      const netPayable = grossEarnings - totalDeductions;
      await prisma.payrollRecord.create({
        data: {
          employeeId: emp.id,
          month: pm.month,
          year: pm.year,
          basicSalary: BigInt(basicSalary),
          da: BigInt(da),
          hra: BigInt(hra),
          conveyance: BigInt(conveyance),
          grossEarnings: BigInt(grossEarnings),
          pfEmployee: BigInt(pfEmployee),
          pfEmployer: BigInt(pfEmployer),
          esiEmployee: BigInt(esiEmployee),
          esiEmployer: BigInt(esiEmployer),
          professionalTax: BigInt(professionalTax),
          totalDeductions: BigInt(totalDeductions),
          netPayable: BigInt(netPayable),
          daysPresent: 22 + Math.floor(Math.random() * 4),
          daysAbsent: Math.floor(Math.random() * 3),
          daysLeave: Math.floor(Math.random() * 2),
          status: pm.month < 3 ? 'PAID' : 'APPROVED',
          paidAt: pm.month < 3 ? new Date(`2026-${String(pm.month + 1).padStart(2, '0')}-05`) : null,
        },
      });
    }
  }
  console.log(`Created payroll records for ${employees.length} employees x 3 months`);

  // Debit/Credit Notes (10)
  await prisma.debitCreditNote.deleteMany({});
  const dcnVendors = await prisma.vendor.findMany({ where: { orgId: org.id }, take: 5 });
  const dcnReasons = [
    { type: 'DEBIT', reason: 'Material rate difference' },
    { type: 'CREDIT', reason: 'Material returned - damaged' },
    { type: 'DEBIT', reason: 'Short delivery penalty' },
    { type: 'CREDIT', reason: 'Overpayment adjustment' },
    { type: 'DEBIT', reason: 'Quality rejection' },
    { type: 'CREDIT', reason: 'Duplicate invoice correction' },
    { type: 'DEBIT', reason: 'Late delivery charges' },
    { type: 'CREDIT', reason: 'Excess material returned' },
    { type: 'DEBIT', reason: 'Rate difference on cement' },
    { type: 'CREDIT', reason: 'GST input credit adjustment' },
  ];
  for (let i = 0; i < 10; i++) {
    const amount = BigInt(Math.floor(Math.random() * 500000 + 50000));
    const gstAmount = BigInt(Math.round(Number(amount) * 0.18));
    await prisma.debitCreditNote.create({
      data: {
        noteNumber: `${dcnReasons[i].type === 'DEBIT' ? 'DN' : 'CN'}-2026-${String(i + 1).padStart(3, '0')}`,
        type: dcnReasons[i].type,
        vendorId: dcnVendors[i % dcnVendors.length].id,
        projectId: exotica.id,
        reason: dcnReasons[i].reason,
        amount,
        gstAmount,
        totalAmount: amount + gstAmount,
        status: i < 7 ? 'APPROVED' : 'DRAFT',
        createdById: users['lakshmi@sitashelters.com'].id,
        approvedById: i < 7 ? users['priya@sitashelters.com'].id : null,
      },
    });
  }
  console.log('Created 10 debit/credit notes');

  // Cash-in-Hand: Access Grants (2)
  await prisma.cashAuditLog.deleteMany({});
  await prisma.cashAccessGrant.deleteMany({});
  await prisma.pettyCashExpense.deleteMany({});
  await prisma.pettyCashImprest.deleteMany({});
  await prisma.cashLedger.deleteMany({});
  const cashPinHash = await bcrypt.hash('123456', 12);
  await prisma.cashAccessGrant.create({
    data: {
      orgId: org.id,
      userId: users['rajesh@sitashelters.com'].id,
      grantedById: users['rajesh@sitashelters.com'].id,
      permission: 'FULL_ACCESS',
      pinHash: cashPinHash,
    },
  });
  await prisma.cashAccessGrant.create({
    data: {
      orgId: org.id,
      userId: users['priya@sitashelters.com'].id,
      grantedById: users['rajesh@sitashelters.com'].id,
      permission: 'VIEW_ONLY',
      pinHash: cashPinHash,
    },
  });
  console.log('Created 2 cash access grants (PIN: 123456)');

  // Cash Ledger Entries (20)
  const cashCategories = [
    'CONTRACTOR_ADVANCE', 'CONTRACTOR_PAYMENT', 'SITE_PETTY_CASH', 'CUSTOMER_TOKEN',
    'CUSTOMER_BOOKING', 'LAND_PAYMENT', 'LAND_BROKERAGE', 'MATERIAL_PURCHASE',
    'LABOUR_PAYMENT', 'GOVERNMENT_FEES', 'OFFICE_EXPENSE', 'BANK_DEPOSIT',
    'BANK_WITHDRAWAL', 'OTHER', 'CONTRACTOR_ADVANCE', 'CUSTOMER_TOKEN',
    'LABOUR_PAYMENT', 'MATERIAL_PURCHASE', 'SITE_PETTY_CASH', 'OFFICE_EXPENSE',
  ] as const;
  const cashParties = [
    'Raju (Mason)', 'Krishna Electricals', 'Site Office', 'Ramesh Kumar',
    'Suresh Reddy', 'Land Owner Rao', 'Broker Shankar', 'Hardware Store',
    'Labour Gang A', 'GHMC', 'Office Supplies', 'SBI Main Branch',
    'HDFC Bank', 'Transport', 'Mohan Contractor', 'Kavitha Reddy',
    'Labour Gang B', 'Cement Dealer', 'Auto fare', 'Stationery',
  ];
  let cashBalance = BigInt(0);
  for (let i = 0; i < 20; i++) {
    const isCashIn = i === 3 || i === 4 || i === 12 || i === 15;
    const amount = BigInt([
      5000000, 1200000, 2500000, 20000000, 13100000,
      50000000, 500000, 350000, 180000, 75000,
      25000, 30000000, 10000000, 15000, 800000,
      10000000, 95000, 420000, 5000, 12000,
    ][i]);
    if (isCashIn) {
      cashBalance = cashBalance + amount;
    } else {
      cashBalance = cashBalance - amount;
    }
    const txDate = new Date('2026-03-01');
    txDate.setDate(txDate.getDate() + i);
    await prisma.cashLedger.create({
      data: {
        orgId: org.id,
        transactionDate: txDate,
        type: isCashIn ? 'CASH_IN' : 'CASH_OUT',
        category: cashCategories[i],
        partyName: cashParties[i],
        partyPhone: `+91980090${String(i + 1).padStart(4, '0')}`,
        projectId: i < 14 ? exotica.id : null,
        cashIn: isCashIn ? amount : BigInt(0),
        cashOut: isCashIn ? BigInt(0) : amount,
        runningBalance: cashBalance,
        description: `${isCashIn ? 'Received from' : 'Paid to'} ${cashParties[i]} — ${cashCategories[i].replace(/_/g, ' ').toLowerCase()}`,
        reference: i % 3 === 0 ? 'As per MD instruction' : null,
        witnessName: i % 4 === 0 ? 'Venkat Rao' : null,
        createdById: users['rajesh@sitashelters.com'].id,
        isApproved: Number(amount) <= 10000000 || i < 15,
        approvedById: Number(amount) > 10000000 ? users['rajesh@sitashelters.com'].id : null,
        isFormalised: i < 5,
        formalizedAt: i < 5 ? new Date() : null,
        formalEntryRef: i < 5 ? `TV-2026-${String(i + 1).padStart(3, '0')}` : null,
      },
    });
  }
  console.log('Created 20 cash ledger entries');

  // Petty Cash Imprest for Sita Exotica
  const imprest = await prisma.pettyCashImprest.create({
    data: {
      orgId: org.id,
      projectId: exotica.id,
      heldById: users['naresh@sitashelters.com'].id,
      imprestAmount: BigInt(2500000),
      currentBalance: BigInt(845000),
      lastReplenishedAt: new Date('2026-03-01'),
      status: 'ACTIVE',
    },
  });
  const pettyCashCategories = ['TRANSPORT', 'FOOD', 'STATIONERY', 'MISC', 'LABOUR'];
  const pettyCashDescs = ['Auto fare to GHMC office', 'Tea for workers', 'Printouts and photocopies', 'Miscellaneous site expense', 'Daily wage helper'];
  for (let i = 0; i < 8; i++) {
    await prisma.pettyCashExpense.create({
      data: {
        imprestId: imprest.id,
        date: new Date(`2026-03-${String(5 + i * 3).padStart(2, '0')}`),
        description: pettyCashDescs[i % pettyCashDescs.length],
        amount: BigInt([15000, 8000, 5000, 12000, 25000, 10000, 7500, 20000][i]),
        category: pettyCashCategories[i % pettyCashCategories.length],
        isApproved: i < 6,
        approvedById: i < 6 ? users['venkat@sitashelters.com'].id : null,
      },
    });
  }
  console.log('Created petty cash imprest with 8 expenses');

  // Cash Audit Log entries
  const auditActions = [
    'MODULE_OPENED', 'ENTRY_CREATED', 'ENTRY_CREATED', 'ENTRY_APPROVED',
    'EXPORT_DOWNLOADED', 'PIN_FAILED', 'MODULE_CLOSED',
  ];
  for (let i = 0; i < auditActions.length; i++) {
    await prisma.cashAuditLog.create({
      data: {
        orgId: org.id,
        userId: users[i === 5 ? 'priya@sitashelters.com' : 'rajesh@sitashelters.com'].id,
        action: auditActions[i],
        details: `${auditActions[i].replace(/_/g, ' ').toLowerCase()} — seed data`,
      },
    });
  }
  console.log('Created cash audit log entries');

  // Subscription Invoices
  await prisma.subscriptionInvoice.deleteMany({});
  for (let i = 0; i < 6; i++) {
    const invoiceDate = new Date('2025-10-15');
    invoiceDate.setMonth(invoiceDate.getMonth() + i);
    const dueDate = new Date(invoiceDate);
    dueDate.setDate(dueDate.getDate() + 7);
    const unitCount = 310 + i * 4;
    const ratePerUnit = BigInt(3500);
    const subtotal = BigInt(unitCount) * ratePerUnit;
    const gstAmount = subtotal * BigInt(18) / BigInt(100);
    const totalAmount = subtotal + gstAmount;
    await prisma.subscriptionInvoice.create({
      data: {
        orgId: org.id,
        invoiceNumber: `SI-2026-${String(i + 1).padStart(4, '0')}`,
        plan: 'PROFESSIONAL',
        billingCycle: 'MONTHLY',
        unitCount,
        ratePerUnit,
        months: 1,
        subtotal,
        gstAmount,
        totalAmount,
        dueDate,
        status: i < 5 ? 'PAID' : 'PENDING',
        paidAt: i < 5 ? new Date(invoiceDate.getTime() + 2 * 86400000) : null,
        paymentMethod: i < 5 ? 'RAZORPAY' : null,
        paymentRef: i < 5 ? `pay_${Math.random().toString(36).slice(2, 14)}` : null,
      },
    });
  }
  console.log('Created 6 subscription invoices');

  // License Key
  await prisma.licenseKey.deleteMany({});
  await prisma.licenseKey.create({
    data: {
      orgId: org.id,
      key: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      plan: 'PROFESSIONAL',
      expiresAt: new Date('2027-03-31'),
      isActive: true,
      activatedAt: new Date('2026-01-01'),
    },
  });
  console.log('Created license key');

  // Feature Usage
  await prisma.featureUsage.deleteMany({});
  const usageFeatures = [
    { feature: 'sms_sent', count: 142, limit: 500 },
    { feature: 'whatsapp_sent', count: 38, limit: 200 },
    { feature: 'pdf_generated', count: 12, limit: 0 },
    { feature: 'excel_exported', count: 8, limit: 0 },
  ];
  const now = new Date();
  for (const uf of usageFeatures) {
    await prisma.featureUsage.create({
      data: {
        orgId: org.id,
        feature: uf.feature,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        count: uf.count,
        limit: uf.limit,
      },
    });
  }
  console.log('Created feature usage records');

  // ─── GAP CLOSURE SEED DATA ────────────────────────────────

  // Update cityOne totalLeasableArea
  await prisma.project.update({
    where: { id: cityOne.id },
    data: { totalLeasableArea: 45000 },
  });

  // CAM Components for Sita City One
  await prisma.cAMActual.deleteMany({});
  await prisma.cAMComponent.deleteMany({ where: { projectId: cityOne.id } });
  const camDefs = [
    { name: 'Security', monthlyCost: 2800000, allocationMethod: 'BY_SQFT' },
    { name: 'Housekeeping', monthlyCost: 2400000, allocationMethod: 'BY_SQFT' },
    { name: 'Elevator AMC', monthlyCost: 1200000, allocationMethod: 'BY_SQFT' },
    { name: 'Common Area Electricity', monthlyCost: 1800000, allocationMethod: 'BY_SQFT' },
    { name: 'Water Supply', monthlyCost: 800000, allocationMethod: 'BY_UNIT' },
    { name: 'STP Operation', monthlyCost: 500000, allocationMethod: 'BY_UNIT' },
    { name: 'Landscaping', monthlyCost: 600000, allocationMethod: 'BY_SQFT' },
    { name: 'Pest Control', monthlyCost: 300000, allocationMethod: 'BY_UNIT' },
    { name: 'Insurance Premium', monthlyCost: 400000, allocationMethod: 'BY_SQFT' },
    { name: 'Property Tax Share', monthlyCost: 800000, allocationMethod: 'BY_SQFT' },
  ];
  for (let i = 0; i < camDefs.length; i++) {
    const c = camDefs[i];
    const comp = await prisma.cAMComponent.create({
      data: {
        projectId: cityOne.id,
        name: c.name,
        monthlyCost: BigInt(c.monthlyCost),
        annualBudget: BigInt(c.monthlyCost * 12),
        allocationMethod: c.allocationMethod,
        sortOrder: i,
      },
    });
    // 3 months of actuals
    for (let m = 1; m <= 3; m++) {
      const variance = 1 + (Math.random() * 0.2 - 0.1);
      await prisma.cAMActual.create({
        data: {
          componentId: comp.id,
          month: m,
          year: 2026,
          actualAmount: BigInt(Math.round(c.monthlyCost * variance)),
        },
      });
    }
  }
  console.log('Created CAM components + actuals');

  // Housekeeping Tasks
  await prisma.housekeepingCompletion.deleteMany({});
  await prisma.housekeepingTask.deleteMany({ where: { projectId: sarovar.id } });
  const hkTasks = [
    { area: 'Lobby Floor G', taskName: 'Mopping', frequency: 'DAILY', shift: 'MORNING' },
    { area: 'Lobby Floor G', taskName: 'Dusting', frequency: 'DAILY', shift: 'MORNING' },
    { area: 'Lobby Floor G', taskName: 'Glass cleaning', frequency: 'WEEKLY' },
    { area: 'Toilet Floor 1', taskName: 'Toilet cleaning', frequency: 'TWICE_DAILY', shift: 'MORNING' },
    { area: 'Toilet Floor 1', taskName: 'Sanitizer refill', frequency: 'DAILY', shift: 'MORNING' },
    { area: 'Toilet Floor 2', taskName: 'Toilet cleaning', frequency: 'TWICE_DAILY', shift: 'MORNING' },
    { area: 'Toilet Floor 3', taskName: 'Toilet cleaning', frequency: 'TWICE_DAILY', shift: 'EVENING' },
    { area: 'Corridor Floor 1', taskName: 'Sweeping', frequency: 'DAILY', shift: 'MORNING' },
    { area: 'Corridor Floor 2', taskName: 'Sweeping', frequency: 'DAILY', shift: 'MORNING' },
    { area: 'Corridor Floor 3', taskName: 'Sweeping', frequency: 'DAILY', shift: 'MORNING' },
    { area: 'Corridor Floor 4', taskName: 'Sweeping', frequency: 'DAILY' },
    { area: 'Corridor Floor 5', taskName: 'Sweeping', frequency: 'DAILY' },
    { area: 'Parking B1', taskName: 'Sweeping', frequency: 'DAILY' },
    { area: 'Parking B1', taskName: 'Drain cleaning', frequency: 'WEEKLY' },
    { area: 'Parking B2', taskName: 'Sweeping', frequency: 'DAILY' },
    { area: 'Terrace', taskName: 'Cleaning', frequency: 'WEEKLY' },
    { area: 'Staircase', taskName: 'Mopping', frequency: 'DAILY' },
    { area: 'Staircase', taskName: 'Railing wipe', frequency: 'WEEKLY' },
    { area: 'Lift Area', taskName: 'Mirror cleaning', frequency: 'DAILY' },
    { area: 'Lift Area', taskName: 'Floor mopping', frequency: 'TWICE_DAILY' },
    { area: 'Clubhouse', taskName: 'Full cleaning', frequency: 'DAILY', shift: 'MORNING' },
    { area: 'Clubhouse', taskName: 'Equipment wipe', frequency: 'DAILY', shift: 'EVENING' },
    { area: 'Swimming Pool', taskName: 'Deck washing', frequency: 'DAILY' },
    { area: 'Swimming Pool', taskName: 'Chemical check', frequency: 'DAILY', shift: 'MORNING' },
    { area: 'Garden Area', taskName: 'Litter pickup', frequency: 'DAILY' },
  ];
  for (const t of hkTasks) {
    await prisma.housekeepingTask.create({
      data: { projectId: sarovar.id, ...t, assignedTo: 'Ramu' },
    });
  }
  console.log('Created 25 housekeeping tasks');

  // Gardening Tasks
  await prisma.gardeningTask.deleteMany({ where: { projectId: sarovar.id } });
  const gardenTasks = [
    { zone: 'Central Garden', activity: 'Watering', frequency: 'DAILY' },
    { zone: 'Central Garden', activity: 'Mowing', frequency: 'WEEKLY' },
    { zone: 'Central Garden', activity: 'Fertilizing', frequency: 'MONTHLY' },
    { zone: 'Tower A Entrance', activity: 'Pruning', frequency: 'MONTHLY' },
    { zone: 'Tower A Entrance', activity: 'Watering', frequency: 'DAILY' },
    { zone: 'Tower A Entrance', activity: 'Pest spray', frequency: 'MONTHLY' },
    { zone: 'Rooftop Garden', activity: 'Watering', frequency: 'DAILY' },
    { zone: 'Rooftop Garden', activity: 'Pruning', frequency: 'WEEKLY' },
  ];
  for (const g of gardenTasks) {
    await prisma.gardeningTask.create({
      data: { projectId: sarovar.id, ...g, assignedTo: 'Srinivas' },
    });
  }
  console.log('Created 8 gardening tasks');

  // Waste Logs (30 days)
  await prisma.wasteLog.deleteMany({ where: { projectId: sarovar.id } });
  for (let d = 1; d <= 30; d++) {
    const date = new Date(2026, 2, d); // March 2026
    await prisma.wasteLog.create({
      data: {
        projectId: sarovar.id,
        date,
        wasteType: 'DRY',
        quantity: 20 + Math.random() * 15,
        vendorName: 'Hyderabad Waste Solutions',
        cost: BigInt(Math.round((200 + Math.random() * 100) * 100)),
      },
    });
    await prisma.wasteLog.create({
      data: {
        projectId: sarovar.id,
        date,
        wasteType: 'WET',
        quantity: 30 + Math.random() * 20,
        vendorName: 'Green Composting Ltd',
        cost: BigInt(Math.round((150 + Math.random() * 80) * 100)),
      },
    });
  }
  console.log('Created 60 waste log entries');

  // Inspection Templates
  await prisma.inspectionTemplateItem.deleteMany({});
  await prisma.inspectionTemplate.deleteMany({});

  const elevatorItems = [
    { category: 'Safety', item: 'Emergency phone working' },
    { category: 'Safety', item: 'Door closing speed normal' },
    { category: 'Safety', item: 'Overload sensor functioning' },
    { category: 'Safety', item: 'Emergency lighting active' },
    { category: 'Safety', item: 'Fire recall operation tested' },
    { category: 'Mechanical', item: 'Leveling accuracy within spec' },
    { category: 'Mechanical', item: 'Door operation smooth' },
    { category: 'Mechanical', item: 'Cable condition satisfactory' },
    { category: 'Mechanical', item: 'Pit condition clean and dry' },
    { category: 'Mechanical', item: 'Guide rails lubricated' },
    { category: 'Mechanical', item: 'Sheave alignment correct' },
    { category: 'Mechanical', item: 'Buffer spring condition ok' },
    { category: 'Electrical', item: 'Car ventilation working' },
    { category: 'Electrical', item: 'Floor indicators functional' },
    { category: 'Electrical', item: 'Intercom operational' },
    { category: 'Electrical', item: 'Control panel no errors' },
    { category: 'Electrical', item: 'Power supply stable' },
    { category: 'Documentation', item: 'License validity current' },
    { category: 'Documentation', item: 'Inspection log updated' },
    { category: 'Documentation', item: 'AMC vendor visit recorded' },
  ];
  await prisma.inspectionTemplate.create({
    data: {
      name: 'Elevator Monthly Inspection',
      assetCategory: 'ELEVATOR',
      items: { create: elevatorItems.map((it, i) => ({ ...it, sortOrder: i })) },
    },
  });

  const dgItems = [
    { category: 'Mechanical', item: 'Oil level adequate' },
    { category: 'Mechanical', item: 'Coolant level adequate' },
    { category: 'Mechanical', item: 'Belt condition good' },
    { category: 'Mechanical', item: 'Exhaust system clear' },
    { category: 'Mechanical', item: 'Fuel filter clean' },
    { category: 'Mechanical', item: 'Air filter clean' },
    { category: 'Electrical', item: 'Battery voltage normal' },
    { category: 'Electrical', item: 'ATS changeover tested' },
    { category: 'Electrical', item: 'Earthing resistance ok' },
    { category: 'Electrical', item: 'Control panel no alarms' },
    { category: 'Testing', item: 'Start test passed' },
    { category: 'Testing', item: 'Load test completed' },
    { category: 'Testing', item: 'Auto shutdown test ok' },
    { category: 'Documentation', item: 'Running hours logged' },
    { category: 'Documentation', item: 'Fuel consumption recorded' },
  ];
  await prisma.inspectionTemplate.create({
    data: {
      name: 'DG Set Quarterly Check',
      assetCategory: 'DG_SET',
      items: { create: dgItems.map((it, i) => ({ ...it, sortOrder: i })) },
    },
  });

  const fireItems = [
    { category: 'Equipment', item: 'Hydrant pressure adequate' },
    { category: 'Equipment', item: 'Sprinkler heads unobstructed' },
    { category: 'Equipment', item: 'Fire extinguisher not expired' },
    { category: 'Equipment', item: 'Smoke detectors functional' },
    { category: 'Equipment', item: 'Alarm panel status normal' },
    { category: 'Equipment', item: 'Hose condition satisfactory' },
    { category: 'Testing', item: 'Fire pump start test' },
    { category: 'Testing', item: 'Alarm test conducted' },
    { category: 'Testing', item: 'Evacuation drill recorded' },
    { category: 'Documentation', item: 'Signage visible and correct' },
    { category: 'Documentation', item: 'NOC from fire department valid' },
    { category: 'Documentation', item: 'Inspection log updated' },
  ];
  await prisma.inspectionTemplate.create({
    data: {
      name: 'Fire System Quarterly Inspection',
      assetCategory: 'FIRE_SYSTEM',
      items: { create: fireItems.map((it, i) => ({ ...it, sortOrder: i })) },
    },
  });

  const pumpItems = [
    { category: 'Mechanical', item: 'Motor sound normal' },
    { category: 'Mechanical', item: 'Bearing temperature normal' },
    { category: 'Mechanical', item: 'Seal leakage none' },
    { category: 'Mechanical', item: 'Impeller condition good' },
    { category: 'Electrical', item: 'Pressure gauge reading normal' },
    { category: 'Electrical', item: 'Control panel no errors' },
    { category: 'Electrical', item: 'Auto/manual switch functional' },
    { category: 'Electrical', item: 'Float switch operational' },
    { category: 'Testing', item: 'Flow rate within spec' },
    { category: 'Documentation', item: 'Maintenance log updated' },
  ];
  await prisma.inspectionTemplate.create({
    data: {
      name: 'Pump Monthly Inspection',
      assetCategory: 'PUMP',
      items: { create: pumpItems.map((it, i) => ({ ...it, sortOrder: i })) },
    },
  });
  console.log('Created 4 inspection templates (elevator 20, DG 15, fire 12, pump 10)');

  // Statutory Remittances (3 months PF + ESI)
  await prisma.statutoryRemittance.deleteMany({});
  const statutoryTypes = ['PF', 'ESI'];
  for (const type of statutoryTypes) {
    for (let m = 1; m <= 3; m++) {
      const empContrib = type === 'PF' ? BigInt(3600000) : BigInt(225000);
      const emplerContrib = type === 'PF' ? BigInt(3600000) : BigInt(975000);
      await prisma.statutoryRemittance.create({
        data: {
          orgId: org.id,
          month: m,
          year: 2026,
          type,
          employeeContribution: empContrib,
          employerContribution: emplerContrib,
          totalAmount: empContrib + emplerContrib,
          challanNumber: m <= 2 ? `CH-2026-${String(m).padStart(2, '0')}-${type}` : undefined,
          depositDate: m <= 2 ? new Date(2026, m - 1, 14) : undefined,
          status: m <= 2 ? 'DEPOSITED' : 'PENDING',
        },
      });
    }
  }
  console.log('Created 6 statutory remittance records');

  // Event Registrations (update existing events if they exist)
  await prisma.eventRegistration.deleteMany({});
  const events = await prisma.event.findMany({ take: 2 });
  const residents = await prisma.resident.findMany({ take: 5 });
  if (events.length > 0 && residents.length > 0) {
    for (const event of events) {
      await prisma.event.update({
        where: { id: event.id },
        data: { fee: BigInt(50000), maxParticipants: 50 },
      });
      for (let r = 0; r < Math.min(5, residents.length); r++) {
        await prisma.eventRegistration.create({
          data: {
            eventId: event.id,
            residentId: residents[r].id,
            paymentStatus: Number(event.fee) > 0 ? 'PAID' : 'FREE',
          },
        });
      }
    }
    console.log('Created event registrations');
  }

  // ============================================================
  // FMS COMPREHENSIVE SEED DATA
  // ============================================================

  // Clean up FMS data from prior runs
  await prisma.assetMaintenanceLog.deleteMany({});
  await prisma.asset.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.ticketComment.deleteMany({});
  await prisma.patrolLog.deleteMany({});
  await prisma.guardIncident.deleteMany({});
  await prisma.vehicle.deleteMany({});
  await prisma.parkingSlot.deleteMany({ where: { projectId: sarovar.id } });
  await prisma.housekeepingCompletion.deleteMany({});
  await prisma.billLineItem.deleteMany({});
  console.log('Cleaned up prior FMS seed data');

  // ── ASSETS (25) with AMC details ──
  const assetDefs: Array<{
    name: string; category: string; location: string; make: string; model: string;
    serialNumber: string; status: string; purchaseCost: number; hasAMC: boolean;
    amcVendor?: string; amcCost?: number;
  }> = [
    { name: 'Elevator 1 - Tower A', category: 'ELEVATOR', location: 'Tower A Shaft 1', make: 'KONE', model: 'MonoSpace 500', serialNumber: 'KN-EL-001', status: 'OPERATIONAL', purchaseCost: 3500000000, hasAMC: true, amcVendor: 'KONE Elevators India', amcCost: 18000000 },
    { name: 'Elevator 2 - Tower A', category: 'ELEVATOR', location: 'Tower A Shaft 2', make: 'KONE', model: 'MonoSpace 500', serialNumber: 'KN-EL-002', status: 'OPERATIONAL', purchaseCost: 3500000000, hasAMC: true, amcVendor: 'KONE Elevators India', amcCost: 18000000 },
    { name: 'DG Set 500KVA', category: 'GENERATOR', location: 'Basement B1 DG Room', make: 'Cummins', model: 'C500D5', serialNumber: 'CM-DG-001', status: 'OPERATIONAL', purchaseCost: 2800000000, hasAMC: true, amcVendor: 'Cummins India Ltd', amcCost: 12000000 },
    { name: 'DG Set 250KVA (Standby)', category: 'GENERATOR', location: 'Basement B2 DG Room', make: 'Kirloskar', model: 'KG1-250WS', serialNumber: 'KR-DG-002', status: 'OPERATIONAL', purchaseCost: 1500000000, hasAMC: true, amcVendor: 'Kirloskar Green', amcCost: 8000000 },
    { name: 'STP 150 KLD', category: 'STP', location: 'STP Room Ground Floor', make: 'Ion Exchange', model: 'INDION MBR-150', serialNumber: 'IE-STP-001', status: 'OPERATIONAL', purchaseCost: 4500000000, hasAMC: true, amcVendor: 'Ion Exchange India', amcCost: 24000000 },
    { name: 'Water Treatment Plant', category: 'WTP', location: 'WTP Room', make: 'Aqua Designs', model: 'AD-WTP-50', serialNumber: 'AD-WTP-001', status: 'OPERATIONAL', purchaseCost: 800000000, hasAMC: false },
    { name: 'Transformer 1000KVA', category: 'TRANSFORMER', location: 'Transformer Yard', make: 'Crompton Greaves', model: 'CG-1000', serialNumber: 'CG-TX-001', status: 'OPERATIONAL', purchaseCost: 1200000000, hasAMC: true, amcVendor: 'CG Power Solutions', amcCost: 6000000 },
    { name: 'Fire Pump Main', category: 'PUMP', location: 'Fire Pump Room B1', make: 'Kirloskar', model: 'KDS-1050', serialNumber: 'KR-FP-001', status: 'OPERATIONAL', purchaseCost: 350000000, hasAMC: true, amcVendor: 'Kirloskar Brothers', amcCost: 3500000 },
    { name: 'Fire Pump Jockey', category: 'PUMP', location: 'Fire Pump Room B1', make: 'Kirloskar', model: 'KDS-314', serialNumber: 'KR-FP-002', status: 'OPERATIONAL', purchaseCost: 80000000, hasAMC: true, amcVendor: 'Kirloskar Brothers', amcCost: 1500000 },
    { name: 'Domestic Pump Set 1', category: 'PUMP', location: 'Pump Room B2', make: 'CRI', model: 'MH-4E', serialNumber: 'CR-DP-001', status: 'OPERATIONAL', purchaseCost: 45000000, hasAMC: false },
    { name: 'Domestic Pump Set 2', category: 'PUMP', location: 'Pump Room B2', make: 'CRI', model: 'MH-4E', serialNumber: 'CR-DP-002', status: 'UNDER_MAINTENANCE', purchaseCost: 45000000, hasAMC: false },
    { name: 'CCTV System (48 cameras)', category: 'CCTV', location: 'Security Control Room', make: 'Hikvision', model: 'DS-2CD2T47G2-L', serialNumber: 'HK-CC-001', status: 'OPERATIONAL', purchaseCost: 450000000, hasAMC: true, amcVendor: 'SecureTech Solutions', amcCost: 4500000 },
    { name: 'Fire Alarm Panel', category: 'FIRE_SYSTEM', location: 'Fire Control Room', make: 'Honeywell', model: 'XLS140-2', serialNumber: 'HW-FA-001', status: 'OPERATIONAL', purchaseCost: 280000000, hasAMC: true, amcVendor: 'Honeywell India', amcCost: 3000000 },
    { name: 'Gym Treadmill 1', category: 'GYM_EQUIPMENT', location: 'Clubhouse Gym', make: 'Life Fitness', model: 'T5 Go', serialNumber: 'LF-TM-001', status: 'OPERATIONAL', purchaseCost: 350000000, hasAMC: false },
    { name: 'Gym Treadmill 2', category: 'GYM_EQUIPMENT', location: 'Clubhouse Gym', make: 'Life Fitness', model: 'T5 Go', serialNumber: 'LF-TM-002', status: 'BREAKDOWN', purchaseCost: 350000000, hasAMC: false },
    { name: 'Swimming Pool Filtration', category: 'POOL_EQUIPMENT', location: 'Pool Plant Room', make: 'Pentair', model: 'TR-100', serialNumber: 'PT-PF-001', status: 'OPERATIONAL', purchaseCost: 200000000, hasAMC: true, amcVendor: 'Pentair Aquatics', amcCost: 2400000 },
    { name: 'Solar Panel Array (50KW)', category: 'SOLAR_PANEL', location: 'Terrace Tower A', make: 'Tata Power Solar', model: 'TP350', serialNumber: 'TP-SP-001', status: 'OPERATIONAL', purchaseCost: 2500000000, hasAMC: true, amcVendor: 'Tata Power Solar', amcCost: 5000000 },
    { name: 'Intercom System', category: 'INTERCOM', location: 'Central Exchange Room', make: 'Matrix', model: 'SPARSH VP510', serialNumber: 'MX-IC-001', status: 'OPERATIONAL', purchaseCost: 180000000, hasAMC: true, amcVendor: 'Matrix Comsec', amcCost: 2000000 },
    { name: 'Boom Barrier - Main Gate', category: 'BOOM_BARRIER', location: 'Main Gate', make: 'CAME', model: 'GARD8', serialNumber: 'CM-BB-001', status: 'OPERATIONAL', purchaseCost: 250000000, hasAMC: true, amcVendor: 'CAME India', amcCost: 1500000 },
    { name: 'Boom Barrier - Service Gate', category: 'BOOM_BARRIER', location: 'Service Gate', make: 'CAME', model: 'GARD4', serialNumber: 'CM-BB-002', status: 'OPERATIONAL', purchaseCost: 180000000, hasAMC: true, amcVendor: 'CAME India', amcCost: 1200000 },
    { name: 'Central AC Chiller', category: 'AC_SYSTEM', location: 'Chiller Plant Room', make: 'Daikin', model: 'EWAD-C', serialNumber: 'DK-AC-001', status: 'OPERATIONAL', purchaseCost: 4200000000, hasAMC: true, amcVendor: 'Daikin Airconditioning', amcCost: 20000000 },
    { name: 'UPS 60KVA', category: 'TRANSFORMER', location: 'UPS Room', make: 'APC', model: 'Galaxy VM', serialNumber: 'AP-UPS-001', status: 'OPERATIONAL', purchaseCost: 600000000, hasAMC: true, amcVendor: 'Schneider Electric', amcCost: 5000000 },
    { name: 'Access Control System', category: 'ACCESS_CONTROL', location: 'Main Gate + Lobbies', make: 'HID Global', model: 'iCLASS SE', serialNumber: 'HID-AC-001', status: 'OPERATIONAL', purchaseCost: 320000000, hasAMC: true, amcVendor: 'HID India', amcCost: 2500000 },
    { name: 'Landscape Mower', category: 'LANDSCAPE_EQUIPMENT', location: 'Garden Equipment Store', make: 'Honda', model: 'HRX217', serialNumber: 'HN-LM-001', status: 'OPERATIONAL', purchaseCost: 8000000, hasAMC: false },
    { name: 'Pressure Washer', category: 'LANDSCAPE_EQUIPMENT', location: 'Maintenance Store', make: 'Bosch', model: 'Aquatak 150', serialNumber: 'BS-PW-001', status: 'OPERATIONAL', purchaseCost: 2500000, hasAMC: false },
  ];

  const assetIds: string[] = [];
  for (let i = 0; i < assetDefs.length; i++) {
    const a = assetDefs[i];
    const asset = await prisma.asset.create({
      data: {
        name: a.name, assetCode: `AST-${String(i + 1).padStart(3, '0')}`,
        projectId: sarovar.id, category: a.category as any, location: a.location,
        make: a.make, model: a.model, serialNumber: a.serialNumber,
        status: a.status as any,
        purchaseDate: new Date('2023-06-15'), purchaseCost: BigInt(a.purchaseCost),
        warrantyExpiry: new Date('2028-06-15'),
        lastServiceDate: new Date(Date.now() - Math.floor(Math.random() * 90) * 86400000),
        nextServiceDate: new Date(Date.now() + Math.floor(Math.random() * 90 + 30) * 86400000),
        amcVendor: a.amcVendor || null,
        amcStartDate: a.hasAMC ? new Date('2026-01-01') : null,
        amcEndDate: a.hasAMC ? new Date('2026-12-31') : null,
        amcCost: a.amcCost ? BigInt(a.amcCost) : null,
        isActive: true,
      },
    });
    assetIds.push(asset.id);
  }
  console.log(`Created ${assetDefs.length} assets`);

  // Asset Maintenance Logs (60)
  const maintenanceTypes = ['PREVENTIVE', 'CORRECTIVE', 'AMC', 'BREAKDOWN'] as const;
  const maintenanceDescs = [
    'Quarterly preventive maintenance completed', 'Oil and filter change',
    'Belt tension adjustment and lubrication', 'AMC vendor annual inspection',
    'Emergency repair — motor bearing replaced', 'Electrical panel servicing',
    'Safety system test and calibration', 'Cleaning and chemical treatment',
    'Component replacement — faulty relay', 'Performance audit completed',
  ];
  for (let i = 0; i < 60; i++) {
    const daysAgo = Math.floor(Math.random() * 365) + 1;
    await prisma.assetMaintenanceLog.create({
      data: {
        assetId: assetIds[i % assetIds.length],
        type: maintenanceTypes[i % maintenanceTypes.length],
        description: maintenanceDescs[i % maintenanceDescs.length],
        cost: BigInt(Math.floor(Math.random() * 500000 + 50000)),
        performedBy: ['KONE Service', 'Cummins Tech', 'Kirloskar Team', 'In-house - Ganesh', 'SecureTech', 'Ion Exchange Team'][i % 6],
        performedDate: new Date(Date.now() - daysAgo * 86400000),
        nextDueDate: new Date(Date.now() + (90 - (daysAgo % 90)) * 86400000),
        remarks: i % 3 === 0 ? 'All parameters within normal range' : null,
      },
    });
  }
  console.log('Created 60 asset maintenance logs');

  // ── PARKING SLOTS (100) ──
  const slotTypes = ['TWO_WHEELER', 'FOUR_WHEELER', 'FOUR_WHEELER', 'FOUR_WHEELER', 'EV'];
  for (let i = 0; i < 100; i++) {
    const floor = i < 50 ? 'B1' : 'B2';
    const num = (i % 50) + 1;
    await prisma.parkingSlot.create({
      data: {
        projectId: sarovar.id,
        slotNumber: `${floor}-${String(num).padStart(3, '0')}`,
        type: slotTypes[i % slotTypes.length],
        isAllocated: i < 80,
        allocatedTo: i < 80 ? `Unit A-${Math.floor(i / 10)}${String((i % 10) + 1).padStart(2, '0')}` : null,
      },
    });
  }
  console.log('Created 100 parking slots');

  // ── VEHICLES (80) for residents ──
  const allResidents = await prisma.resident.findMany({ where: { projectId: sarovar.id }, take: 80 });
  const carMakes = ['Maruti Swift', 'Hyundai Creta', 'Tata Nexon', 'Honda City', 'Kia Seltos', 'MG Hector', 'Toyota Innova', 'Mahindra XUV700'];
  const bikeMakes = ['Honda Activa', 'TVS Jupiter', 'Royal Enfield Classic', 'Bajaj Pulsar', 'Yamaha FZ'];
  for (let i = 0; i < Math.min(80, allResidents.length); i++) {
    const isCar = i % 3 !== 2;
    await prisma.vehicle.create({
      data: {
        residentId: allResidents[i].id,
        type: isCar ? 'FOUR_WHEELER' : 'TWO_WHEELER',
        number: `TS${String(Math.floor(Math.random() * 15) + 1).padStart(2, '0')}${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(65 + ((i * 3) % 26))}${String(Math.floor(Math.random() * 9000) + 1000)}`,
        make: isCar ? carMakes[i % carMakes.length] : bikeMakes[i % bikeMakes.length],
        parkingSlot: `B${i < 40 ? '1' : '2'}-${String((i % 50) + 1).padStart(3, '0')}`,
        rfidTag: i < 60 ? `RFID-${String(i + 1).padStart(4, '0')}` : null,
      },
    });
  }
  console.log('Created vehicle registrations');

  // ── PATROL LOGS (300 — 30 days × ~10 scans/day) ──
  const patrolCheckpoints = await prisma.patrolCheckpoint.findMany({ where: { projectId: sarovar.id }, orderBy: { sortOrder: 'asc' } });
  const guardIds = [users['raju@sitashelters.com'].id, users['yellaiah@sitashelters.com'].id, users['mallesh@sitashelters.com'].id];
  if (patrolCheckpoints.length > 0) {
    for (let day = 0; day < 30; day++) {
      const baseDate = new Date(Date.now() - day * 86400000);
      const guardIdx = day % guardIds.length;
      for (let cp = 0; cp < patrolCheckpoints.length; cp++) {
        const scanHour = 20 + Math.floor(cp / 5) * 2 + (cp >= 5 ? 0 : 0);
        const scanTime = new Date(baseDate);
        scanTime.setHours(scanHour % 24, cp * 5 % 60, 0, 0);
        await prisma.patrolLog.create({
          data: {
            projectId: sarovar.id,
            guardId: guardIds[guardIdx],
            checkpointId: patrolCheckpoints[cp].id,
            scannedAt: scanTime,
            remarks: cp === 0 ? 'All clear at main gate' : null,
          },
        });
      }
    }
    console.log(`Created ${30 * patrolCheckpoints.length} patrol logs`);
  }

  // ── GUARD INCIDENTS (8) ──
  const incidentTypes = ['Unauthorized Entry Attempt', 'Suspicious Vehicle', 'Fire Alarm Triggered', 'Medical Emergency', 'Theft Report', 'Trespassing', 'Altercation', 'Power Outage'];
  const incidentDescs = [
    'Unknown person tried to enter through service gate without ID. Stopped and turned away.',
    'Unregistered vehicle parked in visitors lot for 3 consecutive days. Owner identified and warned.',
    'Fire alarm triggered in Tower A 5th floor. False alarm — cooking smoke. Alarm reset.',
    'Elderly resident Mr. Rao felt dizzy near swimming pool. First aid administered, ambulance called.',
    'Resident reported bicycle stolen from parking B2. CCTV footage reviewed, complaint filed.',
    'Two unidentified persons found near boundary wall at 2 AM. Escorted out, police informed.',
    'Argument between two residents over parking space. Security mediated, matter resolved.',
    'Main power outage at 11 PM. DG auto-start worked. TSSPDCL informed, restored at 3 AM.',
  ];
  for (let i = 0; i < 8; i++) {
    const daysAgo = Math.floor(Math.random() * 60) + 1;
    await prisma.guardIncident.create({
      data: {
        projectId: sarovar.id,
        guardId: guardIds[i % guardIds.length],
        incidentDate: new Date(Date.now() - daysAgo * 86400000),
        type: incidentTypes[i],
        description: incidentDescs[i],
        location: ['Main Gate', 'Service Gate', 'Tower A', 'Swimming Pool', 'Parking B2', 'Boundary Wall', 'Parking B1', 'DG Room'][i],
        actionTaken: ['Entry denied', 'Vehicle towed', 'Alarm reset', 'Ambulance called', 'FIR filed', 'Police informed', 'Matter resolved', 'DG started'][i],
      },
    });
  }
  console.log('Created 8 guard incidents');

  // ── TICKET COMMENTS (60 — ~2 per ticket) ──
  const ticketsList = await prisma.helpdeskTicket.findMany({ where: { projectId: sarovar.id }, take: 30 });
  const commentTexts = [
    'Inspected the site. Issue confirmed. Parts have been ordered.',
    'Vendor has been contacted. Expected to arrive tomorrow morning.',
    'Temporary fix applied. Permanent solution will be done this weekend.',
    'Resident has been informed about the timeline.',
    'Work in progress. Estimated completion: 2 hours.',
    'Parts received from vendor. Will start repair today.',
    'Issue resolved. Tested and working fine now.',
    'Escalated to vendor as per AMC terms.',
    'Root cause identified — corroded pipe joint. Replacing entire section.',
    'Final inspection done. Closing this ticket.',
  ];
  for (let i = 0; i < Math.min(ticketsList.length * 2, 60); i++) {
    const ticket = ticketsList[Math.floor(i / 2)];
    const daysAfterCreate = Math.floor(i / 2) + (i % 2) * 2 + 1;
    await prisma.ticketComment.create({
      data: {
        ticketId: ticket.id,
        body: commentTexts[i % commentTexts.length],
        authorId: i % 2 === 0 ? users['ganesh@sitashelters.com'].id : users['rameshg@sitashelters.com'].id,
        isInternal: i % 5 === 0,
        createdAt: new Date(ticket.createdAt.getTime() + daysAfterCreate * 86400000),
      },
    });
  }
  console.log('Created ticket comments');

  // ── HOUSEKEEPING COMPLETIONS (30 days) ──
  const hkTasksList = await prisma.housekeepingTask.findMany({ where: { projectId: sarovar.id, isActive: true } });
  for (let day = 0; day < 30; day++) {
    const date = new Date(Date.now() - day * 86400000);
    date.setHours(0, 0, 0, 0);
    for (const task of hkTasksList) {
      if (task.frequency === 'WEEKLY' && day % 7 !== 0) continue;
      if (task.frequency === 'MONTHLY' && day !== 0) continue;
      const completed = Math.random() > 0.05;
      await prisma.housekeepingCompletion.create({
        data: {
          taskId: task.id,
          date,
          completedAt: completed ? new Date(date.getTime() + (7 + Math.floor(Math.random() * 4)) * 3600000) : null,
          completedById: completed ? users['ganesh@sitashelters.com'].id : null,
          status: completed ? 'COMPLETED' : 'MISSED',
          remarks: !completed ? 'Staff absent' : null,
        },
      });
    }
  }
  console.log('Created housekeeping completions');

  // ── ADDITIONAL UTILITY METERS (water + DG) ──
  const waterMeter = await prisma.utilityMeter.create({
    data: { projectId: sarovar.id, meterType: 'WATER', meterNumber: 'WM-001', location: 'Main Water Inlet' },
  });
  for (let m = 0; m < 6; m++) {
    const readingDate = new Date('2026-01-01');
    readingDate.setMonth(readingDate.getMonth() + m);
    const prevReading = 5000 + m * 4200;
    const consumption = 4000 + Math.floor(Math.random() * 400);
    await prisma.meterReading.create({
      data: {
        meterId: waterMeter.id, readingDate,
        previousReading: prevReading, currentReading: prevReading + consumption,
        consumption, unit: 'kL',
      },
    });
  }

  const dgMeter = await prisma.utilityMeter.create({
    data: { projectId: sarovar.id, meterType: 'DG', meterNumber: 'DG-001', location: 'DG Room B1' },
  });
  for (let m = 0; m < 6; m++) {
    const readingDate = new Date('2026-01-01');
    readingDate.setMonth(readingDate.getMonth() + m);
    const prevReading = 500 + m * 120;
    const consumption = 100 + Math.floor(Math.random() * 40);
    await prisma.meterReading.create({
      data: {
        meterId: dgMeter.id, readingDate,
        previousReading: prevReading, currentReading: prevReading + consumption,
        consumption, unit: 'kWh',
      },
    });
  }
  console.log('Created water + DG meters with 12 readings');

  // ── TENANT METERS for commercial project (Sita City One) ──
  const cityOneTenants = await prisma.tenant.findMany({ where: { projectId: cityOne.id }, take: 5 });
  if (cityOneTenants.length > 0) {
    for (let t = 0; t < cityOneTenants.length; t++) {
      const tm = await prisma.utilityMeter.create({
        data: {
          projectId: cityOne.id, tenantId: cityOneTenants[t].id,
          meterType: 'ELECTRICITY', meterNumber: `TM-E-${String(t + 1).padStart(3, '0')}`,
          location: `Floor ${t + 1} — ${cityOneTenants[t].companyName || 'Tenant ' + (t + 1)}`,
          ratePerUnit: BigInt(850),
        },
      });
      for (let m = 0; m < 4; m++) {
        const readingDate = new Date('2026-01-01');
        readingDate.setMonth(readingDate.getMonth() + m);
        const prevReading = 1000 + m * (500 + t * 100);
        const consumption = 450 + Math.floor(Math.random() * 100) + t * 50;
        await prisma.meterReading.create({
          data: {
            meterId: tm.id, readingDate,
            previousReading: prevReading, currentReading: prevReading + consumption,
            consumption, unit: 'kWh',
          },
        });
      }
    }
    console.log(`Created ${cityOneTenants.length} tenant meters with readings`);
  }

  // ── BILL LINE ITEMS (for recent maintenance bills) ──
  const recentBills = await prisma.maintenanceBill.findMany({
    where: { projectId: sarovar.id, month: 3, year: 2026 },
    take: 120,
  });
  const chargeHeads = [
    { head: 'CAM Charge', field: 'camCharge' },
    { head: 'Corpus Fund', field: 'corpusFund' },
    { head: 'Sinking Fund', field: 'sinkingFund' },
    { head: 'Water Charge', field: 'waterCharge' },
    { head: 'Power Charge', field: 'powerCharge' },
    { head: 'Parking Charge', field: 'parkingCharge' },
  ];
  const chargeAmounts: Record<string, bigint> = {
    camCharge: BigInt(350000), corpusFund: BigInt(50000), sinkingFund: BigInt(30000),
    waterCharge: BigInt(75000), powerCharge: BigInt(120000), parkingCharge: BigInt(100000),
  };
  for (const bill of recentBills) {
    for (const ch of chargeHeads) {
      await prisma.billLineItem.create({
        data: {
          maintenanceBillId: bill.id,
          chargeHead: ch.head,
          amount: chargeAmounts[ch.field],
        },
      });
    }
  }
  console.log(`Created ${recentBills.length * chargeHeads.length} bill line items`);

  console.log('FMS seed completed successfully!');

  // ============================================================
  // COMPREHENSIVE MISSING DATA SEED
  // ============================================================

  // Cleanup for new data (idempotent re-run)
  await prisma.dPREntry.deleteMany({});
  await prisma.dPRPhoto.deleteMany({});
  await prisma.dailyProgressReport.deleteMany({});
  await prisma.rABillItem.deleteMany({});
  await prisma.rABill.deleteMany({});
  await prisma.workOrder.deleteMany({});
  await prisma.qualityInspection.deleteMany({});
  await prisma.safetyIncident.deleteMany({});
  await prisma.constructionTask.deleteMany({});
  await prisma.contractor.deleteMany({});
  await prisma.landOwner.deleteMany({});
  await prisma.landParcel.deleteMany({});
  await prisma.approvalApplication.deleteMany({});
  await prisma.documentFile.deleteMany({});
  await prisma.drawing.deleteMany({});
  await prisma.bOQItem.deleteMany({});
  await prisma.pRItem.deleteMany({});
  await prisma.purchaseRequisition.deleteMany({});
  await prisma.gRNItem.deleteMany({});
  await prisma.goodsReceivedNote.deleteMany({});
  await prisma.pOItem.deleteMany({});
  await prisma.purchaseOrder.deleteMany({});
  await prisma.materialIssue.deleteMany({});
  await prisma.inventoryStock.deleteMany({});
  await prisma.vendorInvoice.deleteMany({});
  await prisma.material.deleteMany({});
  await prisma.budget.deleteMany({});
  await prisma.escrowTransaction.deleteMany({});
  await prisma.cAMReconciliation.deleteMany({});
  await prisma.shift.deleteMany({});
  await prisma.employeeAttendance.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.handoverChecklistItem.deleteMany({});
  await prisma.handoverChecklist.deleteMany({});
  await prisma.utilityConnection.deleteMany({});
  await prisma.possessionLetter.deleteMany({});
  await prisma.leaseInvoiceLineItem.deleteMany({});
  await prisma.leaseInvoice.deleteMany({});
  await prisma.fitOutDeposit.deleteMany({});
  await prisma.lease.deleteMany({});
  await prisma.tenantActivity.deleteMany({});
  await prisma.tenant.deleteMany({});
  await prisma.pollVote.deleteMany({});
  await prisma.pollOption.deleteMany({});
  await prisma.poll.deleteMany({});
  await prisma.eventRegistration.deleteMany({});
  await prisma.event.deleteMany({});
  await prisma.broadcastRead.deleteMany({});
  await prisma.broadcastReply.deleteMany({});
  await prisma.broadcast.deleteMany({});
  await prisma.channelPartner.deleteMany({});
  await prisma.leadActivity.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.auditLog.deleteMany({});
  console.log('Cleaned up for comprehensive seed...');

  const pmUser = users['venkat@sitashelters.com'];
  const finUser = users['lakshmi@sitashelters.com'];
  const engUser = users['naresh@sitashelters.com'];
  const salesHead = users['srinivas@sitashelters.com'];
  const storeUser = users['mahesh@sitashelters.com'];
  const communityMgr = users['padma@sitashelters.com'];
  const adminUser = users['rajesh@sitashelters.com'];

  // --- LEGAL ---
  const parcel1 = await prisma.landParcel.create({
    data: {
      projectId: exotica.id, surveyNumber: 'SY-142/A', extent: 5400, extentUnit: 'sqyds',
      zoning: 'Residential', village: 'Tellapur', mandal: 'Sangareddy', district: 'Medchal',
      state: 'Telangana', gpsLat: 17.4467, gpsLng: 78.2901,
      landCost: BigInt(1200000000), stampDutyPaid: BigInt(72000000),
      registrationDate: new Date('2023-06-15'),
    },
  });
  await prisma.landOwner.createMany({
    data: [
      { landParcelId: parcel1.id, name: 'Venkata Rao Reddy', ownershipPercent: 60, phone: '+919848054321', pan: 'BVPPR1234A' },
      { landParcelId: parcel1.id, name: 'Lakshmi Bai', ownershipPercent: 40, phone: '+919701098765', pan: 'CLPLB5678B' },
    ],
  });
  const approvalTypes = [
    { authority: 'GHMC', type: 'Building Permission', status: 'APPROVED' as const, submitted: '2023-08-01', approved: '2023-11-15', expiry: '2028-11-15' },
    { authority: 'HMDA', type: 'Layout Approval', status: 'APPROVED' as const, submitted: '2023-07-01', approved: '2023-10-20', expiry: '2028-10-20' },
    { authority: 'TS RERA', type: 'RERA Registration', status: 'APPROVED' as const, submitted: '2024-01-10', approved: '2024-02-28', expiry: '2027-06-30' },
    { authority: 'Fire Department', type: 'Fire NOC', status: 'APPROVED' as const, submitted: '2024-06-01', approved: '2024-08-15', expiry: '2026-08-15' },
    { authority: 'AAI', type: 'Height Clearance', status: 'APPROVED' as const, submitted: '2023-09-01', approved: '2023-12-10', expiry: '2028-12-10' },
    { authority: 'Pollution Control Board', type: 'Environmental Clearance', status: 'IN_REVIEW' as const, submitted: '2026-01-15', approved: null, expiry: null },
  ];
  for (const a of approvalTypes) {
    await prisma.approvalApplication.create({
      data: {
        projectId: exotica.id, authority: a.authority, applicationType: a.type, status: a.status,
        applicationNumber: `APP-${a.authority.replace(/\s/g, '')}-${Math.floor(Math.random() * 9000) + 1000}`,
        submittedDate: new Date(a.submitted),
        approvedDate: a.approved ? new Date(a.approved) : null,
        expiryDate: a.expiry ? new Date(a.expiry) : null,
      },
    });
  }
  for (let i = 0; i < 8; i++) {
    const docTypes = ['DRAWING', 'LEGAL_OPINION', 'NOC', 'AGREEMENT', 'INVOICE', 'RECEIPT', 'OTHER'] as const;
    await prisma.documentFile.create({
      data: {
        projectId: exotica.id, type: docTypes[i % docTypes.length],
        name: `Document-${i + 1}.pdf`, fileUrl: `/uploads/doc-${i + 1}.pdf`,
        uploadedById: pmUser.id, fileSize: 1024000 + i * 50000,
        mimeType: 'application/pdf',
      },
    });
  }
  console.log('Seeded Legal: land parcels, approvals, documents');

  // --- DESIGN ---
  const drawingCategories = ['Architectural', 'Structural', 'Electrical', 'Plumbing', 'Landscape', 'Interior'];
  for (let i = 0; i < 15; i++) {
    await prisma.drawing.create({
      data: {
        projectId: exotica.id, title: `${drawingCategories[i % drawingCategories.length]} Plan - Rev ${Math.floor(i / drawingCategories.length) + 1}`,
        category: drawingCategories[i % drawingCategories.length], version: Math.floor(i / drawingCategories.length) + 1,
        fileUrl: `/drawings/dwg-${i + 1}.pdf`, uploadedById: engUser.id,
        status: i < 12 ? 'APPROVED' : 'PENDING',
        approvedById: i < 12 ? pmUser.id : null,
        approvedAt: i < 12 ? new Date('2024-03-15') : null,
      },
    });
  }
  const boqActivities = [
    { activity: 'Excavation & Earthwork', unit: 'cu.m', qty: 12000, matRate: 0, labRate: 45000, overhead: 5000 },
    { activity: 'RCC Foundation', unit: 'cu.m', qty: 3500, matRate: 650000, labRate: 120000, overhead: 25000 },
    { activity: 'Structural Steel', unit: 'MT', qty: 2200, matRate: 7500000, labRate: 350000, overhead: 100000 },
    { activity: 'Brickwork', unit: 'sq.m', qty: 45000, matRate: 85000, labRate: 55000, overhead: 10000 },
    { activity: 'Plastering', unit: 'sq.m', qty: 92000, matRate: 35000, labRate: 40000, overhead: 8000 },
    { activity: 'Flooring (Vitrified)', unit: 'sq.m', qty: 58000, matRate: 95000, labRate: 30000, overhead: 12000 },
    { activity: 'Electrical Wiring', unit: 'point', qty: 16500, matRate: 45000, labRate: 22000, overhead: 5000 },
    { activity: 'Plumbing & Sanitary', unit: 'point', qty: 9900, matRate: 55000, labRate: 25000, overhead: 8000 },
    { activity: 'Painting (Interior)', unit: 'sq.m', qty: 180000, matRate: 15000, labRate: 12000, overhead: 3000 },
    { activity: 'Painting (Exterior)', unit: 'sq.m', qty: 45000, matRate: 25000, labRate: 18000, overhead: 5000 },
    { activity: 'Lift Installation', unit: 'nos', qty: 9, matRate: 3500000000, labRate: 500000000, overhead: 200000000 },
    { activity: 'Fire Fighting System', unit: 'lumpsum', qty: 1, matRate: 1500000000, labRate: 300000000, overhead: 100000000 },
  ];
  for (const b of boqActivities) {
    const totalRate = BigInt(b.matRate + b.labRate + b.overhead);
    await prisma.bOQItem.create({
      data: {
        projectId: exotica.id, activity: b.activity, unit: b.unit, quantity: b.qty,
        materialRate: BigInt(b.matRate), labourRate: BigInt(b.labRate),
        overheadRate: BigInt(b.overhead), totalRate, totalAmount: totalRate * BigInt(b.qty),
      },
    });
  }
  console.log('Seeded Design: drawings, BOQ items');

  // --- CONSTRUCTION ---
  const stages = ['EXCAVATION', 'FOUNDATION', 'BASEMENT', 'SLAB', 'BRICKWORK', 'PLASTERING', 'ELECTRICAL', 'PLUMBING', 'INTERIOR_FINISHING'] as const;
  const taskStatuses = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'COMPLETED', 'IN_PROGRESS', 'IN_PROGRESS', 'NOT_STARTED', 'NOT_STARTED', 'NOT_STARTED'] as const;
  const towerNames = ['Tower Celosia', 'Tower Astrantia', 'Tower Dahlia'];
  const taskIds: string[] = [];
  for (const tName of towerNames) {
    for (let si = 0; si < stages.length; si++) {
      const task = await prisma.constructionTask.create({
        data: {
          projectId: exotica.id, title: `${tName} - ${stages[si].replace(/_/g, ' ')}`,
          stage: stages[si], status: taskStatuses[si],
          createdById: pmUser.id, assignedToId: engUser.id,
          towerName: tName,
          percentComplete: taskStatuses[si] === 'COMPLETED' ? 100 : taskStatuses[si] === 'IN_PROGRESS' ? 45 + Math.random() * 30 : 0,
          plannedStart: new Date(2024, si, 1), plannedEnd: new Date(2024, si + 3, 1),
          actualStart: si < 6 ? new Date(2024, si, 5) : undefined,
          actualEnd: si < 4 ? new Date(2024, si + 2, 28) : undefined,
        },
      });
      taskIds.push(task.id);
    }
  }
  // DPRs for last 15 days
  for (let d = 0; d < 15; d++) {
    const reportDate = new Date();
    reportDate.setDate(reportDate.getDate() - d);
    reportDate.setHours(0, 0, 0, 0);
    const dpr = await prisma.dailyProgressReport.create({
      data: {
        projectId: exotica.id, towerName: towerNames[d % 3], reportDate,
        createdById: engUser.id,
        weatherCondition: d % 5 === 0 ? 'Rainy' : 'Clear',
        labourSkilled: 45 + Math.floor(Math.random() * 20),
        labourUnskilled: 80 + Math.floor(Math.random() * 30),
        remarks: d === 0 ? 'Slab casting for floor 6 completed' : `Regular progress day ${d}`,
      },
    });
    await prisma.dPREntry.createMany({
      data: [
        { dprId: dpr.id, activity: 'Slab Casting', percentComplete: 60 + Math.random() * 30 },
        { dprId: dpr.id, activity: 'Brickwork', percentComplete: 30 + Math.random() * 40 },
        { dprId: dpr.id, activity: 'Plastering', percentComplete: 10 + Math.random() * 30 },
      ],
    });
  }
  // Contractors
  const contractorDefs = [
    { name: 'Rajendra Singh', companyName: 'RSC Constructions', trade: 'Civil', phone: '+919845100001' },
    { name: 'Imran Khan', companyName: 'IK Electrical Works', trade: 'Electrical', phone: '+919845100002' },
    { name: 'Suresh Patel', companyName: 'SP Plumbing Solutions', trade: 'Plumbing', phone: '+919845100003' },
    { name: 'Vijay Reddy', companyName: 'VR Interiors', trade: 'Interiors', phone: '+919845100004' },
    { name: 'Arjun Rao', companyName: 'AR Painting Contractors', trade: 'Painting', phone: '+919845100005' },
  ];
  const contractors: { id: string }[] = [];
  for (const c of contractorDefs) {
    const ct = await prisma.contractor.create({
      data: { ...c, orgId: org.id, gstin: `36AABCS${Math.floor(1000 + Math.random() * 9000)}A1Z5`, rating: 3.5 + Math.random() * 1.5 },
    });
    contractors.push(ct);
  }
  // Work Orders + RA Bills
  for (let i = 0; i < contractors.length; i++) {
    const wo = await prisma.workOrder.create({
      data: {
        workOrderNumber: `WO-2024-${String(i + 1).padStart(3, '0')}`,
        contractorId: contractors[i].id, projectId: exotica.id,
        scope: `${contractorDefs[i].trade} work for Tower Celosia`, status: 'ACTIVE',
        startDate: new Date('2024-03-01'), endDate: new Date('2026-06-30'),
        totalAmount: BigInt(15000000 + i * 5000000) * BigInt(100),
        retentionPercent: 5,
      },
    });
    for (let r = 0; r < 3; r++) {
      const raBill = await prisma.rABill.create({
        data: {
          raBillNumber: `RA-${String(i + 1).padStart(2, '0')}-${String(r + 1).padStart(2, '0')}`,
          workOrderId: wo.id, contractorId: contractors[i].id,
          billPeriodStart: new Date(2025, r * 2, 1), billPeriodEnd: new Date(2025, r * 2 + 1, 28),
          grossAmount: BigInt(3000000 + r * 1000000) * BigInt(100),
          retentionAmount: BigInt(150000 + r * 50000) * BigInt(100),
          tdsAmount: BigInt(60000 + r * 20000) * BigInt(100),
          netPayable: BigInt(2850000 + r * 950000) * BigInt(100),
          status: r < 2 ? 'PAID' : 'SUBMITTED',
          createdById: finUser.id, approvedById: r < 2 ? pmUser.id : undefined,
          approvedAt: r < 2 ? new Date(2025, r * 2 + 2, 5) : undefined,
          paidAt: r < 2 ? new Date(2025, r * 2 + 2, 10) : undefined,
        },
      });
      await prisma.rABillItem.createMany({
        data: [
          { raBillId: raBill.id, description: 'Labour charges', quantity: 1, unit: 'lumpsum', rate: BigInt(1500000) * BigInt(100), amount: BigInt(1500000) * BigInt(100) },
          { raBillId: raBill.id, description: 'Material supply', quantity: 1, unit: 'lumpsum', rate: BigInt(1500000 + r * 1000000) * BigInt(100), amount: BigInt(1500000 + r * 1000000) * BigInt(100) },
        ],
      });
    }
  }
  // Quality Inspections + Safety Incidents
  for (let i = 0; i < 10; i++) {
    await prisma.qualityInspection.create({
      data: {
        projectId: exotica.id, inspectionType: ['Concrete Cube Test', 'Rebar Inspection', 'Plumb Check', 'Level Check', 'Waterproofing Test'][i % 5],
        inspectionDate: new Date(2025, Math.floor(i / 2), 10 + i),
        towerName: towerNames[i % 3], floor: i + 1,
        result: i < 8 ? 'PASS' : 'FAIL',
        remarks: i < 8 ? 'Within acceptable limits' : 'Minor deviation found',
        inspectedById: engUser.id,
      },
    });
  }
  for (let i = 0; i < 5; i++) {
    await prisma.safetyIncident.create({
      data: {
        projectId: exotica.id,
        incidentDate: new Date(2025, i * 2, 15),
        description: ['Worker slip on wet surface', 'Scaffolding bolt loose', 'Near miss — falling object', 'Minor hand injury', 'First aid for heat exhaustion'][i],
        severity: (['NEAR_MISS', 'MINOR', 'NEAR_MISS', 'MINOR', 'MINOR'] as const)[i],
        location: `${towerNames[i % 3]} Floor ${i + 2}`,
        correctiveAction: 'Immediate first aid provided; area secured',
        reportedById: engUser.id,
      },
    });
  }
  console.log('Seeded Construction: tasks, DPRs, contractors, work orders, RA bills, quality, safety');

  // --- PROCUREMENT ---
  const materialDefs = [
    { name: 'OPC 53 Grade Cement', category: 'Cement', unit: 'bag', hsnCode: '25232910' },
    { name: 'TMT Steel Fe-500D 12mm', category: 'Steel', unit: 'MT', hsnCode: '72142090' },
    { name: 'M-Sand (Fine)', category: 'Sand', unit: 'cu.m', hsnCode: '25059090' },
    { name: 'River Sand (Coarse)', category: 'Sand', unit: 'cu.m', hsnCode: '25059090' },
    { name: '20mm Aggregate', category: 'Aggregate', unit: 'cu.m', hsnCode: '25171020' },
    { name: 'Ready Mix M30', category: 'Concrete', unit: 'cu.m', hsnCode: '38245010' },
    { name: 'Copper Wire 2.5mm', category: 'Electrical', unit: 'meter', hsnCode: '85441100' },
    { name: 'CPVC Pipe 25mm', category: 'Plumbing', unit: 'meter', hsnCode: '39172190' },
    { name: 'Vitrified Tiles 600x600', category: 'Flooring', unit: 'sq.m', hsnCode: '69072100' },
    { name: 'Asian Paints Apex (20L)', category: 'Painting', unit: 'bucket', hsnCode: '32091010' },
  ];
  const materials: { id: string }[] = [];
  for (const m of materialDefs) {
    const mat = await prisma.material.create({
      data: { ...m, orgId: org.id, reorderLevel: 50, minOrderQty: 200 },
    });
    materials.push(mat);
  }
  // Fetch existing vendors
  const existingVendors = await prisma.vendor.findMany({ where: { orgId: org.id }, take: 5 });
  // POs
  for (let i = 0; i < 6; i++) {
    const vendor = existingVendors[i % existingVendors.length];
    const totalAmt = BigInt(500000 + i * 200000) * BigInt(100);
    const gstAmt = totalAmt * BigInt(18) / BigInt(100);
    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber: `PO-2026-${String(i + 1).padStart(3, '0')}`,
        vendorId: vendor.id, projectId: exotica.id, createdById: storeUser.id,
        totalAmount: totalAmt,
        gstAmount: gstAmt,
        grandTotal: totalAmt + gstAmt,
        status: (['APPROVED', 'APPROVED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'PENDING_APPROVAL', 'DRAFT'] as const)[i],
        deliveryDate: new Date(2026, 3 + i, 15),
        approvedById: i < 4 ? pmUser.id : undefined,
        approvedAt: i < 4 ? new Date(2026, 2, 10 + i) : undefined,
      },
    });
    await prisma.pOItem.createMany({
      data: [
        { poId: po.id, description: materialDefs[i % materialDefs.length].name, quantity: 100 + i * 50, unit: materialDefs[i % materialDefs.length].unit, unitPrice: BigInt(5000 + i * 1000) * BigInt(100), totalPrice: BigInt((100 + i * 50) * (5000 + i * 1000)) * BigInt(100) },
        { poId: po.id, description: materialDefs[(i + 1) % materialDefs.length].name, quantity: 50 + i * 20, unit: materialDefs[(i + 1) % materialDefs.length].unit, unitPrice: BigInt(3000 + i * 500) * BigInt(100), totalPrice: BigInt((50 + i * 20) * (3000 + i * 500)) * BigInt(100) },
      ],
    });
    // GRN for received POs
    if (i < 4) {
      const grn = await prisma.goodsReceivedNote.create({
        data: {
          grnNumber: `GRN-2026-${String(i + 1).padStart(3, '0')}`,
          poId: po.id, receivedById: storeUser.id,
          receivedDate: new Date(2026, 3 + i, 20),
          remarks: 'Quality checked and accepted',
        },
      });
      await prisma.gRNItem.createMany({
        data: [
          { grnId: grn.id, description: materialDefs[i % materialDefs.length].name, orderedQty: 100 + i * 50, receivedQty: 100 + i * 50, acceptedQty: 95 + i * 48, rejectedQty: 5 + i * 2 },
        ],
      });
    }
  }
  // Inventory Stock
  for (let i = 0; i < 8; i++) {
    const received = 500 + Math.floor(Math.random() * 300);
    const issued = Math.floor(received * 0.6);
    await prisma.inventoryStock.create({
      data: {
        materialName: materialDefs[i].name, projectId: exotica.id,
        openingStock: 100, received, issued,
        closingStock: 100 + received - issued,
        unit: materialDefs[i].unit,
      },
    });
  }
  // Vendor Invoices
  for (let i = 0; i < 8; i++) {
    const vendor = existingVendors[i % existingVendors.length];
    const baseAmt = BigInt(300000 + i * 100000) * BigInt(100);
    const gst = baseAmt * BigInt(18) / BigInt(100);
    const tds = baseAmt * BigInt(2) / BigInt(100);
    await prisma.vendorInvoice.create({
      data: {
        invoiceNumber: `VI-${vendor.name.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
        vendorId: vendor.id, projectId: exotica.id,
        invoiceDate: new Date(2026, 1 + Math.floor(i / 3), 10 + i),
        amount: baseAmt,
        tdsAmount: tds,
        gstAmount: gst,
        netPayable: baseAmt + gst - tds,
        status: (['PAID', 'PAID', 'APPROVED', 'APPROVED', 'VERIFIED', 'PENDING', 'PENDING', 'DISPUTED'] as const)[i],
        dueDate: new Date(2026, 2 + Math.floor(i / 3), 10 + i),
        paidAt: i < 2 ? new Date(2026, 2, 15 + i) : undefined,
      },
    });
  }
  // Material Issues
  for (let i = 0; i < 10; i++) {
    await prisma.materialIssue.create({
      data: {
        issueNumber: `MI-2026-${String(i + 1).padStart(3, '0')}`,
        projectId: exotica.id, materialName: materialDefs[i % materialDefs.length].name,
        quantity: 20 + Math.floor(Math.random() * 50), unit: materialDefs[i % materialDefs.length].unit,
        issuedTo: towerNames[i % 3], issuedById: storeUser.id,
        issueDate: new Date(2026, 2, 5 + i),
        remarks: `Floor ${Math.floor(i / 3) + 4} ${['slab casting', 'brickwork', 'plastering'][i % 3]}`,
      },
    });
  }
  console.log('Seeded Procurement: materials, POs, GRNs, stock, vendor invoices, material issues');

  // --- FINANCE ---
  const budgetCategories = ['Land', 'Construction', 'Electrical', 'Plumbing', 'Interiors', 'Landscaping', 'Marketing', 'Administrative', 'Interest', 'Contingency'];
  for (const cat of budgetCategories) {
    const allocated = BigInt(Math.floor(2000000 + Math.random() * 8000000)) * BigInt(100);
    const spent = allocated * BigInt(Math.floor(30 + Math.random() * 60)) / BigInt(100);
    await prisma.budget.create({
      data: {
        projectId: exotica.id, category: cat, financialYear: '2025-26',
        allocatedAmount: allocated, spentAmount: spent,
      },
    });
  }
  // Escrow Transactions
  let runningBalance = BigInt(25000000) * BigInt(100);
  for (let i = 0; i < 12; i++) {
    const isWithdrawal = i % 3 === 2;
    const txnAmount = BigInt(isWithdrawal ? 5000000 : 8000000 + i * 1000000) * BigInt(100);
    runningBalance = isWithdrawal ? runningBalance - txnAmount : runningBalance + txnAmount;
    await prisma.escrowTransaction.create({
      data: {
        projectId: exotica.id,
        transactionDate: new Date(2025, i, 15),
        type: isWithdrawal ? 'WITHDRAWAL' : 'DEPOSIT',
        amount: txnAmount,
        remarks: isWithdrawal ? 'Construction milestone payment' : `Buyer payment deposit — Month ${i + 1}`,
        balance: runningBalance,
        reference: `ESC-2025-${String(i + 1).padStart(3, '0')}`,
      },
    });
  }
  // CAM Reconciliation (City One)
  await prisma.cAMReconciliation.create({
    data: {
      projectId: cityOne.id, financialYear: '2025-26',
      totalEstimated: BigInt(12000000) * BigInt(100),
      totalActual: BigInt(11200000) * BigInt(100),
      variance: BigInt(800000) * BigInt(100),
      status: 'DRAFT',
    },
  });
  console.log('Seeded Finance: budgets, escrow transactions, CAM reconciliation');

  // --- HR ---
  const shifts = [
    { name: 'Morning', startTime: '06:00', endTime: '14:00' },
    { name: 'General', startTime: '09:00', endTime: '18:00' },
    { name: 'Night', startTime: '22:00', endTime: '06:00' },
  ];
  const shiftRecords: { id: string }[] = [];
  for (const s of shifts) {
    const shift = await prisma.shift.create({
      data: { ...s, projectId: exotica.id },
    });
    shiftRecords.push(shift);
  }
  const employeeList = await prisma.employee.findMany({ take: 10 });
  for (let d = 0; d < 30; d++) {
    const date = new Date(); date.setDate(date.getDate() - d); date.setHours(0, 0, 0, 0);
    for (let e = 0; e < Math.min(employeeList.length, 8); e++) {
      const isAbsent = d % 7 === 0 && e > 5;
      await prisma.employeeAttendance.create({
        data: {
          employeeId: employeeList[e].id,
          date, checkIn: isAbsent ? null : new Date(date.getTime() + 9 * 3600000 + Math.random() * 1800000),
          checkOut: isAbsent ? null : new Date(date.getTime() + 18 * 3600000 + Math.random() * 1800000),
          status: isAbsent ? 'ABSENT' : 'PRESENT',
          overtimeHours: d % 5 === 0 ? 2 : 0,
        },
      });
    }
  }
  for (let i = 0; i < 6; i++) {
    await prisma.leaveRequest.create({
      data: {
        employeeId: employeeList[i % employeeList.length].id,
        leaveType: ['CASUAL', 'SICK', 'EARNED', 'CASUAL', 'COMPENSATORY', 'SICK'][i],
        startDate: new Date(2026, 2, 10 + i * 3), endDate: new Date(2026, 2, 11 + i * 3),
        days: i % 2 === 0 ? 1 : 2, reason: ['Family function', 'Unwell', 'Personal work', 'Festival', 'Comp off', 'Medical appointment'][i],
        status: (['APPROVED', 'APPROVED', 'PENDING', 'APPROVED', 'REJECTED', 'PENDING'] as const)[i],
        approvedById: i < 2 || i === 3 ? pmUser.id : undefined,
      },
    });
  }
  console.log('Seeded HR: shifts, attendance, leave requests');

  // --- HANDOVER ---
  const soldBookings = await prisma.booking.findMany({
    where: { projectId: exotica.id, status: { in: ['REGISTERED', 'AGREEMENT_SIGNED'] } },
    take: 5, include: { unit: true },
  });
  for (const bk of soldBookings) {
    const checklist = await prisma.handoverChecklist.create({
      data: {
        unitId: bk.unitId, projectId: exotica.id,
        inspectedById: engUser.id, inspectionDate: new Date(2026, 2, 20),
        overallStatus: 'COMPLETED',
      },
    });
    const items = ['Living Room Paint', 'Kitchen Tiles', 'Bathroom Fittings', 'Electrical Points', 'Windows & Doors', 'Balcony Railing'];
    for (const item of items) {
      await prisma.handoverChecklistItem.create({
        data: { checklistId: checklist.id, category: item.split(' ')[0], item, status: 'PASS', remarks: 'Satisfactory' },
      });
    }
    await prisma.possessionLetter.create({
      data: {
        bookingId: bk.id, unitId: bk.unitId,
        letterDate: new Date(2026, 3, 1), possessionDate: new Date(2026, 3, 15),
      },
    });
    await prisma.utilityConnection.create({
      data: {
        unitId: bk.unitId,
        utilityType: 'ELECTRICITY', meterNumber: `EM-${bk.unit.unitNumber}`,
        connectionId: `TSSPDCL-${Math.floor(100000 + Math.random() * 900000)}`,
        status: 'ACTIVE',
      },
    });
  }
  console.log('Seeded Handover: checklists, possession letters, utility connections');

  // --- LEASING (City One - Commercial) ---
  const cityOneUnits = await prisma.unit.findMany({
    where: { tower: { projectId: cityOne.id }, status: 'AVAILABLE' }, take: 8,
  });
  const tenantDefs = [
    { companyName: 'TechVista Solutions Pvt Ltd', contactPerson: 'Arun Mehta', email: 'arun@techvista.in', phone: '+919840200001', gstin: '36AAACT1234M1Z5' },
    { companyName: 'Green Earth Organics', contactPerson: 'Sunita Agarwal', email: 'sunita@greenearth.com', phone: '+919840200002', gstin: '36AABCG5678N2Z3' },
    { companyName: 'PharmaCure Diagnostics', contactPerson: 'Dr. Ravi Kumar', email: 'ravi@pharmacure.in', phone: '+919840200003', gstin: '36AADCP9012P3Z1' },
    { companyName: 'Atlas Legal Associates', contactPerson: 'Kavitha Rao', email: 'kavitha@atlaslegal.in', phone: '+919840200004', gstin: '36AABCA3456Q4Z9' },
    { companyName: 'SparkleClean Services', contactPerson: 'Mohammed Ismail', email: 'ismail@sparkleclean.com', phone: '+919840200005', gstin: '36AACDS7890R5Z7' },
  ];
  const tenants: { id: string }[] = [];
  for (let i = 0; i < tenantDefs.length; i++) {
    const t = await prisma.tenant.create({
      data: { ...tenantDefs[i], projectId: cityOne.id },
    });
    tenants.push(t);
  }
  // Leases
  for (let i = 0; i < Math.min(tenants.length, cityOneUnits.length); i++) {
    const lease = await prisma.lease.create({
      data: {
        leaseNumber: `LSE-2025-${String(i + 1).padStart(3, '0')}`,
        tenantId: tenants[i].id, unitId: cityOneUnits[i].id, projectId: cityOne.id,
        startDate: new Date(2025, i, 1), endDate: new Date(2028, i, 1),
        monthlyRent: BigInt(150000 + i * 25000) * BigInt(100),
        camCharge: BigInt(35000 + i * 5000) * BigInt(100),
        escalationPercent: 5, escalationFreqMonths: 12,
        securityDeposit: BigInt(300000 + i * 100000) * BigInt(100),
        lockInMonths: 12, noticePeriodDays: 90, status: i < 4 ? 'ACTIVE' : 'DRAFT',
      },
    });
    // Mark unit as LEASED
    await prisma.unit.update({ where: { id: cityOneUnits[i].id }, data: { status: 'LEASED' } });
    // Lease invoices for last 3 months
    for (let m = 0; m < 3; m++) {
      const rent = BigInt(150000 + i * 25000) * BigInt(100);
      const cam = BigInt(35000 + i * 5000) * BigInt(100);
      const gstOnRent = rent * BigInt(18) / BigInt(100);
      const gstOnCam = cam * BigInt(18) / BigInt(100);
      const totalGst = gstOnRent + gstOnCam;
      const subtotal = rent + cam;
      const netPayable = subtotal + totalGst;
      const inv = await prisma.leaseInvoice.create({
        data: {
          invoiceNumber: `LI-${String(i + 1).padStart(2, '0')}-2026-${String(m + 1).padStart(2, '0')}`,
          leaseId: lease.id, tenantId: tenants[i].id,
          month: m + 1, year: 2026,
          rentAmount: rent, camAmount: cam,
          subtotal, gstOnRent, gstOnCam, totalGst,
          netPayable,
          dueDate: new Date(2026, m, 10),
          status: m < 2 ? 'PAID' : 'GENERATED',
          paidAmount: m < 2 ? netPayable : BigInt(0),
          paidAt: m < 2 ? new Date(2026, m, 8) : null,
        },
      });
      await prisma.leaseInvoiceLineItem.createMany({
        data: [
          { invoiceId: inv.id, description: 'Base Rent', amount: rent, category: 'RENT' },
          { invoiceId: inv.id, description: 'CAM Charges', amount: cam, category: 'CAM' },
          { invoiceId: inv.id, description: 'GST on Rent @18%', amount: gstOnRent, category: 'TAX', gstRate: 18, gstAmount: gstOnRent },
          { invoiceId: inv.id, description: 'GST on CAM @18%', amount: gstOnCam, category: 'TAX', gstRate: 18, gstAmount: gstOnCam },
        ],
      });
    }
    if (i === 0) {
      await prisma.fitOutDeposit.create({
        data: {
          leaseId: lease.id, tenantId: tenants[i].id,
          amount: BigInt(200000) * BigInt(100), refundStatus: 'HELD',
          paidAt: new Date(2025, 0, 5),
        },
      });
    }
  }
  console.log('Seeded Leasing: tenants, leases, invoices, fit-out deposits');

  // --- COMMUNITY EXTRAS ---
  // Polls
  const poll1 = await prisma.poll.create({
    data: {
      projectId: sarovar.id, question: 'Should we upgrade the gym equipment?',
      description: 'Vote on whether to invest in new gym equipment this quarter',
      endsAt: new Date(2026, 3, 1), isActive: true, createdById: communityMgr.id,
    },
  });
  const pollOptions = ['Yes, upgrade now', 'Upgrade next quarter', 'No, current equipment is fine'];
  for (const opt of pollOptions) {
    await prisma.pollOption.create({ data: { pollId: poll1.id, text: opt, voteCount: Math.floor(Math.random() * 40) } });
  }
  // Events
  const eventDefs = [
    { title: 'Ugadi Celebrations 2026', description: 'Community celebration with cultural programs and dinner', location: 'Clubhouse', fee: BigInt(0), maxParticipants: 200 },
    { title: 'Summer Swimming Camp', description: '2-week swimming coaching for children', location: 'Swimming Pool', fee: BigInt(150000), maxParticipants: 30 },
    { title: 'Annual General Meeting', description: 'Mandatory AGM for all unit owners', location: 'Banquet Hall', fee: BigInt(0), maxParticipants: 300 },
  ];
  for (let i = 0; i < eventDefs.length; i++) {
    const ev = await prisma.event.create({
      data: {
        projectId: sarovar.id, ...eventDefs[i],
        startDate: new Date(2026, 3 + i, 10 + i * 5),
        endDate: new Date(2026, 3 + i, 10 + i * 5),
        createdById: communityMgr.id,
      },
    });
    const residentsList = await prisma.resident.findMany({ where: { projectId: sarovar.id, isActive: true }, take: 5 });
    for (const res of residentsList.slice(0, 3)) {
      await prisma.eventRegistration.create({
        data: { eventId: ev.id, residentId: res.id },
      });
    }
  }
  // Broadcasts
  const broadcastMessages = [
    { title: 'Water Supply Interruption', body: 'Water supply will be interrupted tomorrow 10 AM - 2 PM for tank cleaning.' },
    { title: 'Parking Reminder', body: 'Please ensure all vehicles are parked in designated spots only.' },
    { title: 'April Bills Generated', body: 'Monthly maintenance bills for April have been generated. Please pay by 10th.' },
    { title: 'Diwali Committee Meeting', body: 'Diwali decoration committee meeting this Saturday at 5 PM in the clubhouse.' },
    { title: 'New CCTV Installed', body: 'New CCTV cameras have been installed at all entry/exit points.' },
  ];
  for (let i = 0; i < 5; i++) {
    await prisma.broadcast.create({
      data: { projectId: sarovar.id, authorId: communityMgr.id, ...broadcastMessages[i] },
    });
  }
  // Channel Partners
  const cpDefs = [
    { name: 'Srinivasa Properties', companyName: 'Srinivasa Real Estate Pvt Ltd', phone: '+919848300001', email: 'srinivasa@propbroker.com', reraNumber: 'A02400001234', commissionPercent: 2.5 },
    { name: 'Hyderabad Homes', companyName: 'Hyderabad Homes LLP', phone: '+919848300002', email: 'info@hydhomes.com', reraNumber: 'A02400005678', commissionPercent: 2.0 },
    { name: 'NestFinder Realty', companyName: 'NestFinder Realty Solutions', phone: '+919848300003', email: 'sales@nestfinder.in', reraNumber: 'A02400009012', commissionPercent: 3.0 },
  ];
  for (const cp of cpDefs) {
    await prisma.channelPartner.create({
      data: { ...cp, orgId: org.id },
    });
  }
  // Lead Activities
  const leadsList = await prisma.lead.findMany({ where: { projectId: exotica.id }, take: 15 });
  for (const lead of leadsList) {
    const actTypes = ['CALL', 'EMAIL', 'WHATSAPP', 'NOTE', 'SITE_VISIT'] as const;
    for (let a = 0; a < 2 + Math.floor(Math.random() * 3); a++) {
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id, createdById: users['ravi@sitashelters.com'].id,
          type: actTypes[a % actTypes.length],
          title: `${actTypes[a % actTypes.length].replace('_', ' ')} — follow-up`,
          body: ['Discussed 3BHK options', 'Shared brochure', 'Confirmed site visit', 'Budget discussion', 'Visited Tower Celosia'][a % 5],
        },
      });
    }
  }
  // Notifications
  const notifDefs = [
    { type: 'BOOKING', title: 'New booking confirmed', body: 'Unit C-402 has been booked by Venkatesh Reddy', link: '/sales/bookings' },
    { type: 'PAYMENT', title: 'Payment received', body: '₹5,00,000 milestone payment received', link: '/sales/bookings' },
    { type: 'TICKET', title: 'Ticket SLA breaching', body: 'HD-2026-0012 approaching SLA deadline', link: '/facilities/helpdesk' },
    { type: 'LEAD', title: '5 new leads assigned', body: 'New leads from MagicBricks campaign', link: '/sales/leads' },
    { type: 'APPROVAL', title: 'PO pending approval', body: 'PO-2026-003 worth ₹7.5L needs your approval', link: '/procurement/purchase-orders' },
    { type: 'MAINTENANCE', title: 'April bills generated', body: '120 maintenance bills ready for sending', link: '/billing/maintenance-bills' },
    { type: 'LEASE', title: 'Lease expiring soon', body: 'TechVista lease expires in 30 days', link: '/leasing/leases' },
    { type: 'SAFETY', title: 'Safety incident reported', body: 'Near miss at Tower Celosia Floor 8', link: '/construction/safety' },
  ];
  for (const n of notifDefs) {
    await prisma.notification.create({
      data: { userId: adminUser.id, ...n, isRead: false },
    });
  }
  // Audit logs
  const auditOps = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'APPROVE'];
  const allUserIds = Object.values(users).map((u) => u.id);
  for (let i = 0; i < 20; i++) {
    await prisma.auditLog.create({
      data: {
        userId: allUserIds[i % allUserIds.length],
        action: auditOps[i % auditOps.length],
        entity: ['Booking', 'Lead', 'PurchaseOrder', 'Payment', 'Unit'][i % 5],
        entityId: `entity-${i}`,
      },
    });
  }
  console.log('Seeded Community extras: polls, events, broadcasts, channel partners, lead activities, notifications, audit logs');

  console.log('Comprehensive data seed completed!');
  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
