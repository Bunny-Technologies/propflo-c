import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is not set');
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });
const P = (rupees: number) => BigInt(Math.round(rupees * 100));

function daysAgo(n: number) {
  return new Date(Date.now() - n * 86400000);
}
function hoursAgo(n: number) {
  return new Date(Date.now() - n * 3600000);
}
function dateOnly(d: Date) {
  return new Date(d.toISOString().split('T')[0] + 'T00:00:00.000Z');
}

async function main() {
  console.log('Clearing existing data...');

  await prisma.broadcastRead.deleteMany();
  await prisma.broadcastReply.deleteMany();
  await prisma.broadcast.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.pollVote.deleteMany();
  await prisma.pollOption.deleteMany();
  await prisma.poll.deleteMany();
  await prisma.discussionReply.deleteMany();
  await prisma.discussion.deleteMany();
  await prisma.classified.deleteMany();
  await prisma.patrolLog.deleteMany();
  await prisma.patrolCheckpoint.deleteMany();
  await prisma.guardIncident.deleteMany();
  await prisma.payrollRecord.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.employeeAttendance.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.statutoryRemittance.deleteMany();
  await prisma.ticketComment.deleteMany();
  await prisma.helpdeskTicket.deleteMany();
  await prisma.housekeepingCompletion.deleteMany();
  await prisma.housekeepingTask.deleteMany();
  await prisma.gardeningTask.deleteMany();
  await prisma.wasteLog.deleteMany();
  await prisma.assetMaintenanceLog.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.facilityBooking.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.meterReading.deleteMany();
  await prisma.utilityMeter.deleteMany();
  await prisma.dGFuelLog.deleteMany();
  await prisma.billLineItem.deleteMany();
  await prisma.maintenanceBill.deleteMany();
  await prisma.visitorEntry.deleteMany();
  await prisma.dailyHelpAttendance.deleteMany();
  await prisma.dailyHelp.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.event.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.parkingSlot.deleteMany();
  await prisma.resident.deleteMany();
  await prisma.leaseInvoiceLineItem.deleteMany();
  await prisma.leaseInvoice.deleteMany();
  await prisma.fitOutDeposit.deleteMany();
  await prisma.lease.deleteMany();
  await prisma.tenantActivity.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.paymentMilestone.deleteMany();
  await prisma.costSheet.deleteMany();
  await prisma.bookingDocument.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.siteVisit.deleteMany();
  await prisma.leadActivity.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.channelPartner.deleteMany();
  await prisma.priceRevision.deleteMany();
  await prisma.unitLock.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.tower.deleteMany();
  await prisma.cAMReconciliation.deleteMany();
  await prisma.cAMActual.deleteMany();
  await prisma.cAMComponent.deleteMany();
  await prisma.escrowTransaction.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.debitCreditNote.deleteMany();
  await prisma.vendorInvoice.deleteMany();
  await prisma.materialIssue.deleteMany();
  await prisma.inventoryStock.deleteMany();
  await prisma.gRNItem.deleteMany();
  await prisma.goodsReceivedNote.deleteMany();
  await prisma.pOItem.deleteMany();
  await prisma.purchaseOrder.deleteMany();
  await prisma.pRItem.deleteMany();
  await prisma.purchaseRequisition.deleteMany();
  await prisma.rFQResponse.deleteMany();
  await prisma.requestForQuote.deleteMany();
  await prisma.rateContract.deleteMany();
  await prisma.material.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.rABillItem.deleteMany();
  await prisma.rABill.deleteMany();
  await prisma.workOrder.deleteMany();
  await prisma.contractor.deleteMany();
  await prisma.dPRPhoto.deleteMany();
  await prisma.dPREntry.deleteMany();
  await prisma.dailyProgressReport.deleteMany();
  await prisma.constructionPhoto.deleteMany();
  await prisma.constructionTask.deleteMany();
  await prisma.qualityInspection.deleteMany();
  await prisma.safetyIncident.deleteMany();
  await prisma.snag.deleteMany();
  await prisma.bOQItem.deleteMany();
  await prisma.drawing.deleteMany();
  await prisma.landOwner.deleteMany();
  await prisma.landParcel.deleteMany();
  await prisma.approvalApplication.deleteMany();
  await prisma.documentFile.deleteMany();
  await prisma.handoverChecklistItem.deleteMany();
  await prisma.handoverChecklist.deleteMany();
  await prisma.possessionLetter.deleteMany();
  await prisma.utilityConnection.deleteMany();
  await prisma.inspectionTemplateItem.deleteMany();
  await prisma.inspectionTemplate.deleteMany();
  await prisma.cashLedger.deleteMany();
  await prisma.pettyCashExpense.deleteMany();
  await prisma.pettyCashImprest.deleteMany();
  await prisma.cashAuditLog.deleteMany();
  await prisma.cashAccessGrant.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.sMSLog.deleteMany();
  await prisma.pushSubscription.deleteMany();
  await prisma.savedReport.deleteMany();
  await prisma.scheduledReport.deleteMany();
  await prisma.featureUsage.deleteMany();
  await prisma.subscriptionInvoice.deleteMany();
  await prisma.licenseKey.deleteMany();
  await prisma.paymentPlan.deleteMany();
  await prisma.paymentPlanTemplate.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  console.log('Cleared. Seeding Phoenix Palladium Mumbai...');

  // ═══════════════════════════════════════════
  // 1. ORGANIZATION
  // ═══════════════════════════════════════════
  const org = await prisma.organization.create({
    data: {
      name: 'The Phoenix Malls Limited',
      slug: 'phoenix-malls',
      gstin: '27AABCP4200A1Z5',
      pan: 'AABCP4200A',
      address: '462, Senapati Bapat Marg, Lower Parel, Mumbai 400013',
      city: 'Mumbai',
      state: 'Maharashtra',
      phone: '+912224964307',
      email: 'info@thephoenixmalls.com',
      website: 'https://www.thephoenixmalls.com',
      plan: 'ENTERPRISE',
      subscriptionStatus: 'ACTIVE',
      maxUnits: 500,
      maxProjects: 10,
      maxUsers: 50,
      unitCount: 25,
      monthlyRate: P(25000),
    },
  });

  // ═══════════════════════════════════════════
  // 2. USERS
  // ═══════════════════════════════════════════
  const pw = await bcrypt.hash('Phoenix@2026', 10);
  const roles: Array<{ email: string; name: string; role: string }> = [
    { email: 'atul.ruia@phoenixmalls.com', name: 'Atul Ruia', role: 'ORG_ADMIN' },
    { email: 'shishir.desai@phoenixmalls.com', name: 'Shishir Desai', role: 'PROJECT_MANAGER' },
    { email: 'rajiv.mangla@phoenixmalls.com', name: 'Rajiv Mangla', role: 'SALES_HEAD' },
    { email: 'priya.sharma@phoenixmalls.com', name: 'Priya Sharma', role: 'SALES_EXEC' },
    { email: 'vikram.mehta@phoenixmalls.com', name: 'Vikram Mehta', role: 'FINANCE_MANAGER' },
    { email: 'neha.patil@phoenixmalls.com', name: 'Neha Patil', role: 'FINANCE_EXEC' },
    { email: 'arun.iyer@phoenixmalls.com', name: 'Arun Iyer', role: 'SITE_ENGINEER' },
    { email: 'kavita.nair@phoenixmalls.com', name: 'Kavita Nair', role: 'COMMUNITY_MANAGER' },
    { email: 'suresh.pillai@phoenixmalls.com', name: 'Suresh Pillai', role: 'FACILITY_MANAGER' },
    { email: 'dinesh.kumar@phoenixmalls.com', name: 'Dinesh Kumar', role: 'STORE_MANAGER' },
    { email: 'ramesh.guard@phoenixmalls.com', name: 'Ramesh Yadav', role: 'SECURITY_GUARD' },
    { email: 'naresh.tech@phoenixmalls.com', name: 'Naresh Babu', role: 'TECHNICIAN' },
    { email: 'meera.hr@phoenixmalls.com', name: 'Meera Reddy', role: 'COMMUNITY_MANAGER' },
    { email: 'admin@phoenixmalls.com', name: 'System Admin', role: 'SUPER_ADMIN' },
  ];

  const users: Array<{ id: string; email: string; name: string; role: string }> = [];
  for (const r of roles) {
    const u = await prisma.user.create({
      data: { email: r.email, name: r.name, passwordHash: pw, role: r.role as never, orgId: org.id, isActive: true },
    });
    users.push({ id: u.id, email: u.email, name: u.name, role: r.role });
  }

  const [admin, pm, salesHead, salesExec, finMgr, finExec, siteEng, commMgr, facMgr, storeMgr, guard, tech, hrMgr, superAdmin] = users;

  // ═══════════════════════════════════════════
  // 3. PROJECT
  // ═══════════════════════════════════════════
  const project = await prisma.project.create({
    data: {
      name: 'Phoenix Palladium Mumbai',
      slug: 'phoenix-palladium-mumbai',
      type: 'COMMERCIAL',
      status: 'COMPLETED',
      orgId: org.id,
      address: '462 Senapati Bapat Marg, Lower Parel',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400013',
      totalArea: 770000,
      totalLeasableArea: 550000,
      totalUnits: 25,
      gstRate: 18.0,
      projectStartDate: new Date('2005-06-01'),
      completionDate: new Date('2007-11-15'),
    },
  });
  const pid = project.id;

  // ═══════════════════════════════════════════
  // 4. TOWERS (4 zones)
  // ═══════════════════════════════════════════
  const towerData = [
    { name: 'Palladium Court', floors: 4, unitsPerFloor: 2 },
    { name: 'Skyzone', floors: 3, unitsPerFloor: 2 },
    { name: 'Grand Galleria', floors: 4, unitsPerFloor: 2 },
    { name: 'High Street', floors: 3, unitsPerFloor: 2 },
  ];
  const towers = await Promise.all(towerData.map(t => prisma.tower.create({ data: { projectId: pid, ...t } })));

  // ═══════════════════════════════════════════
  // 5. UNITS (25 commercial units)
  // ═══════════════════════════════════════════
  const unitSpecs = [
    { ti: 0, num: 'PC-G01', floor: 0, area: 1500, type: 'SHOWROOM', status: 'LEASED', face: 'NORTH' },
    { ti: 0, num: 'PC-G02', floor: 0, area: 1200, type: 'SHOWROOM', status: 'LEASED', face: 'SOUTH' },
    { ti: 0, num: 'PC-G03', floor: 0, area: 800, type: 'SHOP', status: 'LEASED', face: 'EAST' },
    { ti: 0, num: 'PC-G04', floor: 0, area: 1000, type: 'SHOP', status: 'LEASED', face: 'WEST' },
    { ti: 0, num: 'PC-101', floor: 1, area: 1800, type: 'SHOWROOM', status: 'LEASED', face: 'NORTH' },
    { ti: 0, num: 'PC-102', floor: 1, area: 1500, type: 'SHOWROOM', status: 'LEASED', face: 'SOUTH' },
    { ti: 0, num: 'PC-201', floor: 2, area: 2000, type: 'SHOWROOM', status: 'AVAILABLE', face: 'EAST' },
    { ti: 0, num: 'PC-202', floor: 2, area: 1200, type: 'SHOP', status: 'LEASED', face: 'WEST' },
    { ti: 1, num: 'SK-G01', floor: 0, area: 1500, type: 'SHOP', status: 'LEASED', face: 'NORTH' },
    { ti: 1, num: 'SK-G02', floor: 0, area: 1800, type: 'SHOP', status: 'LEASED', face: 'SOUTH' },
    { ti: 1, num: 'SK-G03', floor: 0, area: 2500, type: 'SHOWROOM', status: 'LEASED', face: 'EAST' },
    { ti: 1, num: 'SK-101', floor: 1, area: 1200, type: 'SHOP', status: 'BLOCKED', face: 'WEST' },
    { ti: 1, num: 'SK-102', floor: 1, area: 1500, type: 'SHOP', status: 'LEASED', face: 'NORTH' },
    { ti: 1, num: 'SK-201', floor: 2, area: 5000, type: 'SHOWROOM', status: 'LEASED', face: 'SOUTH' },
    { ti: 2, num: 'GG-G01', floor: 0, area: 800, type: 'FOOD_COURT', status: 'LEASED', face: 'EAST' },
    { ti: 2, num: 'GG-G02', floor: 0, area: 600, type: 'FOOD_COURT', status: 'LEASED', face: 'WEST' },
    { ti: 2, num: 'GG-G03', floor: 0, area: 1200, type: 'FOOD_COURT', status: 'LEASED', face: 'NORTH' },
    { ti: 2, num: 'GG-101', floor: 1, area: 1000, type: 'SHOP', status: 'LEASED', face: 'SOUTH' },
    { ti: 2, num: 'GG-102', floor: 1, area: 1500, type: 'SHOWROOM', status: 'LEASED', face: 'EAST' },
    { ti: 2, num: 'GG-103', floor: 1, area: 2500, type: 'SHOWROOM', status: 'AVAILABLE', face: 'WEST' },
    { ti: 2, num: 'GG-201', floor: 2, area: 8000, type: 'SHOWROOM', status: 'LEASED', face: 'NORTH' },
    { ti: 3, num: 'HS-G01', floor: 0, area: 3000, type: 'SHOWROOM', status: 'LEASED', face: 'SOUTH' },
    { ti: 3, num: 'HS-G02', floor: 0, area: 2000, type: 'SHOWROOM', status: 'LEASED', face: 'EAST' },
    { ti: 3, num: 'HS-101', floor: 1, area: 1500, type: 'SHOP', status: 'BLOCKED', face: 'WEST' },
    { ti: 3, num: 'HS-102', floor: 1, area: 1200, type: 'SHOP', status: 'AVAILABLE', face: 'NORTH' },
  ];

  const units: Array<{ id: string; unitNumber: string; superArea: number | null; status: string }> = [];
  for (const s of unitSpecs) {
    const baseRate = 45000;
    const u = await prisma.unit.create({
      data: {
        towerId: towers[s.ti].id,
        unitNumber: s.num,
        floor: s.floor,
        superArea: s.area,
        carpetArea: Math.floor(s.area * 0.7),
        unitType: s.type as never,
        facing: s.face as never,
        basePrice: BigInt(baseRate * s.area),
        currentPrice: BigInt(baseRate * s.area),
        leaseRate: BigInt(baseRate),
        camRate: BigInt(10000),
        status: s.status as never,
      },
    });
    units.push({ id: u.id, unitNumber: u.unitNumber, superArea: u.superArea, status: s.status });
  }

  const leasedUnits = units.filter(u => u.status === 'LEASED');

  // ═══════════════════════════════════════════
  // 6. CHANNEL PARTNERS
  // ═══════════════════════════════════════════
  const cpData = [
    { name: 'CBRE India', companyName: 'CBRE South Asia Pvt Ltd', phone: '+919820011111', email: 'anand@cbreindia.com', commissionPercent: 2.0 },
    { name: 'JLL India', companyName: 'Jones Lang LaSalle', phone: '+919820022222', email: 'meenakshi@jll.com', commissionPercent: 1.5 },
    { name: 'Cushman & Wakefield', companyName: 'C&W India', phone: '+919820033333', email: 'rohit@cushwake.com', commissionPercent: 2.0 },
    { name: 'Knight Frank', companyName: 'Knight Frank India', phone: '+919820044444', email: 'deepa@knightfrank.com', commissionPercent: 1.8 },
    { name: 'Colliers India', companyName: 'Colliers International', phone: '+919820055555', email: 'sanjay@colliers.com', commissionPercent: 2.0 },
  ];
  const cps = await Promise.all(cpData.map(c => prisma.channelPartner.create({ data: { ...c, orgId: org.id } })));

  // ═══════════════════════════════════════════
  // 7. LEADS (30)
  // ═══════════════════════════════════════════
  const leadData: Array<{ name: string; contact: string; phone: string; email: string; status: string; source: string; budget: number }> = [
    { name: 'Zara India Pvt Ltd', contact: 'Nikhil Shah', phone: '+919820010001', email: 'nikhil@zara.in', status: 'NEGOTIATION', source: 'REFERRAL', budget: 5000000 },
    { name: 'H&M India', contact: 'Amit Patel', phone: '+919820010002', email: 'amit@hm.in', status: 'SITE_VISIT_DONE', source: 'WALK_IN', budget: 6000000 },
    { name: 'Decathlon Sports', contact: 'Rajiv Menon', phone: '+919820010003', email: 'rajiv@decathlon.in', status: 'NEW', source: 'NINETY_NINE_ACRES', budget: 8000000 },
    { name: 'Croma Electronics', contact: 'Vikram Roy', phone: '+919820010004', email: 'vikram@croma.com', status: 'CONTACTED', source: 'GOOGLE_ADS', budget: 6000000 },
    { name: 'Marks & Spencer', contact: 'Aditi Kapoor', phone: '+919820010005', email: 'aditi@ms.in', status: 'CONVERTED', source: 'REFERRAL', budget: 5500000 },
    { name: 'IKEA India', contact: 'Nordic Team', phone: '+919820010006', email: 'info@ikea.in', status: 'NEW', source: 'COLD_CALL', budget: 12000000 },
    { name: 'Lifestyle Intl', contact: 'Raj Verma', phone: '+919820010007', email: 'raj@lifestyle.in', status: 'NEGOTIATION', source: 'REFERRAL', budget: 10000000 },
    { name: 'Bata India', contact: 'Sanjay Iyer', phone: '+919820010008', email: 'sanjay@bata.in', status: 'CONTACTED', source: 'JUST_DIAL', budget: 1800000 },
    { name: 'Puma India', contact: 'Abhishek Ganguly', phone: '+919820010009', email: 'abhishek@puma.in', status: 'SITE_VISIT_DONE', source: 'REFERRAL', budget: 2500000 },
    { name: 'Reliance Trends', contact: 'Priya Desai', phone: '+919820010010', email: 'priya@reliancetrends.in', status: 'SITE_VISIT_SCHEDULED', source: 'WALK_IN', budget: 7000000 },
    { name: 'Tanishq (Titan)', contact: 'Ramesh Nair', phone: '+919820010011', email: 'ramesh@tanishq.in', status: 'NEW', source: 'COLD_CALL', budget: 4000000 },
    { name: 'Fabindia', contact: 'William Bissell', phone: '+919820010012', email: 'william@fabindia.com', status: 'SITE_VISIT_SCHEDULED', source: 'FACEBOOK', budget: 2800000 },
    { name: 'KFC India', contact: 'Rajeev Kumar', phone: '+919820010013', email: 'rajeev@kfc.in', status: 'BOOKING_INITIATED', source: 'WALK_IN', budget: 1200000 },
    { name: 'Starbucks India', contact: 'Sushant Dash', phone: '+919820010014', email: 'sushant@starbucks.in', status: 'CONVERTED', source: 'REFERRAL', budget: 2500000 },
    { name: 'Mango Fashion', contact: 'Isabela Cruz', phone: '+919820010015', email: 'isabela@mango.com', status: 'CONTACTED', source: 'NEWSPAPER', budget: 3500000 },
    { name: 'Sephora India', contact: 'Nidhi Kapoor', phone: '+919820010016', email: 'nidhi@sephora.in', status: 'SITE_VISIT_DONE', source: 'GOOGLE_ADS', budget: 4000000 },
    { name: 'Miniso India', contact: 'Chen Yu', phone: '+919820010017', email: 'chen@miniso.in', status: 'NEGOTIATION', source: 'WALK_IN', budget: 1500000 },
    { name: 'Chilis Grill', contact: 'Anand Mehra', phone: '+919820010018', email: 'anand@chilis.in', status: 'NEW', source: 'COLD_CALL', budget: 2000000 },
    { name: 'The Body Shop', contact: 'Sara James', phone: '+919820010019', email: 'sara@bodyshop.in', status: 'CONTACTED', source: 'REFERRAL', budget: 1800000 },
    { name: 'Lenskart', contact: 'Peyush Bansal', phone: '+919820010020', email: 'peyush@lenskart.com', status: 'SITE_VISIT_SCHEDULED', source: 'JUST_DIAL', budget: 2000000 },
    { name: 'Jockey India', contact: 'Ashutosh Shah', phone: '+919820010021', email: 'ashutosh@jockey.in', status: 'NEW', source: 'SMS_CAMPAIGN', budget: 1500000 },
    { name: 'Titan Eye Plus', contact: 'Vinay Shetty', phone: '+919820010022', email: 'vinay@titan.in', status: 'CONTACTED', source: 'WALK_IN', budget: 1800000 },
    { name: 'Raymond Ltd', contact: 'Gautam Hari', phone: '+919820010023', email: 'gautam@raymond.in', status: 'SITE_VISIT_DONE', source: 'REFERRAL', budget: 3500000 },
    { name: 'Allen Solly', contact: 'Prashant Jain', phone: '+919820010024', email: 'prashant@allensolly.in', status: 'NEGOTIATION', source: 'FACEBOOK', budget: 2500000 },
    { name: 'PVR INOX', contact: 'Ajay Bijli', phone: '+919820010025', email: 'ajay@pvrinox.in', status: 'BOOKING_INITIATED', source: 'REFERRAL', budget: 15000000 },
    { name: 'Nykaa Retail', contact: 'Falguni Nayar', phone: '+919820010026', email: 'falguni@nykaa.com', status: 'SITE_VISIT_DONE', source: 'GOOGLE_ADS', budget: 2000000 },
    { name: 'Cinepolis', contact: 'Diego Ramirez', phone: '+919820010027', email: 'diego@cinepolis.in', status: 'NEGOTIATION', source: 'REFERRAL', budget: 10000000 },
    { name: 'Haldirams', contact: 'Manohar Agarwal', phone: '+919820010028', email: 'manohar@haldirams.com', status: 'CONVERTED', source: 'WALK_IN', budget: 2000000 },
    { name: 'Tommy Hilfiger', contact: 'Arvind Sharma', phone: '+919820010029', email: 'arvind@tommy.in', status: 'NEW', source: 'COLD_CALL', budget: 5000000 },
    { name: 'Calvin Klein', contact: 'Rohan Mehta', phone: '+919820010030', email: 'rohan@ck.in', status: 'CONTACTED', source: 'NEWSPAPER', budget: 4500000 },
  ];

  const leads: Array<{ id: string; name: string; phone: string }> = [];
  for (let i = 0; i < leadData.length; i++) {
    const ld = leadData[i];
    const lead = await prisma.lead.create({
      data: {
        name: ld.name,
        email: ld.email,
        phone: ld.phone,
        source: ld.source as never,
        status: ld.status as never,
        projectId: pid,
        assignedToId: salesExec.id,
        createdById: salesHead.id,
        channelPartnerId: i < 5 ? cps[i % cps.length].id : undefined,
        budget: P(ld.budget),
        score: 50 + (i % 40),
        nextFollowUp: daysAgo(-1 - i),
      },
    });
    leads.push({ id: lead.id, name: ld.name, phone: ld.phone });

    const actTypes: Array<'CALL' | 'EMAIL' | 'WHATSAPP' | 'NOTE' | 'SITE_VISIT'> = ['CALL', 'EMAIL', 'WHATSAPP', 'NOTE', 'SITE_VISIT'];
    for (let a = 0; a < 3 + (i % 3); a++) {
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          type: actTypes[a % actTypes.length],
          title: `${actTypes[a % actTypes.length]} — Day ${a + 1}`,
          body: `Follow-up with ${ld.contact} about space requirement`,
          createdById: salesExec.id,
          createdAt: daysAgo(a + 1),
        },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 8. SITE VISITS (20)
  // ═══════════════════════════════════════════
  for (let i = 0; i < 20; i++) {
    await prisma.siteVisit.create({
      data: {
        leadId: leads[i].id,
        scheduledAt: daysAgo(i * 2),
        conductedById: salesExec.id,
        status: i < 15 ? 'COMPLETED' : 'SCHEDULED',
        feedback: 'Client interested in the space and mall footfall',
        rating: 4 + (i % 2),
        preferredUnits: units[i % units.length].unitNumber,
      },
    });
  }

  // ═══════════════════════════════════════════
  // 9. BOOKINGS (5)
  // ═══════════════════════════════════════════
  const bookingStatuses: Array<'TOKEN_PAID' | 'AGREEMENT_SIGNED' | 'REGISTERED' | 'INITIATED' | 'LOAN_APPLIED'> = ['TOKEN_PAID', 'AGREEMENT_SIGNED', 'REGISTERED', 'INITIATED', 'LOAN_APPLIED'];
  const bookings: string[] = [];
  for (let i = 0; i < 5; i++) {
    const val = P(5000000 + i * 500000);
    const gst = P(900000);
    const b = await prisma.booking.create({
      data: {
        bookingNumber: `BK-2026-${String(i + 1).padStart(4, '0')}`,
        leadId: leads[i].id,
        unitId: units[i].id,
        projectId: pid,
        createdById: salesExec.id,
        status: bookingStatuses[i],
        customerName: leadData[i].contact,
        customerPhone: leadData[i].phone,
        customerEmail: leadData[i].email,
        agreementValue: val,
        stampDuty: P(250000),
        registrationFee: P(50000),
        gstAmount: gst,
        totalValue: val + gst + P(300000),
      },
    });
    bookings.push(b.id);

    const ms = await prisma.paymentMilestone.create({
      data: { bookingId: b.id, name: 'Token Amount', amount: P(500000), dueDate: daysAgo(10 - i), status: i < 3 ? 'PAID' : 'DUE', paidAmount: i < 3 ? P(500000) : BigInt(0) },
    });

    if (i < 3) {
      await prisma.payment.create({
        data: {
          bookingId: b.id,
          milestoneId: ms.id,
          amount: P(500000),
          method: 'BANK_TRANSFER',
          status: 'SUCCESS',
          paymentDate: daysAgo(8 - i),
          reference: `NEFT${2026}${String(i + 1).padStart(6, '0')}`,
          receiptNumber: `RCP-2026-${String(i + 1).padStart(4, '0')}`,
        },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 10. TENANTS (25 real brands)
  // ═══════════════════════════════════════════
  const tenantBrands = [
    { company: 'Gucci India', person: 'Marco Bizzarri', gstin: '27AABCG1111A1Z5', pan: 'AABCG1111A' },
    { company: 'Louis Vuitton', person: 'Arnaud Vidal', gstin: '27AABCL2222B1Z3', pan: 'AABCL2222B' },
    { company: 'Zara India Pvt Ltd', person: 'Nikhil Shah', gstin: '27AABCZ3333C1Z1', pan: 'AABCZ3333C' },
    { company: 'H&M India', person: 'Amit Patel', gstin: '27AABCH4444D1Z9', pan: 'AABCH4444D' },
    { company: 'Swarovski India', person: 'Priya Mehra', gstin: '27AABCS5555E1Z7', pan: 'AABCS5555E' },
    { company: 'PVR INOX', person: 'Ajay Bijli', gstin: '27AABCP6666F1Z5', pan: 'AABCP6666F' },
    { company: 'Tata Starbucks', person: 'Sushant Dash', gstin: '27AABCS7777G1Z3', pan: 'AABCS7777G' },
    { company: "McDonald's India", person: 'Rajeev Ranjan', gstin: '27AABCM8888H1Z1', pan: 'AABCM8888H' },
    { company: 'Nykaa Retail', person: 'Falguni Nayar', gstin: '27AABCN9999I1Z9', pan: 'AABCN9999I' },
    { company: 'Apple Premium Reseller', person: 'Ashwin Damera', gstin: '27AABCA1010J1Z7', pan: 'AABCA1010J' },
    { company: 'Jimmy Choo', person: 'Sandra Choi Rep', gstin: '27AABCJ1111K1Z5', pan: 'AABCJ1111K' },
    { company: 'Diesel India', person: 'Renzo Rosso Rep', gstin: '27AABCD1212L1Z3', pan: 'AABCD1212L' },
    { company: 'Burberry India', person: 'Aditi Kapoor', gstin: '27AABCB1313M1Z1', pan: 'AABCB1313M' },
    { company: 'Steve Madden', person: 'Vikrant Sood', gstin: '27AABCS1414N1Z9', pan: 'AABCS1414N' },
    { company: 'Anita Dongre', person: 'Anita Dongre', gstin: '27AABCA1515O1Z7', pan: 'AABCA1515O' },
    { company: 'Good Earth', person: 'Simran Lal', gstin: '27AABCG1616P1Z5', pan: 'AABCG1616P' },
    { company: 'Forest Essentials', person: 'Mira Kulkarni', gstin: '27AABCF1717Q1Z3', pan: 'AABCF1717Q' },
    { company: 'FabIndia', person: 'William Bissell', gstin: '27AABCF1818R1Z1', pan: 'AABCF1818R' },
    { company: 'Foodhall', person: 'Avni Biyani', gstin: '27AABCF1919S1Z9', pan: 'AABCF1919S' },
    { company: 'Blue Tokai Coffee', person: 'Matt Chitharanjan', gstin: '27AABCB2020T1Z7', pan: 'AABCB2020T' },
    { company: 'Mainland China', person: 'Anjan Chatterjee', gstin: '27AABCM2121U1Z5', pan: 'AABCM2121U' },
    { company: 'Shoppers Stop', person: 'Venu Nair', gstin: '27AABCS2222V1Z3', pan: 'AABCS2222V' },
    { company: 'Miniso India', person: 'Chen Yu', gstin: '27AABCM2323W1Z1', pan: 'AABCM2323W' },
    { company: 'Lenskart', person: 'Peyush Bansal', gstin: '27AABCL2424X1Z9', pan: 'AABCL2424X' },
    { company: 'Hamleys India', person: 'Sumeet Yadav', gstin: '27AABCH2525Y1Z7', pan: 'AABCH2525Y' },
  ];

  const tenants: Array<{ id: string }> = [];
  for (let i = 0; i < tenantBrands.length; i++) {
    const tb = tenantBrands[i];
    const t = await prisma.tenant.create({
      data: {
        companyName: tb.company,
        contactPerson: tb.person,
        gstin: tb.gstin,
        pan: tb.pan,
        phone: `+91982005${String(i + 10).padStart(4, '0')}`,
        email: `${tb.company.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10)}@pm.com`,
        projectId: pid,
      },
    });
    tenants.push({ id: t.id });
  }

  // ═══════════════════════════════════════════
  // 11. LEASES (20 active leases)
  // ═══════════════════════════════════════════
  const leaseCount = Math.min(tenants.length, leasedUnits.length);
  const leases: Array<{ id: string; monthlyRent: bigint; camCharge: bigint }> = [];
  for (let i = 0; i < leaseCount; i++) {
    const area = leasedUnits[i].superArea || 1000;
    const rent = BigInt(area * 45000);
    const cam = BigInt(area * 10000);
    const l = await prisma.lease.create({
      data: {
        leaseNumber: `LSE-${String(i + 1).padStart(4, '0')}`,
        tenantId: tenants[i].id,
        unitId: leasedUnits[i].id,
        projectId: pid,
        startDate: new Date('2023-01-01'),
        endDate: new Date('2028-01-01'),
        monthlyRent: rent,
        camCharge: cam,
        securityDeposit: rent * BigInt(6),
        escalationPercent: 10,
        escalationFreqMonths: 12,
        lockInMonths: 36,
        noticePeriodDays: 180,
        status: i < 18 ? 'ACTIVE' : 'RENEWED',
      },
    });
    leases.push({ id: l.id, monthlyRent: rent, camCharge: cam });
  }

  // ═══════════════════════════════════════════
  // 12. LEASE INVOICES (60 — 20 tenants × 3 months)
  // ═══════════════════════════════════════════
  const invMonths = [{ m: 1, y: 2026 }, { m: 2, y: 2026 }, { m: 3, y: 2026 }];
  for (const mo of invMonths) {
    for (let i = 0; i < leases.length; i++) {
      const lease = leases[i];
      const rent = Number(lease.monthlyRent);
      const cam = Number(lease.camCharge);
      const gstR = Math.floor(rent * 0.18);
      const gstC = Math.floor(cam * 0.18);
      const tds = Math.floor(rent * 0.10);
      const net = rent + cam + gstR + gstC - tds;
      const isPaid = Math.random() > 0.25;
      const inv = await prisma.leaseInvoice.create({
        data: {
          invoiceNumber: `INV-${mo.y}-${String(mo.m).padStart(2, '0')}-${String(i + 1).padStart(4, '0')}`,
          leaseId: lease.id,
          tenantId: tenants[i].id,
          month: mo.m,
          year: mo.y,
          rentAmount: BigInt(rent),
          camAmount: BigInt(cam),
          subtotal: BigInt(rent + cam),
          gstOnRent: BigInt(gstR),
          gstOnCam: BigInt(gstC),
          totalGst: BigInt(gstR + gstC),
          tdsDeducted: BigInt(tds),
          netPayable: BigInt(net),
          dueDate: new Date(`${mo.y}-${String(mo.m).padStart(2, '0')}-15`),
          status: isPaid ? 'PAID' : (Math.random() > 0.5 ? 'OVERDUE' : 'PARTIALLY_PAID'),
          paidAmount: isPaid ? BigInt(net) : BigInt(Math.floor(net * 0.6)),
          paidAt: isPaid ? daysAgo(10 + i) : undefined,
        },
      });
      const lines = [
        { category: 'RENT', description: 'Base Rent', amount: BigInt(rent) },
        { category: 'CAM', description: 'CAM - Security', amount: BigInt(Math.floor(cam * 0.22)) },
        { category: 'CAM', description: 'CAM - Housekeeping', amount: BigInt(Math.floor(cam * 0.14)) },
        { category: 'CAM', description: 'CAM - Common Electricity', amount: BigInt(Math.floor(cam * 0.17)) },
        { category: 'TAX', description: 'GST on Rent (18%)', amount: BigInt(gstR) },
        { category: 'TAX', description: 'GST on CAM (18%)', amount: BigInt(gstC) },
        { category: 'TDS', description: 'TDS Deduction (10%)', amount: BigInt(-tds) },
      ];
      for (const li of lines) {
        await prisma.leaseInvoiceLineItem.create({ data: { invoiceId: inv.id, ...li } });
      }
    }
  }
  console.log('Created leasing data.');

  // ═══════════════════════════════════════════
  // 13. RESIDENTS (20) + VEHICLES
  // ═══════════════════════════════════════════
  const residents: Array<{ id: string; unitId: string }> = [];
  for (let i = 0; i < Math.min(20, leasedUnits.length); i++) {
    const r = await prisma.resident.create({
      data: {
        name: tenantBrands[i].person,
        email: `resident${i + 1}@pm.com`,
        phone: `+91982006${String(i + 10).padStart(4, '0')}`,
        unitId: leasedUnits[i].id,
        projectId: pid,
        type: 'TENANT',
        moveInDate: new Date('2023-02-01'),
        isActive: true,
      },
    });
    residents.push({ id: r.id, unitId: leasedUnits[i].id });
    await prisma.vehicle.create({
      data: { residentId: r.id, type: 'FOUR_WHEELER', number: `MH01${String.fromCharCode(65 + (i % 26))}${String(1000 + i)}`, make: ['Toyota', 'Honda', 'BMW', 'Audi', 'Mercedes'][i % 5] },
    });
  }

  // ═══════════════════════════════════════════
  // 14. VISITORS (50)
  // ═══════════════════════════════════════════
  const purposes: Array<'GUEST' | 'DELIVERY' | 'SERVICE' | 'CAB' | 'FOOD_DELIVERY' | 'COURIER' | 'AGENT'> = ['GUEST', 'DELIVERY', 'SERVICE', 'CAB', 'FOOD_DELIVERY', 'COURIER', 'AGENT'];
  for (let i = 0; i < 50; i++) {
    const checkedIn = i < 40;
    const checkedOut = i < 30;
    await prisma.visitorEntry.create({
      data: {
        projectId: pid,
        residentId: residents[i % residents.length].id,
        visitorName: `Visitor ${i + 1}`,
        visitorPhone: `+91900010${String(i).padStart(4, '0')}`,
        purpose: purposes[i % purposes.length],
        status: checkedOut ? 'CHECKED_OUT' : (checkedIn ? 'CHECKED_IN' : 'EXPECTED'),
        checkIn: checkedIn ? hoursAgo(i * 2 + 1) : undefined,
        checkOut: checkedOut ? hoursAgo(i * 2) : undefined,
        gateNumber: `Gate ${(i % 3) + 1}`,
      },
    });
  }

  // ═══════════════════════════════════════════
  // 15. NOTICES (10)
  // ═══════════════════════════════════════════
  const noticeData: Array<{ title: string; body: string; type: string; priority: string }> = [
    { title: 'Annual fire drill — 20th April 2026', body: 'All tenants must participate in the mandatory fire drill.', type: 'EMERGENCY', priority: 'HIGH' },
    { title: 'Escalator maintenance — Level 2 East Wing', body: 'Escalator 4 will be under maintenance from 9 AM to 5 PM.', type: 'MAINTENANCE', priority: 'MEDIUM' },
    { title: 'Diwali decoration vendor setup begins 15th Oct', body: 'Vendors will begin setup in the atrium area.', type: 'EVENT', priority: 'LOW' },
    { title: 'Parking tariff revision effective 1st May 2026', body: 'New parking rates applicable from May 1st.', type: 'GENERAL', priority: 'HIGH' },
    { title: 'Water supply interruption — Sunday 6 AM to 12 PM', body: 'Planned maintenance on water supply system.', type: 'MAINTENANCE', priority: 'URGENT' },
    { title: 'New CCTV cameras — Basement B2 & B3', body: 'Installation of 12 new cameras.', type: 'GENERAL', priority: 'MEDIUM' },
    { title: 'Monthly pest control — April schedule', body: 'Pest control to be carried out in all common areas.', type: 'MAINTENANCE', priority: 'LOW' },
    { title: 'Summer carnival event — brands to confirm', body: 'All brands to confirm participation by April 10.', type: 'EVENT', priority: 'MEDIUM' },
    { title: 'GHMC property tax deadline — 30th April', body: 'Property tax payment due.', type: 'FINANCIAL', priority: 'HIGH' },
    { title: 'Emergency exit signage replacement', body: 'All floors will get updated emergency exit signage.', type: 'GENERAL', priority: 'MEDIUM' },
  ];
  for (const n of noticeData) {
    await prisma.notice.create({ data: { projectId: pid, title: n.title, body: n.body, type: n.type as never, priority: n.priority as never, createdById: commMgr.id } });
  }

  // ═══════════════════════════════════════════
  // 16. POLLS (3)
  // ═══════════════════════════════════════════
  const pollQuestions = [
    { q: 'Preferred timing for annual maintenance shutdown?', opts: ['Weekday', 'Weekend', 'Public Holiday'] },
    { q: 'Should we add EV charging stations in B3?', opts: ['Yes', 'No', 'Need more info'] },
    { q: 'Food court hours extension to 11 PM?', opts: ['Support', 'Against', 'Neutral'] },
  ];
  for (const pq of pollQuestions) {
    const poll = await prisma.poll.create({ data: { projectId: pid, question: pq.q, createdById: commMgr.id, isActive: true, endsAt: daysAgo(-30) } });
    const opts: string[] = [];
    for (const txt of pq.opts) {
      const o = await prisma.pollOption.create({ data: { pollId: poll.id, text: txt, voteCount: 0 } });
      opts.push(o.id);
    }
    for (let vi = 0; vi < Math.min(3, residents.length); vi++) {
      const optIdx = vi % opts.length;
      await prisma.pollVote.create({ data: { pollId: poll.id, optionId: opts[optIdx], residentId: residents[vi].id, unitId: residents[vi].unitId } });
      await prisma.pollOption.update({ where: { id: opts[optIdx] }, data: { voteCount: { increment: 1 } } });
    }
  }

  // ═══════════════════════════════════════════
  // 17. EVENTS (5)
  // ═══════════════════════════════════════════
  const events = [
    { title: 'Summer Carnival 2026', location: 'Mall Atrium', start: daysAgo(-22), end: daysAgo(-7), fee: 0, max: 500 },
    { title: 'Phoenix Fashion Week', location: 'Palladium Court', start: daysAgo(-60), end: daysAgo(-57), fee: 200000, max: 200 },
    { title: 'Diwali Mela', location: 'Grand Galleria', start: daysAgo(-200), end: daysAgo(-195), fee: 0, max: 1000 },
    { title: 'Christmas Winter Wonderland', location: 'Entire Mall', start: daysAgo(-105), end: daysAgo(-90), fee: 0, max: 2000 },
    { title: 'Republic Day Cultural Programme', location: 'Atrium', start: daysAgo(-72), end: daysAgo(-72), fee: 0, max: 300 },
  ];
  for (const ev of events) {
    await prisma.event.create({ data: { projectId: pid, title: ev.title, location: ev.location, startDate: ev.start, endDate: ev.end, fee: P(ev.fee), maxParticipants: ev.max, createdById: commMgr.id } });
  }

  // ═══════════════════════════════════════════
  // 18. DISCUSSIONS (5)
  // ═══════════════════════════════════════════
  const discData = [
    { title: 'Parking congestion during weekends', body: 'Weekends are terrible for parking. Can we have valet on Sat/Sun?', cat: 'COMPLAINT' },
    { title: 'Request for additional restrooms on Level 3', body: 'Level 3 only has 2 restrooms for the entire food court area.', cat: 'SUGGESTION' },
    { title: 'Wi-Fi coverage issues in Skyzone', body: 'The Wi-Fi is very patchy in the Skyzone area.', cat: 'COMPLAINT' },
    { title: 'Loading bay timing conflicts', body: 'Multiple tenants have overlapping delivery schedules.', cat: 'GENERAL' },
    { title: 'Dedicated delivery riders area', body: 'Suggest a waiting area for Swiggy/Zomato riders.', cat: 'SUGGESTION' },
  ];
  for (const d of discData) {
    const disc = await prisma.discussion.create({ data: { title: d.title, body: d.body, category: d.cat as never, authorId: commMgr.id, projectId: pid } });
    await prisma.discussionReply.create({ data: { discussionId: disc.id, body: 'Thanks for raising this. We will look into it.', authorId: facMgr.id } });
    await prisma.discussionReply.create({ data: { discussionId: disc.id, body: 'I agree, this is an important issue.', authorId: admin.id } });
  }

  // ═══════════════════════════════════════════
  // 19. CLASSIFIEDS (5)
  // ═══════════════════════════════════════════
  const classData = [
    { title: 'Display racks for sale — 10 units', desc: 'Shoppers Stop closing section. Good condition.', price: 500000, cat: 'FURNITURE' },
    { title: 'Interior designer needed for store renovation', desc: 'Steve Madden looking for interior renovation.', price: 0, cat: 'SERVICES' },
    { title: 'AC units surplus — 3 x 2-ton Daikin', desc: 'Zara store refit, selling 3 split ACs.', price: 4500000, cat: 'ELECTRONICS' },
    { title: 'Part-time staff needed for weekend rush', desc: 'Blue Tokai needs baristas.', price: 0, cat: 'SERVICES' },
    { title: 'LED signage — selling static boards', desc: 'Lenskart moving to digital signage.', price: 1500000, cat: 'ELECTRONICS' },
  ];
  for (const c of classData) {
    await prisma.classified.create({
      data: { title: c.title, description: c.desc, price: P(c.price), category: c.cat as never, sellerId: commMgr.id, projectId: pid },
    });
  }

  // ═══════════════════════════════════════════
  // 20. BROADCASTS (3)
  // ═══════════════════════════════════════════
  for (let i = 0; i < 3; i++) {
    await prisma.broadcast.create({
      data: { projectId: pid, authorId: admin.id, title: `Announcement ${i + 1}`, body: `Important update for all tenants - item ${i + 1}.`, isPinned: i === 0 },
    });
  }

  // ═══════════════════════════════════════════
  // 21. PARKING SLOTS (30)
  // ═══════════════════════════════════════════
  for (let i = 0; i < 30; i++) {
    await prisma.parkingSlot.create({
      data: { projectId: pid, slotNumber: `P-${String(i + 1).padStart(3, '0')}`, type: i < 10 ? 'RESERVED' : (i < 25 ? 'VISITOR' : 'MANAGEMENT'), isAllocated: i < 15, allocatedTo: i < 10 ? tenantBrands[i].company : undefined },
    });
  }

  // ═══════════════════════════════════════════
  // 22. DAILY HELP (10) + ATTENDANCE
  // ═══════════════════════════════════════════
  const helpTypes = ['Housekeeper', 'Electrician', 'Plumber', 'Gardener', 'Waste Collector', 'Security Vendor', 'Housekeeper', 'Electrician', 'Housekeeper', 'Housekeeper'];
  for (let i = 0; i < 10; i++) {
    const dh = await prisma.dailyHelp.create({
      data: { name: `Helper ${i + 1}`, phone: `+91900020${String(i).padStart(4, '0')}`, type: helpTypes[i], projectId: pid, isVerified: true, aadhaarNumber: `${1000 + i} ${2000 + i} ${3000 + i} ${4000 + i}` },
    });
    for (let d = 0; d < 7; d++) {
      const dt = dateOnly(daysAgo(d));
      await prisma.dailyHelpAttendance.create({
        data: { dailyHelpId: dh.id, date: dt, checkIn: d < 6 ? hoursAgo(d * 24 + 9) : undefined, checkOut: d < 5 ? hoursAgo(d * 24 + 1) : undefined, isOnLeave: d === 6 },
      });
    }
  }
  console.log('Created community data.');

  // ═══════════════════════════════════════════
  // 23. LAND PARCELS (2) + OWNERS
  // ═══════════════════════════════════════════
  for (const lp of [
    { survey: '45/1', extent: 8.5, cost: 18000000000, zoning: 'Commercial' },
    { survey: '45/2', extent: 4.5, cost: 9500000000, zoning: 'Commercial' },
  ]) {
    const parcel = await prisma.landParcel.create({
      data: { projectId: pid, surveyNumber: lp.survey, extent: lp.extent, extentUnit: 'acres', zoning: lp.zoning, district: 'Mumbai', state: 'Maharashtra', landCost: BigInt(lp.cost), registrationDate: new Date('2004-03-15') },
    });
    await prisma.landOwner.create({ data: { landParcelId: parcel.id, name: 'Phoenix Malls Ltd', ownershipPercent: 70 } });
    await prisma.landOwner.create({ data: { landParcelId: parcel.id, name: 'Prestige Group (JV)', ownershipPercent: 30 } });
  }

  // ═══════════════════════════════════════════
  // 24. APPROVALS (8)
  // ═══════════════════════════════════════════
  const approvals = [
    { auth: 'BBMP', type: 'Plan Sanction', status: 'APPROVED', sub: new Date('2005-01-01'), app: new Date('2005-06-01') },
    { auth: 'BWSSB', type: 'Water Connection', status: 'APPROVED', sub: new Date('2005-03-01'), app: new Date('2005-05-01') },
    { auth: 'BESCOM', type: 'Power Connection', status: 'APPROVED', sub: new Date('2005-03-01'), app: new Date('2005-07-01') },
    { auth: 'MoEF', type: 'Environmental Clearance', status: 'APPROVED', sub: new Date('2005-02-01'), app: new Date('2005-08-01') },
    { auth: 'Fire Dept', type: 'Fire NOC', status: 'IN_REVIEW', sub: new Date('2026-01-15'), app: undefined },
    { auth: 'RERA', type: 'RERA Registration', status: 'APPROVED', sub: new Date('2017-05-01'), app: new Date('2017-06-01') },
    { auth: 'AAI', type: 'Height Clearance', status: 'APPROVED', sub: new Date('2005-01-15'), app: new Date('2005-04-01') },
    { auth: 'Traffic Police', type: 'Traffic Impact', status: 'PENDING', sub: new Date('2026-02-01'), app: undefined },
  ];
  for (const a of approvals) {
    await prisma.approvalApplication.create({
      data: { projectId: pid, authority: a.auth, applicationType: a.type, status: a.status as never, submittedDate: a.sub, approvedDate: a.app, expiryDate: a.app ? new Date(a.app.getTime() + 365 * 5 * 86400000) : undefined },
    });
  }

  // ═══════════════════════════════════════════
  // 25. DOCUMENTS (15)
  // ═══════════════════════════════════════════
  const docTypes: Array<{ name: string; type: string }> = [
    { name: 'Sale Deed', type: 'SALE_DEED' }, { name: 'Title Search Report', type: 'LEGAL_OPINION' },
    { name: 'EC Certificate', type: 'NOC' }, { name: 'Khata Extract', type: 'OTHER' },
    { name: 'RERA Certificate', type: 'NOC' }, { name: 'Building Permit', type: 'NOC' },
    { name: 'Fire Layout Plan', type: 'DRAWING' }, { name: 'Structural Stability', type: 'OTHER' },
    { name: 'Soil Test Report', type: 'OTHER' }, { name: 'Traffic Study', type: 'OTHER' },
    { name: 'JV Agreement', type: 'AGREEMENT' }, { name: 'Power of Attorney', type: 'OTHER' },
    { name: 'Commencement Certificate', type: 'NOC' }, { name: 'Environmental Report', type: 'OTHER' },
    { name: 'Possession Certificate', type: 'POSSESSION_LETTER' },
  ];
  for (const d of docTypes) {
    await prisma.documentFile.create({
      data: { projectId: pid, name: d.name, type: d.type as never, fileUrl: `/documents/${d.name.toLowerCase().replace(/\s/g, '-')}.pdf`, uploadedById: admin.id },
    });
  }

  // ═══════════════════════════════════════════
  // 26. BOQ ITEMS (20)
  // ═══════════════════════════════════════════
  const boqData = [
    { act: 'Foundation Concrete M40', unit: 'cu.m', qty: 12000, mat: 650000, lab: 250000 },
    { act: 'Structural Steel', unit: 'MT', qty: 3500, mat: 6200000, lab: 800000 },
    { act: 'Rebar Fe500D', unit: 'MT', qty: 4200, mat: 5800000, lab: 600000 },
    { act: 'Glass Facade', unit: 'sqft', qty: 45000, mat: 120000, lab: 80000 },
    { act: 'Granite Flooring', unit: 'sqft', qty: 120000, mat: 18000, lab: 12000 },
    { act: 'False Ceiling', unit: 'sqft', qty: 85000, mat: 8500, lab: 6000 },
    { act: 'MEP Electrical', unit: 'LS', qty: 1, mat: 800000000, lab: 200000000 },
    { act: 'MEP Plumbing', unit: 'LS', qty: 1, mat: 500000000, lab: 150000000 },
    { act: 'Fire Fighting System', unit: 'LS', qty: 1, mat: 400000000, lab: 100000000 },
    { act: 'HVAC Central Plant', unit: 'TR', qty: 800, mat: 3500000, lab: 500000 },
    { act: 'Elevators (Otis)', unit: 'nos', qty: 12, mat: 8000000000, lab: 200000000 },
    { act: 'Escalators', unit: 'nos', qty: 24, mat: 5000000000, lab: 150000000 },
    { act: 'Parking Deck', unit: 'cars', qty: 2000, mat: 150000, lab: 50000 },
    { act: 'Waterproofing', unit: 'sqft', qty: 150000, mat: 4500, lab: 2500 },
    { act: 'External Cladding', unit: 'sqft', qty: 35000, mat: 25000, lab: 15000 },
    { act: 'Landscaping', unit: 'acres', qty: 2, mat: 5000000000, lab: 2000000000 },
    { act: 'Signage', unit: 'LS', qty: 1, mat: 300000000, lab: 100000000 },
    { act: 'DG Sets 4x1000KVA', unit: 'nos', qty: 4, mat: 5000000000, lab: 500000000 },
    { act: 'STP 200 KLD', unit: 'nos', qty: 2, mat: 3000000000, lab: 500000000 },
    { act: 'Solar Panels 500KW', unit: 'KW', qty: 500, mat: 5500000, lab: 500000 },
  ];
  for (const b of boqData) {
    const total = b.mat + b.lab;
    await prisma.bOQItem.create({
      data: { projectId: pid, activity: b.act, unit: b.unit, quantity: b.qty, materialRate: BigInt(b.mat), labourRate: BigInt(b.lab), totalRate: BigInt(total), totalAmount: BigInt(total * b.qty) },
    });
  }

  // ═══════════════════════════════════════════
  // 27. DRAWINGS (10)
  // ═══════════════════════════════════════════
  const drawingData = ['Architectural Floor Plans', 'Structural Design', 'MEP Layout', 'Fire Escape Plan', 'Parking Layout', 'Facade Elevation', 'Landscape Plan', 'Interior Layout', 'HVAC Duct Routing', 'Electrical SLD'];
  for (let i = 0; i < drawingData.length; i++) {
    await prisma.drawing.create({
      data: { projectId: pid, title: drawingData[i], category: ['ARCHITECTURAL', 'STRUCTURAL', 'MEP', 'FIRE', 'PARKING', 'FACADE', 'LANDSCAPE', 'INTERIOR', 'HVAC', 'ELECTRICAL'][i], fileUrl: `/drawings/${i + 1}.pdf`, uploadedById: siteEng.id, status: i < 7 ? 'APPROVED' : 'PENDING' },
    });
  }

  // ═══════════════════════════════════════════
  // 28. CONSTRUCTION TASKS (25)
  // ═══════════════════════════════════════════
  const taskData: Array<{ title: string; stage: string; status: string; pct: number; ps: number; pe: number }> = [
    { title: 'Pile Driving', stage: 'FOUNDATION', status: 'COMPLETED', pct: 100, ps: 365 * 20, pe: 365 * 19 },
    { title: 'Pile Cap', stage: 'FOUNDATION', status: 'COMPLETED', pct: 100, ps: 365 * 19, pe: 365 * 18 },
    { title: 'Raft Foundation', stage: 'FOUNDATION', status: 'COMPLETED', pct: 100, ps: 365 * 18, pe: 365 * 17 },
    { title: 'B3 Excavation', stage: 'BASEMENT', status: 'COMPLETED', pct: 100, ps: 365 * 17, pe: 365 * 16 },
    { title: 'B2 Structure', stage: 'BASEMENT', status: 'COMPLETED', pct: 100, ps: 365 * 16, pe: 365 * 15 },
    { title: 'B1 Structure', stage: 'BASEMENT', status: 'COMPLETED', pct: 100, ps: 365 * 15, pe: 365 * 14 },
    { title: 'Ground Floor Slab', stage: 'SLAB', status: 'COMPLETED', pct: 100, ps: 365 * 14, pe: 365 * 13 },
    { title: '1st Floor Slab', stage: 'SLAB', status: 'COMPLETED', pct: 100, ps: 365 * 13, pe: 365 * 12 },
    { title: '2nd Floor Columns', stage: 'SLAB', status: 'COMPLETED', pct: 100, ps: 365 * 12, pe: 365 * 11 },
    { title: '3rd Floor Slab', stage: 'SLAB', status: 'COMPLETED', pct: 100, ps: 365 * 11, pe: 365 * 10 },
    { title: 'Underground Drainage', stage: 'PLUMBING', status: 'COMPLETED', pct: 100, ps: 365 * 17, pe: 365 * 15 },
    { title: 'Electrical Conduit', stage: 'ELECTRICAL', status: 'COMPLETED', pct: 100, ps: 365 * 12, pe: 365 * 10 },
    { title: 'HVAC Duct Rough-in', stage: 'INTERIOR_FINISHING', status: 'COMPLETED', pct: 100, ps: 365 * 10, pe: 365 * 8 },
    { title: 'Glass Mock-up Approval', stage: 'INTERIOR_FINISHING', status: 'COMPLETED', pct: 100, ps: 365 * 11, pe: 365 * 10 },
    { title: 'Facade Procurement', stage: 'INTERIOR_FINISHING', status: 'COMPLETED', pct: 100, ps: 365 * 10, pe: 365 * 8 },
    { title: 'Facade Installation', stage: 'INTERIOR_FINISHING', status: 'COMPLETED', pct: 100, ps: 365 * 8, pe: 365 * 6 },
    { title: 'Interior Design Final', stage: 'INTERIOR_FINISHING', status: 'COMPLETED', pct: 100, ps: 365 * 7, pe: 365 * 5 },
    { title: 'Common Area Flooring', stage: 'INTERIOR_FINISHING', status: 'COMPLETED', pct: 100, ps: 365 * 5, pe: 365 * 3 },
    { title: 'Ceiling Work', stage: 'INTERIOR_FINISHING', status: 'COMPLETED', pct: 100, ps: 365 * 4, pe: 365 * 2 },
    { title: 'Atrium renovation Q1-2026', stage: 'INTERIOR_FINISHING', status: 'IN_PROGRESS', pct: 65, ps: 90, pe: -30 },
    { title: 'Escalator modernization', stage: 'INTERIOR_FINISHING', status: 'IN_PROGRESS', pct: 40, ps: 60, pe: -15 },
    { title: 'B3 waterproofing repair', stage: 'INTERIOR_FINISHING', status: 'NOT_STARTED', pct: 0, ps: 30, pe: -60 },
    { title: 'Food court expansion', stage: 'INTERIOR_FINISHING', status: 'NOT_STARTED', pct: 0, ps: 15, pe: -90 },
    { title: 'Solar panel installation', stage: 'ELECTRICAL', status: 'IN_PROGRESS', pct: 30, ps: 45, pe: -30 },
    { title: 'EV charging stations', stage: 'ELECTRICAL', status: 'DELAYED', pct: 10, ps: 60, pe: -15 },
  ];
  for (const t of taskData) {
    await prisma.constructionTask.create({
      data: {
        projectId: pid, title: t.title, stage: t.stage as never, status: t.status as never,
        percentComplete: t.pct, createdById: siteEng.id, assignedToId: siteEng.id,
        plannedStart: daysAgo(t.ps), plannedEnd: daysAgo(t.pe),
        actualStart: t.pct > 0 ? daysAgo(t.ps - 2) : undefined,
        actualEnd: t.pct === 100 ? daysAgo(t.pe + 2) : undefined,
        towerName: towers[0].name,
      },
    });
  }

  // ═══════════════════════════════════════════
  // 29. DPRs (15)
  // ═══════════════════════════════════════════
  for (let d = 0; d < 15; d++) {
    const dt = dateOnly(daysAgo(d));
    const dpr = await prisma.dailyProgressReport.create({
      data: {
        projectId: pid, towerName: towers[0].name, reportDate: dt, createdById: siteEng.id,
        weatherCondition: ['Clear', 'Partly Cloudy', 'Overcast', 'Rain'][d % 4],
        labourSkilled: 30 + (d % 20), labourUnskilled: 50 + (d % 30),
        remarks: `Day ${d + 1} progress update — renovation work proceeding.`,
      },
    });
    await prisma.dPREntry.create({ data: { dprId: dpr.id, activity: 'Atrium renovation', description: 'Flooring replacement', percentComplete: 40 + d * 2 } });
    await prisma.dPREntry.create({ data: { dprId: dpr.id, activity: 'Escalator modernization', description: 'Old unit removal', percentComplete: 20 + d * 3 } });
  }

  // ═══════════════════════════════════════════
  // 30. CONSTRUCTION PHOTOS (10)
  // ═══════════════════════════════════════════
  for (let i = 0; i < 10; i++) {
    await prisma.constructionPhoto.create({
      data: { projectId: pid, towerName: towers[i % towers.length].name, floor: i % 4, photoUrl: `/photos/construction-${i + 1}.jpg`, description: `Progress photo ${i + 1}`, takenAt: daysAgo(i * 3) },
    });
  }

  // ═══════════════════════════════════════════
  // 31. CONTRACTORS (8) + WORK ORDERS
  // ═══════════════════════════════════════════
  const contractorData = [
    { name: 'L&T Construction', trade: 'CIVIL', phone: '+919820071001', gstin: '27AABCL9999A1Z5', rating: 4.5 },
    { name: 'Shapoorji Pallonji', trade: 'STRUCTURAL', phone: '+919820071002', gstin: '27AABCS8888B1Z3', rating: 4.2 },
    { name: 'Voltas India', trade: 'HVAC', phone: '+919820071003', gstin: '27AABCV7777C1Z1', rating: 4.0 },
    { name: 'Otis Elevator', trade: 'ELEVATOR', phone: '+919820071004', gstin: '27AABCO6666D1Z9', rating: 4.8 },
    { name: 'Havells India', trade: 'ELECTRICAL', phone: '+919820071005', gstin: '27AABCH5555E1Z7', rating: 3.8 },
    { name: 'Supreme Industries', trade: 'PLUMBING', phone: '+919820071006', gstin: '27AABCS4444F1Z5', rating: 4.1 },
    { name: 'Saint-Gobain India', trade: 'INTERIORS', phone: '+919820071007', gstin: '27AABCS3333G1Z3', rating: 4.3 },
    { name: 'Grundfos India', trade: 'PLUMBING', phone: '+919820071008', gstin: '27AABCG2222H1Z1', rating: 4.5 },
  ];
  const contractors: Array<{ id: string }> = [];
  const workOrders: Array<{ id: string }> = [];
  for (let i = 0; i < contractorData.length; i++) {
    const cd = contractorData[i];
    const c = await prisma.contractor.create({ data: { name: cd.name, trade: cd.trade, phone: cd.phone, gstin: cd.gstin, rating: cd.rating, orgId: org.id } });
    contractors.push({ id: c.id });
    const wo = await prisma.workOrder.create({
      data: { workOrderNumber: `WO-2026-${String(i + 1).padStart(4, '0')}`, contractorId: c.id, projectId: pid, scope: `${cd.trade} works for renovation`, totalAmount: P(5000000 + i * 1000000), startDate: daysAgo(90), endDate: daysAgo(-90) },
    });
    workOrders.push({ id: wo.id });
  }

  // ═══════════════════════════════════════════
  // 32. RA BILLS (12)
  // ═══════════════════════════════════════════
  const raStatuses: Array<'DRAFT' | 'SUBMITTED' | 'SITE_APPROVED' | 'PM_APPROVED' | 'FINANCE_APPROVED' | 'PAID'> = ['DRAFT', 'SUBMITTED', 'SITE_APPROVED', 'PM_APPROVED', 'FINANCE_APPROVED', 'PAID'];
  for (let i = 0; i < 12; i++) {
    const ci = i % contractors.length;
    const gross = P(500000 + i * 100000);
    const ret = P(25000 + i * 5000);
    const tds = P(10000 + i * 2000);
    const ra = await prisma.rABill.create({
      data: {
        raBillNumber: `RA-2026-${String(i + 1).padStart(4, '0')}`,
        workOrderId: workOrders[ci].id,
        contractorId: contractors[ci].id,
        billPeriodStart: daysAgo(60 - i * 5),
        billPeriodEnd: daysAgo(30 - i * 5),
        grossAmount: gross,
        retentionAmount: ret,
        tdsAmount: tds,
        netPayable: gross - ret - tds,
        status: raStatuses[i % raStatuses.length],
        createdById: siteEng.id,
        approvedById: i >= 3 ? pm.id : undefined,
      },
    });
    await prisma.rABillItem.create({ data: { raBillId: ra.id, description: 'Civil work progress', unit: 'LS', quantity: 1, rate: gross, amount: gross } });
  }

  // ═══════════════════════════════════════════
  // 33. QUALITY INSPECTIONS (5)
  // ═══════════════════════════════════════════
  const qiTypes = ['Concrete Cube Test', 'Rebar Inspection', 'Waterproofing Test', 'Soil Compaction', 'MEP Inspection'];
  for (let i = 0; i < 5; i++) {
    await prisma.qualityInspection.create({
      data: { projectId: pid, inspectionType: qiTypes[i], inspectionDate: daysAgo(i * 7), result: i < 4 ? 'PASS' : 'CONDITIONAL_PASS', remarks: `Inspection ${i + 1} completed satisfactorily`, inspectedById: siteEng.id, towerName: towers[0].name, floor: i },
    });
  }

  // ═══════════════════════════════════════════
  // 34. SAFETY INCIDENTS (3)
  // ═══════════════════════════════════════════
  const incidents = [
    { sev: 'NEAR_MISS', desc: 'Scaffolding bracket loose on Level 2', loc: 'Level 2 East', action: 'Bracket tightened, area cordoned' },
    { sev: 'MINOR', desc: 'Worker dehydration during afternoon shift', loc: 'Ground Floor', action: 'First aid administered, rest provided' },
    { sev: 'NEAR_MISS', desc: 'Material fell from height — safety net caught', loc: 'Level 3', action: 'Net inspected, additional nets installed' },
  ];
  for (const inc of incidents) {
    await prisma.safetyIncident.create({
      data: { projectId: pid, incidentDate: daysAgo(Math.floor(Math.random() * 30)), severity: inc.sev as never, description: inc.desc, location: inc.loc, correctiveAction: inc.action, reportedById: siteEng.id },
    });
  }

  // ═══════════════════════════════════════════
  // 35. SNAGS (12)
  // ═══════════════════════════════════════════
  const snagCats = ['Tile', 'Paint', 'Door', 'AC', 'Plumbing', 'Electrical'];
  const snagStatuses: Array<'IDENTIFIED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RECTIFIED'> = ['IDENTIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RECTIFIED'];
  for (let i = 0; i < 12; i++) {
    await prisma.snag.create({
      data: {
        projectId: pid, location: `Level ${(i % 4)}, Zone ${towers[i % towers.length].name}`,
        category: snagCats[i % snagCats.length], description: `${snagCats[i % snagCats.length]} issue found during inspection`,
        status: snagStatuses[i % snagStatuses.length], towerName: towers[i % towers.length].name, floor: i % 4,
        rectifiedDate: i % 4 === 3 ? daysAgo(2) : undefined,
      },
    });
  }
  console.log('Created construction data.');

  // ═══════════════════════════════════════════
  // 36. MATERIALS (20)
  // ═══════════════════════════════════════════
  const matData = [
    { name: 'Cement OPC 53 Grade', cat: 'Cement', unit: 'bag', hsn: '2523' },
    { name: 'TMT Bar Fe500D', cat: 'Steel', unit: 'MT', hsn: '7214' },
    { name: 'River Sand', cat: 'Aggregate', unit: 'cu.m', hsn: '2505' },
    { name: 'M-Sand', cat: 'Aggregate', unit: 'cu.m', hsn: '2517' },
    { name: 'Ready-mix Concrete M40', cat: 'Concrete', unit: 'cu.m', hsn: '3824' },
    { name: 'Structural Steel', cat: 'Steel', unit: 'MT', hsn: '7216' },
    { name: 'Plywood BWR', cat: 'Wood', unit: 'sqft', hsn: '4412' },
    { name: 'Glass 12mm Tempered', cat: 'Glass', unit: 'sqft', hsn: '7007' },
    { name: 'Granite', cat: 'Stone', unit: 'sqft', hsn: '6802' },
    { name: 'Vitrified Tiles', cat: 'Tiles', unit: 'sqft', hsn: '6907' },
    { name: 'PVC Pipes', cat: 'Plumbing', unit: 'rft', hsn: '3917' },
    { name: 'Copper Wire', cat: 'Electrical', unit: 'kg', hsn: '7408' },
    { name: 'XLPE Cable', cat: 'Electrical', unit: 'mtr', hsn: '8544' },
    { name: 'MS Pipe', cat: 'Plumbing', unit: 'rft', hsn: '7306' },
    { name: 'Exterior Paint', cat: 'Paint', unit: 'ltr', hsn: '3209' },
    { name: 'Waterproofing Membrane', cat: 'Chemical', unit: 'sqft', hsn: '6807' },
    { name: 'GI Sheet', cat: 'Steel', unit: 'sqft', hsn: '7210' },
    { name: 'Aluminum Section', cat: 'Metal', unit: 'kg', hsn: '7604' },
    { name: 'Sanitary Fixtures', cat: 'Plumbing', unit: 'nos', hsn: '6910' },
    { name: 'Fire Extinguisher', cat: 'Safety', unit: 'nos', hsn: '8424' },
  ];
  for (const m of matData) {
    await prisma.material.create({ data: { name: m.name, category: m.cat, unit: m.unit, hsnCode: m.hsn, orgId: org.id, reorderLevel: 100, minOrderQty: 10 } });
  }

  // ═══════════════════════════════════════════
  // 37. VENDORS (15)
  // ═══════════════════════════════════════════
  const vendorData: Array<{ name: string; cat: string; phone: string; gstin: string }> = [
    { name: 'UltraTech Cement', cat: 'CEMENT_DEALER', phone: '+919820081001', gstin: '27AABCU1001A1Z5' },
    { name: 'JSW Steel', cat: 'STEEL_SUPPLIER', phone: '+919820081002', gstin: '27AABCJ1002B1Z3' },
    { name: 'ACC Concrete', cat: 'READY_MIX', phone: '+919820081003', gstin: '27AABCA1003C1Z1' },
    { name: 'Saint-Gobain Glass', cat: 'INTERIORS', phone: '+919820081004', gstin: '27AABCS1004D1Z9' },
    { name: 'Kajaria Tiles', cat: 'FLOORING', phone: '+919820081005', gstin: '27AABCK1005E1Z7' },
    { name: 'Supreme Pipes', cat: 'PLUMBING', phone: '+919820081006', gstin: '27AABCS1006F1Z5' },
    { name: 'Havells Cable', cat: 'ELECTRICAL', phone: '+919820081007', gstin: '27AABCH1007G1Z3' },
    { name: 'Asian Paints', cat: 'PAINTING', phone: '+919820081008', gstin: '27AABCA1008H1Z1' },
    { name: 'Dr. Fixit (Pidilite)', cat: 'WATERPROOFING', phone: '+919820081009', gstin: '27AABCD1009I1Z9' },
    { name: 'Godrej Locks', cat: 'INTERIORS', phone: '+919820081010', gstin: '27AABCG1010J1Z7' },
    { name: 'Anchor Electricals', cat: 'ELECTRICAL', phone: '+919820081011', gstin: '27AABCA1011K1Z5' },
    { name: 'Jaquar Sanitary', cat: 'PLUMBING', phone: '+919820081012', gstin: '27AABCJ1012L1Z3' },
    { name: 'Grundfos Pumps', cat: 'PLUMBING', phone: '+919820081013', gstin: '27AABCG1013M1Z1' },
    { name: 'Crompton Greaves', cat: 'ELECTRICAL', phone: '+919820081014', gstin: '27AABCC1014N1Z9' },
    { name: 'Schneider Electric', cat: 'ELECTRICAL', phone: '+919820081015', gstin: '27AABCS1015O1Z7' },
  ];
  const vendors: Array<{ id: string }> = [];
  for (const v of vendorData) {
    const vr = await prisma.vendor.create({ data: { name: v.name, category: v.cat as never, phone: v.phone, gstin: v.gstin, orgId: org.id, isApproved: true, rating: 3.5 + Math.random() * 1.5 } });
    vendors.push({ id: vr.id });
  }

  // ═══════════════════════════════════════════
  // 38. PURCHASE ORDERS (10)
  // ═══════════════════════════════════════════
  const poStatuses: Array<'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'PARTIALLY_RECEIVED' | 'RECEIVED'> = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PARTIALLY_RECEIVED', 'RECEIVED'];
  const pos: Array<{ id: string }> = [];
  for (let i = 0; i < 10; i++) {
    const amt = P(200000 + i * 50000);
    const gst = P(36000 + i * 9000);
    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber: `PO-2026-${String(i + 1).padStart(4, '0')}`,
        vendorId: vendors[i % vendors.length].id,
        projectId: pid,
        status: poStatuses[i % poStatuses.length],
        totalAmount: amt, gstAmount: gst, grandTotal: amt + gst,
        deliveryDate: daysAgo(-30 + i * 7),
        createdById: storeMgr.id,
        approvedById: i >= 2 ? pm.id : undefined,
      },
    });
    pos.push({ id: po.id });
    await prisma.pOItem.create({ data: { poId: po.id, description: matData[i % matData.length].name, quantity: 100 + i * 10, unit: matData[i % matData.length].unit, unitPrice: P(2000 + i * 500), totalPrice: P((2000 + i * 500) * (100 + i * 10)) } });
  }

  // ═══════════════════════════════════════════
  // 39. REQUISITIONS (8)
  // ═══════════════════════════════════════════
  const prStatuses: Array<'PENDING' | 'SUBMITTED' | 'APPROVED' | 'IN_REVIEW'> = ['PENDING', 'SUBMITTED', 'APPROVED', 'IN_REVIEW'];
  for (let i = 0; i < 8; i++) {
    const pr = await prisma.purchaseRequisition.create({
      data: { prNumber: `PR-2026-${String(i + 1).padStart(4, '0')}`, projectId: pid, requestedById: storeMgr.id, status: prStatuses[i % prStatuses.length] },
    });
    await prisma.pRItem.create({ data: { prId: pr.id, materialName: matData[i % matData.length].name, quantity: 50 + i * 10, unit: matData[i % matData.length].unit, requiredBy: daysAgo(-14) } });
  }

  // ═══════════════════════════════════════════
  // 40. RFQs (3)
  // ═══════════════════════════════════════════
  const rfqItems = [
    { mat: 'Glass 12mm Tempered', qty: 5000, unit: 'sqft', status: 'RESPONSES_RECEIVED' },
    { mat: 'Elevators', qty: 2, unit: 'nos', status: 'SENT' },
    { mat: 'HVAC Chillers', qty: 2, unit: 'nos', status: 'CLOSED' },
  ];
  for (const rq of rfqItems) {
    const rfq = await prisma.requestForQuote.create({
      data: { projectId: pid, materialName: rq.mat, quantity: rq.qty, unit: rq.unit, status: rq.status as never, dueDate: daysAgo(-30) },
    });
    for (let v = 0; v < 3; v++) {
      await prisma.rFQResponse.create({ data: { rfqId: rfq.id, vendorId: vendors[v].id, quotedRate: P(1000 + v * 200), deliveryDays: 14 + v * 7 } });
    }
  }

  // ═══════════════════════════════════════════
  // 41. RATE CONTRACTS (4)
  // ═══════════════════════════════════════════
  const rcItems = [
    { vendor: 0, mat: 'Cement OPC 53 Grade', rate: 38000 },
    { vendor: 1, mat: 'TMT Bar Fe500D', rate: 6200000 },
    { vendor: 2, mat: 'Ready-mix Concrete M40', rate: 650000 },
    { vendor: 5, mat: 'PVC Pipes', rate: 8500 },
  ];
  for (const rc of rcItems) {
    await prisma.rateContract.create({
      data: { vendorId: vendors[rc.vendor].id, materialName: rc.mat, agreedRate: P(rc.rate), validFrom: new Date('2026-01-01'), validTo: new Date('2026-12-31'), status: 'ACTIVE' },
    });
  }

  // ═══════════════════════════════════════════
  // 42. GRNs (15)
  // ═══════════════════════════════════════════
  for (let i = 0; i < 15; i++) {
    const grn = await prisma.goodsReceivedNote.create({
      data: { grnNumber: `GRN-2026-${String(i + 1).padStart(4, '0')}`, poId: pos[i % pos.length].id, receivedDate: daysAgo(i * 2), receivedById: storeMgr.id },
    });
    await prisma.gRNItem.create({ data: { grnId: grn.id, description: matData[i % matData.length].name, orderedQty: 100, receivedQty: 95 + (i % 6), acceptedQty: 93 + (i % 6), rejectedQty: 2 } });
  }

  // ═══════════════════════════════════════════
  // 43. INVENTORY (20)
  // ═══════════════════════════════════════════
  for (let i = 0; i < 20; i++) {
    const m = matData[i];
    await prisma.inventoryStock.create({
      data: { materialName: m.name, projectId: pid, storeLocation: 'Main Store', openingStock: 500, received: 200 + i * 10, issued: 100 + i * 5, closingStock: 600 + i * 5, unit: m.unit },
    });
  }

  // ═══════════════════════════════════════════
  // 44. MATERIAL ISSUES (10)
  // ═══════════════════════════════════════════
  for (let i = 0; i < 10; i++) {
    await prisma.materialIssue.create({
      data: { issueNumber: `MI-2026-${String(i + 1).padStart(4, '0')}`, projectId: pid, materialName: matData[i % matData.length].name, quantity: 20 + i * 5, unit: matData[i % matData.length].unit, issuedTo: `Site Team ${(i % 3) + 1}`, issuedById: storeMgr.id, issueDate: daysAgo(i * 2) },
    });
  }

  // ═══════════════════════════════════════════
  // 45. VENDOR INVOICES (20)
  // ═══════════════════════════════════════════
  const invStatuses: Array<'PENDING' | 'VERIFIED' | 'APPROVED' | 'PAID'> = ['PENDING', 'VERIFIED', 'APPROVED', 'PAID'];
  for (let i = 0; i < 20; i++) {
    const amt = P(100000 + i * 25000);
    const gst = P(18000 + i * 4500);
    const tds = P(2000 + i * 500);
    await prisma.vendorInvoice.create({
      data: {
        invoiceNumber: `VINV-2026-${String(i + 1).padStart(4, '0')}`,
        vendorId: vendors[i % vendors.length].id,
        poId: i < 10 ? pos[i].id : undefined,
        projectId: pid,
        invoiceDate: daysAgo(30 + i * 3),
        dueDate: daysAgo(i * 3),
        amount: amt, gstAmount: gst, tdsAmount: tds, netPayable: amt + gst - tds,
        status: invStatuses[i % invStatuses.length],
        paidAt: i % 4 === 3 ? daysAgo(i) : undefined,
      },
    });
  }
  console.log('Created procurement data.');

  // ═══════════════════════════════════════════
  // 46. BUDGETS (10 categories)
  // ═══════════════════════════════════════════
  const budgetCats = ['Construction', 'MEP', 'Interior', 'Landscaping', 'Security', 'Marketing', 'Legal', 'Admin', 'Contingency', 'IT'];
  for (const cat of budgetCats) {
    const alloc = P(5000000 + Math.floor(Math.random() * 5000000));
    await prisma.budget.create({ data: { projectId: pid, category: cat, financialYear: '2025-26', allocatedAmount: alloc, spentAmount: BigInt(Math.floor(Number(alloc) * (0.3 + Math.random() * 0.5))) } });
  }

  // ═══════════════════════════════════════════
  // 47. ESCROW (9 transactions)
  // ═══════════════════════════════════════════
  let escBal = BigInt(0);
  for (let i = 0; i < 9; i++) {
    const isDeposit = i % 3 !== 2;
    const amt = P(2000000 + i * 500000);
    escBal = isDeposit ? escBal + amt : escBal - amt;
    await prisma.escrowTransaction.create({
      data: { projectId: pid, transactionDate: daysAgo(90 - i * 10), type: isDeposit ? 'DEPOSIT' : 'WITHDRAWAL', amount: amt, balance: escBal, percentCompletion: 60 + i * 4, reference: `ESC-${i + 1}` },
    });
  }

  // ═══════════════════════════════════════════
  // 48. CAM COMPONENTS (11) + ACTUALS
  // ═══════════════════════════════════════════
  const camData = [
    { name: 'Security', cost: 2800000 }, { name: 'Housekeeping', cost: 1800000 },
    { name: 'Elevator & Escalator', cost: 850000 }, { name: 'Common Area Electricity', cost: 2200000 },
    { name: 'Water Supply', cost: 450000 }, { name: 'STP Operation', cost: 280000 },
    { name: 'DG Backup', cost: 1200000 }, { name: 'Landscaping', cost: 350000 },
    { name: 'Pest Control', cost: 120000 }, { name: 'Insurance', cost: 600000 },
    { name: 'Property Tax', cost: 1500000 },
  ];
  for (let i = 0; i < camData.length; i++) {
    const comp = await prisma.cAMComponent.create({
      data: { projectId: pid, name: camData[i].name, monthlyCost: P(camData[i].cost), annualBudget: P(camData[i].cost * 12), sortOrder: i },
    });
    for (const mo of [1, 2, 3]) {
      await prisma.cAMActual.create({ data: { componentId: comp.id, month: mo, year: 2026, actualAmount: P(camData[i].cost * (0.9 + Math.random() * 0.2)) } });
    }
  }
  await prisma.cAMReconciliation.create({
    data: { projectId: pid, financialYear: '2025-26', totalEstimated: P(142800000), totalActual: P(138000000), variance: P(4800000), status: 'DRAFT' },
  });

  // ═══════════════════════════════════════════
  // 49. EMPLOYEES (15) + SHIFTS
  // ═══════════════════════════════════════════
  const shift1 = await prisma.shift.create({ data: { name: 'Morning', startTime: '06:00', endTime: '14:00', projectId: pid } });
  const shift2 = await prisma.shift.create({ data: { name: 'Afternoon', startTime: '14:00', endTime: '22:00', projectId: pid } });
  const shift3 = await prisma.shift.create({ data: { name: 'Night', startTime: '22:00', endTime: '06:00', projectId: pid } });
  const shifts = [shift1, shift2, shift3];

  const empData = [
    { name: 'Rajesh Kumar', desig: 'Facility Manager', dept: 'Operations', sal: 8500000 },
    { name: 'Sunil Sharma', desig: 'Security Supervisor', dept: 'Security', sal: 3500000 },
    { name: 'Deepak Yadav', desig: 'Security Supervisor', dept: 'Security', sal: 3500000 },
    { name: 'Meena Devi', desig: 'Housekeeping Supervisor', dept: 'Housekeeping', sal: 2800000 },
    { name: 'Lakshmi Bai', desig: 'Housekeeping Supervisor', dept: 'Housekeeping', sal: 2800000 },
    { name: 'Ravi Technician', desig: 'Maintenance Tech', dept: 'Maintenance', sal: 3200000 },
    { name: 'Ajay Electrician', desig: 'Electrician', dept: 'Maintenance', sal: 3000000 },
    { name: 'Ganesh Plumber', desig: 'Plumber', dept: 'Maintenance', sal: 2800000 },
    { name: 'Santosh HVAC', desig: 'HVAC Technician', dept: 'Maintenance', sal: 3500000 },
    { name: 'Pradeep Admin', desig: 'Admin Executive', dept: 'Admin', sal: 2500000 },
    { name: 'Kavita Accounts', desig: 'Accounts Exec', dept: 'Finance', sal: 3000000 },
    { name: 'Guard Mohan', desig: 'Security Guard', dept: 'Security', sal: 1800000 },
    { name: 'Guard Suresh', desig: 'Security Guard', dept: 'Security', sal: 1800000 },
    { name: 'Guard Ramesh', desig: 'Security Guard', dept: 'Security', sal: 1800000 },
    { name: 'Guard Dinesh', desig: 'Security Guard', dept: 'Security', sal: 1800000 },
  ];
  const employees: Array<{ id: string }> = [];
  for (let i = 0; i < empData.length; i++) {
    const e = await prisma.employee.create({
      data: { name: empData[i].name, phone: `+91900030${String(i).padStart(4, '0')}`, designation: empData[i].desig, department: empData[i].dept, projectId: pid, salary: P(empData[i].sal), shiftId: shifts[i % 3].id, joiningDate: new Date('2023-01-15') },
    });
    employees.push({ id: e.id });
  }

  // ═══════════════════════════════════════════
  // 50. ATTENDANCE (30 days)
  // ═══════════════════════════════════════════
  for (const emp of employees) {
    for (let d = 0; d < 30; d++) {
      const dt = dateOnly(daysAgo(d));
      const isWeekly = d % 7 === 0;
      await prisma.employeeAttendance.create({
        data: { employeeId: emp.id, date: dt, status: isWeekly ? 'WEEKLY_OFF' : (d === 15 ? 'ABSENT' : 'PRESENT'), checkIn: !isWeekly && d !== 15 ? new Date(dt.getTime() + 6 * 3600000) : undefined, checkOut: !isWeekly && d !== 15 ? new Date(dt.getTime() + 14 * 3600000) : undefined, overtimeHours: d % 5 === 0 ? 2 : 0 },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 51. PAYROLL (45 records)
  // ═══════════════════════════════════════════
  for (const emp of employees) {
    for (const mo of [1, 2, 3]) {
      const basic = P(empData[employees.indexOf(emp)].sal * 0.5);
      const hra = P(empData[employees.indexOf(emp)].sal * 0.2);
      const da = P(empData[employees.indexOf(emp)].sal * 0.1);
      const gross = basic + hra + da;
      const pf = P(empData[employees.indexOf(emp)].sal * 0.06);
      const esi = P(empData[employees.indexOf(emp)].sal * 0.0075);
      const pt = P(20000);
      const net = gross - pf - esi - pt;
      await prisma.payrollRecord.create({
        data: { employeeId: emp.id, month: mo, year: 2026, basicSalary: basic, hra, da, grossEarnings: gross, pfEmployee: pf, esiEmployee: esi, professionalTax: pt, totalDeductions: pf + esi + pt, netPayable: net, status: mo < 3 ? 'PAID' : 'DRAFT', daysPresent: 26, daysAbsent: 1, daysLeave: 1 },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 52. LEAVE REQUESTS (8)
  // ═══════════════════════════════════════════
  const leaveTypes = ['CASUAL', 'SICK', 'EARNED', 'CASUAL', 'SICK', 'EARNED', 'CASUAL', 'SICK'];
  const leaveStatuses: Array<'APPROVED' | 'PENDING' | 'REJECTED'> = ['APPROVED', 'PENDING', 'REJECTED'];
  for (let i = 0; i < 8; i++) {
    await prisma.leaveRequest.create({
      data: { employeeId: employees[i % employees.length].id, leaveType: leaveTypes[i], startDate: dateOnly(daysAgo(20 - i * 2)), endDate: dateOnly(daysAgo(19 - i * 2)), days: 1, reason: `Personal ${leaveTypes[i].toLowerCase()} leave`, status: leaveStatuses[i % leaveStatuses.length] },
    });
  }

  // ═══════════════════════════════════════════
  // 53. STATUTORY REMITTANCES
  // ═══════════════════════════════════════════
  for (const mo of [1, 2, 3]) {
    for (const type of ['PF', 'ESI', 'PT']) {
      await prisma.statutoryRemittance.create({
        data: { orgId: org.id, month: mo, year: 2026, type, employeeContribution: P(50000), employerContribution: type === 'PT' ? BigInt(0) : P(50000), totalAmount: type === 'PT' ? P(50000) : P(100000), challanNumber: `CHN-${type}-${mo}-2026`, depositDate: new Date(`2026-${String(mo).padStart(2, '0')}-15`), bankName: 'SBI', status: 'DEPOSITED' },
      });
    }
  }
  console.log('Created HR data.');

  // ═══════════════════════════════════════════
  // 54. HANDOVER CHECKLISTS (3)
  // ═══════════════════════════════════════════
  const availUnits = units.filter(u => u.status === 'AVAILABLE');
  for (let i = 0; i < Math.min(3, availUnits.length); i++) {
    const cl = await prisma.handoverChecklist.create({
      data: { unitId: availUnits[i].id, projectId: pid, inspectionDate: daysAgo(5 + i), inspectedById: siteEng.id, overallStatus: i === 0 ? 'COMPLETED' : 'IN_PROGRESS' },
    });
    const items = ['Flooring check', 'Electrical points', 'Plumbing test', 'HVAC commissioning', 'Fire system', 'Glass quality', 'Ceiling', 'Painting', 'Door hardware', 'Locks', 'Washroom fixtures', 'Power sockets', 'Light fixtures', 'Signage', 'Emergency exit'];
    for (let j = 0; j < items.length; j++) {
      await prisma.handoverChecklistItem.create({
        data: { checklistId: cl.id, category: ['CIVIL', 'ELECTRICAL', 'PLUMBING', 'HVAC', 'FIRE'][j % 5], item: items[j], status: j < 10 ? 'PASSED' : 'NOT_CHECKED' },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 55. POSSESSION LETTERS (2)
  // ═══════════════════════════════════════════
  if (bookings.length >= 2) {
    for (let i = 0; i < 2; i++) {
      await prisma.possessionLetter.create({
        data: { bookingId: bookings[i], unitId: units[i].id, letterDate: daysAgo(3 + i), possessionDate: daysAgo(1 + i), isHandedOver: i === 0, handoverDate: i === 0 ? daysAgo(1) : undefined },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 56. MAINTENANCE BILLS (20)
  // ═══════════════════════════════════════════
  for (let i = 0; i < Math.min(20, residents.length); i++) {
    const cam = P(1500000);
    const total = cam + P(200000);
    const bill = await prisma.maintenanceBill.create({
      data: {
        billNumber: `MB-2026-03-${String(i + 1).padStart(4, '0')}`,
        residentId: residents[i].id,
        projectId: pid,
        month: 3, year: 2026,
        camCharge: cam,
        waterCharge: P(50000),
        powerCharge: P(100000),
        parkingCharge: P(50000),
        subtotal: total,
        totalAmount: total,
        dueDate: new Date('2026-03-15'),
        status: i < 12 ? 'PAID' : (i < 17 ? 'OVERDUE' : 'GENERATED'),
        paidAmount: i < 12 ? total : BigInt(0),
        paidAt: i < 12 ? daysAgo(10) : undefined,
      },
    });
    await prisma.billLineItem.create({ data: { maintenanceBillId: bill.id, chargeHead: 'CAM Charge', amount: cam } });
    await prisma.billLineItem.create({ data: { maintenanceBillId: bill.id, chargeHead: 'Water + Power', amount: P(150000) } });
  }

  // ═══════════════════════════════════════════
  // 57. AMENITIES (5) + BOOKINGS
  // ═══════════════════════════════════════════
  const amenityData = [
    { name: 'Conference Room A', desc: 'Executive conference room, Level 3', cap: 20, charge: 500000, opens: '09:00', closes: '21:00' },
    { name: 'Banquet Hall', desc: 'Large event space, Ground Floor', cap: 200, charge: 2500000, opens: '08:00', closes: '23:00' },
    { name: 'Terrace Garden', desc: 'Open-air event space, Rooftop', cap: 100, charge: 1500000, opens: '10:00', closes: '22:00' },
    { name: 'VIP Lounge', desc: 'Premium waiting lounge, Level 1', cap: 15, charge: 0, opens: '10:00', closes: '22:00' },
    { name: 'Multi-purpose Hall', desc: 'Yoga, training, workshops', cap: 50, charge: 300000, opens: '06:00', closes: '22:00' },
  ];
  for (const am of amenityData) {
    const amenity = await prisma.amenity.create({
      data: { projectId: pid, name: am.name, description: am.desc, maxCapacity: am.cap, bookingCharge: P(am.charge), opensAt: am.opens, closesAt: am.closes },
    });
    if (residents.length > 0) {
      await prisma.facilityBooking.create({
        data: { amenityId: amenity.id, residentId: residents[0].id, bookingDate: dateOnly(daysAgo(-3)), startTime: '10:00', endTime: '12:00', amount: P(am.charge) },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 58. ASSETS (25)
  // ═══════════════════════════════════════════
  const assetData: Array<{ name: string; cat: string; make: string; status: string }> = [
    { name: 'DG Set 1', cat: 'GENERATOR', make: 'Cummins', status: 'OPERATIONAL' },
    { name: 'DG Set 2', cat: 'GENERATOR', make: 'Cummins', status: 'OPERATIONAL' },
    { name: 'DG Set 3', cat: 'GENERATOR', make: 'Cummins', status: 'UNDER_MAINTENANCE' },
    { name: 'DG Set 4', cat: 'GENERATOR', make: 'Cummins', status: 'OPERATIONAL' },
    { name: 'Elevator 1', cat: 'ELEVATOR', make: 'Otis', status: 'OPERATIONAL' },
    { name: 'Elevator 2', cat: 'ELEVATOR', make: 'Otis', status: 'OPERATIONAL' },
    { name: 'Elevator 3', cat: 'ELEVATOR', make: 'Otis', status: 'UNDER_MAINTENANCE' },
    { name: 'Elevator 4', cat: 'ELEVATOR', make: 'Otis', status: 'OPERATIONAL' },
    { name: 'STP Unit 1', cat: 'STP', make: 'Thermax', status: 'OPERATIONAL' },
    { name: 'STP Unit 2', cat: 'STP', make: 'Thermax', status: 'OPERATIONAL' },
    { name: 'Transformer 1', cat: 'TRANSFORMER', make: 'Schneider', status: 'OPERATIONAL' },
    { name: 'Transformer 2', cat: 'TRANSFORMER', make: 'Schneider', status: 'OPERATIONAL' },
    { name: 'Fire Pump 1', cat: 'FIRE_SYSTEM', make: 'Kirloskar', status: 'OPERATIONAL' },
    { name: 'Fire Pump 2', cat: 'FIRE_SYSTEM', make: 'Kirloskar', status: 'OPERATIONAL' },
    { name: 'Chiller Plant 1', cat: 'AC_SYSTEM', make: 'Voltas', status: 'OPERATIONAL' },
    { name: 'Chiller Plant 2', cat: 'AC_SYSTEM', make: 'Voltas', status: 'OPERATIONAL' },
    { name: 'Solar Plant', cat: 'SOLAR_PANEL', make: 'Tata Power Solar', status: 'OPERATIONAL' },
    { name: 'CCTV System Zone 1', cat: 'CCTV', make: 'Hikvision', status: 'OPERATIONAL' },
    { name: 'CCTV System Zone 2', cat: 'CCTV', make: 'Hikvision', status: 'OPERATIONAL' },
    { name: 'CCTV System Zone 3', cat: 'CCTV', make: 'Hikvision', status: 'BREAKDOWN' },
    { name: 'Boom Barrier Gate 1', cat: 'BOOM_BARRIER', make: 'FAAC', status: 'OPERATIONAL' },
    { name: 'Boom Barrier Gate 2', cat: 'BOOM_BARRIER', make: 'FAAC', status: 'OPERATIONAL' },
    { name: 'Access Control', cat: 'ACCESS_CONTROL', make: 'HID', status: 'OPERATIONAL' },
    { name: 'Water Pump 1', cat: 'PUMP', make: 'Grundfos', status: 'OPERATIONAL' },
    { name: 'Water Pump 2', cat: 'PUMP', make: 'Grundfos', status: 'OPERATIONAL' },
  ];
  for (let i = 0; i < assetData.length; i++) {
    const a = assetData[i];
    const asset = await prisma.asset.create({
      data: {
        name: a.name, assetCode: `AST-${String(i + 1).padStart(4, '0')}`, projectId: pid,
        category: a.cat as never, make: a.make, status: a.status as never,
        location: towers[i % towers.length].name,
        purchaseDate: new Date('2007-01-01'), purchaseCost: P(500000 + i * 100000),
        warrantyExpiry: new Date('2027-01-01'),
        amcVendor: contractorData[i % contractorData.length].name,
        amcStartDate: new Date('2026-01-01'), amcEndDate: new Date('2026-12-31'),
        amcCost: P(50000 + i * 10000),
        lastServiceDate: daysAgo(30), nextServiceDate: daysAgo(-60),
      },
    });
    await prisma.assetMaintenanceLog.create({
      data: { assetId: asset.id, type: 'PREVENTIVE', description: 'Routine service', cost: P(5000), performedBy: contractorData[i % contractorData.length].name, performedDate: daysAgo(30), nextDueDate: daysAgo(-60) },
    });
  }

  // ═══════════════════════════════════════════
  // 59. HELPDESK TICKETS (30)
  // ═══════════════════════════════════════════
  const ticketCats: Array<'PLUMBING' | 'ELECTRICAL' | 'CIVIL' | 'CARPENTRY' | 'PEST_CONTROL' | 'ELEVATOR' | 'SECURITY' | 'HOUSEKEEPING' | 'AC_HVAC' | 'PARKING'> = ['PLUMBING', 'ELECTRICAL', 'CIVIL', 'CARPENTRY', 'PEST_CONTROL', 'ELEVATOR', 'SECURITY', 'HOUSEKEEPING', 'AC_HVAC', 'PARKING'];
  const ticketPris: Array<'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW'> = ['URGENT', 'HIGH', 'MEDIUM', 'LOW'];
  const ticketStats: Array<'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'> = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
  for (let i = 0; i < 30; i++) {
    const st = ticketStats[i % ticketStats.length];
    const ticket = await prisma.helpdeskTicket.create({
      data: {
        ticketNumber: `HD-2026-${String(i + 1).padStart(4, '0')}`,
        projectId: pid,
        residentId: residents[i % residents.length].id,
        createdById: facMgr.id,
        category: ticketCats[i % ticketCats.length],
        priority: ticketPris[i % ticketPris.length],
        subject: `${ticketCats[i % ticketCats.length]} issue in ${towers[i % towers.length].name}`,
        description: `Reported ${ticketCats[i % ticketCats.length].toLowerCase()} problem requiring attention.`,
        location: `${towers[i % towers.length].name} Level ${i % 4}`,
        assignedToId: tech.id,
        status: st,
        slaDueAt: hoursAgo(-24 + i),
        slaBreached: i < 5,
        resolvedAt: st === 'RESOLVED' || st === 'CLOSED' ? daysAgo(1) : undefined,
        closedAt: st === 'CLOSED' ? daysAgo(0) : undefined,
        createdAt: daysAgo(i + 1),
      },
    });
    await prisma.ticketComment.create({ data: { ticketId: ticket.id, body: 'Acknowledged. Will inspect shortly.', authorId: tech.id } });
  }

  // ═══════════════════════════════════════════
  // 60. HOUSEKEEPING (30 tasks)
  // ═══════════════════════════════════════════
  const hkAreas = ['Lobby', 'Level 1 Washroom', 'Level 2 Washroom', 'Food Court', 'Parking B1', 'Parking B2', 'Escalator Area', 'Elevator Lobby', 'Terrace', 'Loading Bay'];
  const hkTasks: Array<{ task: string; freq: string }> = [
    { task: 'Mopping', freq: '4x daily' }, { task: 'Dusting', freq: '2x daily' }, { task: 'Deep cleaning', freq: 'Weekly' },
  ];
  for (let i = 0; i < 30; i++) {
    const area = hkAreas[i % hkAreas.length];
    const hkt = hkTasks[i % hkTasks.length];
    const task = await prisma.housekeepingTask.create({
      data: { projectId: pid, area, taskName: hkt.task, frequency: hkt.freq, shift: shifts[i % 3].name, assignedTo: empData[3 + (i % 2)].name },
    });
    for (let d = 0; d < 7; d++) {
      await prisma.housekeepingCompletion.create({
        data: { taskId: task.id, date: dateOnly(daysAgo(d)), completedAt: d < 6 ? hoursAgo(d * 24 + 2) : undefined, status: d < 6 ? 'COMPLETED' : 'PENDING' },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 61. GARDENING (8)
  // ═══════════════════════════════════════════
  const gardenZones = ['Lobby Entrance', 'Atrium', 'Terrace Garden', 'External Landscaping', 'Fountain Area', 'Parking Green Belt', 'Rooftop', 'Side Entrance'];
  for (let i = 0; i < 8; i++) {
    await prisma.gardeningTask.create({
      data: { projectId: pid, zone: gardenZones[i], activity: ['Watering', 'Pruning', 'Fertilizing', 'Pest treatment', 'New planting', 'Lawn mowing', 'Hedge trimming', 'Seasonal planting'][i], frequency: ['Daily', 'Weekly', 'Monthly', 'Quarterly'][i % 4], assignedTo: 'Garden Team', nextDueDate: daysAgo(-7 + i) },
    });
  }

  // ═══════════════════════════════════════════
  // 62. WASTE LOGS (30 days)
  // ═══════════════════════════════════════════
  for (let d = 0; d < 30; d++) {
    const dt = dateOnly(daysAgo(d));
    await prisma.wasteLog.create({ data: { projectId: pid, date: dt, wasteType: 'DRY', quantity: 800 + Math.floor(Math.random() * 400), unit: 'kg', vendorName: 'CleanCity Services' } });
    await prisma.wasteLog.create({ data: { projectId: pid, date: dt, wasteType: 'WET', quantity: 400 + Math.floor(Math.random() * 200), unit: 'kg', vendorName: 'GreenWaste Solutions' } });
  }

  // ═══════════════════════════════════════════
  // 63. PATROL CHECKPOINTS (15) + LOGS
  // ═══════════════════════════════════════════
  const checkpointNames = ['Main Gate', 'B1 Parking', 'B2 Parking', 'B3 Parking', 'Ground East', 'Ground West', 'Level 1 East', 'Level 1 West', 'Level 2 East', 'Level 2 West', 'Level 3 Food Court', 'Terrace', 'Loading Bay', 'Fire Control Room', 'Server Room'];
  const checkpoints: Array<{ id: string }> = [];
  for (let i = 0; i < checkpointNames.length; i++) {
    const cp = await prisma.patrolCheckpoint.create({
      data: { projectId: pid, name: checkpointNames[i], qrCode: `QR-PPM-${String(i + 1).padStart(3, '0')}`, location: checkpointNames[i], sortOrder: i },
    });
    checkpoints.push({ id: cp.id });
  }

  for (let d = 0; d < 7; d++) {
    for (let s = 0; s < 3; s++) {
      for (let c = 0; c < checkpoints.length; c++) {
        const missed = Math.random() < 0.05;
        if (!missed) {
          await prisma.patrolLog.create({
            data: { projectId: pid, guardId: employees[11 + (s % 4)].id, checkpointId: checkpoints[c].id, scannedAt: new Date(daysAgo(d).getTime() + (s * 8 + c * 0.5) * 3600000) },
          });
        }
      }
    }
  }

  // ═══════════════════════════════════════════
  // 64. GUARD INCIDENTS (5)
  // ═══════════════════════════════════════════
  const guardIncidents = [
    { type: 'Unauthorized Entry', desc: 'Vendor attempted entry without pass', loc: 'Main Gate', action: 'Stopped and documented' },
    { type: 'EMERGENCY', desc: 'Visitor fainted in food court — SOS triggered', loc: 'Level 3 Food Court', action: 'First aid + ambulance called' },
    { type: 'Fire Alarm False', desc: 'False alarm from smoke detector L2', loc: 'Level 2 East', action: 'Reset after inspection' },
    { type: 'EMERGENCY', desc: 'Child separated from parents at Level 2', loc: 'Level 2 West', action: 'Child found and reunited within 10 minutes' },
    { type: 'Theft Attempt', desc: 'Shoplifting attempt in electronics store', loc: 'Skyzone', action: 'Person detained, police informed' },
  ];
  for (const gi of guardIncidents) {
    await prisma.guardIncident.create({
      data: { projectId: pid, guardId: guard.id, type: gi.type, description: gi.desc, location: gi.loc, actionTaken: gi.action, incidentDate: daysAgo(Math.floor(Math.random() * 30)) },
    });
  }
  console.log('Created FMS data.');

  // ═══════════════════════════════════════════
  // 65. UTILITY METERS (20) + READINGS
  // ═══════════════════════════════════════════
  for (let i = 0; i < 20; i++) {
    const mType = i < 5 ? 'ELECTRICITY' : (i < 10 ? 'WATER' : (i < 15 ? 'DG' : 'GAS'));
    const meter = await prisma.utilityMeter.create({
      data: { projectId: pid, meterNumber: `MTR-${mType.slice(0, 3)}-${String(i + 1).padStart(3, '0')}`, meterType: mType, location: i < 15 ? `Common Area Zone ${(i % 4) + 1}` : `Tenant ${tenantBrands[i - 15]?.company || 'N/A'}`, ratePerUnit: P(i < 5 ? 920 : (i < 10 ? 5000 : 2250)) },
    });
    for (let m = 0; m < 3; m++) {
      const prev = 1000 + m * 500 + i * 100;
      const curr = prev + 400 + Math.floor(Math.random() * 200);
      await prisma.meterReading.create({
        data: { meterId: meter.id, readingDate: dateOnly(new Date(`2026-${String(m + 1).padStart(2, '0')}-01`)), previousReading: prev, currentReading: curr, consumption: curr - prev, unit: i < 5 ? 'kWh' : (i < 10 ? 'kL' : 'kWh') },
      });
    }
  }

  // ═══════════════════════════════════════════
  // 66. DG FUEL LOGS (15)
  // ═══════════════════════════════════════════
  for (let i = 0; i < 15; i++) {
    const litres = 5000 + Math.floor(Math.random() * 3000);
    const costPerLitre = P(8500 + Math.floor(Math.random() * 700));
    await prisma.dGFuelLog.create({
      data: { projectId: pid, fillDate: daysAgo(i * 6), litres, costPerLitre, totalCost: costPerLitre * BigInt(litres), runningHours: 40 + Math.floor(Math.random() * 40), vendor: ['Indian Oil', 'BPCL', 'HPCL'][i % 3] },
    });
  }

  // ═══════════════════════════════════════════
  // 67. CASH MANAGEMENT
  // ═══════════════════════════════════════════
  const cashPin = await bcrypt.hash('123456', 12);
  await prisma.cashAccessGrant.create({ data: { orgId: org.id, userId: admin.id, grantedById: admin.id, permission: 'FULL_ACCESS', pinHash: cashPin } });
  await prisma.cashAccessGrant.create({ data: { orgId: org.id, userId: finMgr.id, grantedById: admin.id, permission: 'FULL_ACCESS', pinHash: cashPin } });

  let cashBal = BigInt(0);
  const cashEntries = [
    { type: 'CASH_IN', cat: 'CUSTOMER_TOKEN', party: 'Zara India', amt: 50000000, desc: 'Token advance for unit booking' },
    { type: 'CASH_OUT', cat: 'CONTRACTOR_PAYMENT', party: 'L&T Construction', amt: 30000000, desc: 'Site work partial payment' },
    { type: 'CASH_IN', cat: 'CUSTOMER_BOOKING', party: 'H&M India', amt: 100000000, desc: 'Booking advance received' },
    { type: 'CASH_OUT', cat: 'MATERIAL_PURCHASE', party: 'UltraTech Cement', amt: 15000000, desc: 'Cement purchase' },
    { type: 'CASH_IN', cat: 'BANK_WITHDRAWAL', party: 'SBI Account', amt: 200000000, desc: 'Cash withdrawal for site' },
    { type: 'CASH_OUT', cat: 'LABOUR_PAYMENT', party: 'Daily wage workers', amt: 25000000, desc: 'Weekly wage payment' },
    { type: 'CASH_OUT', cat: 'GOVERNMENT_FEES', party: 'BMC', amt: 5000000, desc: 'License renewal fees' },
    { type: 'CASH_IN', cat: 'CUSTOMER_TOKEN', party: 'Marks & Spencer', amt: 75000000, desc: 'Token for space booking' },
    { type: 'CASH_OUT', cat: 'OFFICE_EXPENSE', party: 'Office supplies', amt: 2000000, desc: 'Stationery and supplies' },
    { type: 'TRANSFER_TO_BANK', cat: 'BANK_DEPOSIT', party: 'SBI Account', amt: 100000000, desc: 'Deposit excess cash to bank' },
  ];
  for (const ce of cashEntries) {
    const amt = P(ce.amt);
    if (ce.type === 'CASH_IN' || ce.type === 'TRANSFER_FROM_BANK') {
      cashBal += amt;
    } else {
      cashBal -= amt;
    }
    await prisma.cashLedger.create({
      data: {
        orgId: org.id, transactionDate: daysAgo(Math.floor(Math.random() * 30)),
        type: ce.type as never, category: ce.cat as never,
        partyName: ce.party, projectId: pid,
        cashIn: ce.type === 'CASH_IN' || ce.type === 'TRANSFER_FROM_BANK' ? amt : BigInt(0),
        cashOut: ce.type === 'CASH_OUT' || ce.type === 'TRANSFER_TO_BANK' ? amt : BigInt(0),
        runningBalance: cashBal,
        description: ce.desc, createdById: finMgr.id, isApproved: true, approvedById: admin.id,
      },
    });
  }

  const imprest = await prisma.pettyCashImprest.create({
    data: { orgId: org.id, projectId: pid, heldById: storeMgr.id, imprestAmount: P(5000000), currentBalance: P(3500000), status: 'ACTIVE' },
  });
  const pcExpenses = ['Tea/coffee for workers', 'Auto rickshaw for site visit', 'Photocopy charges', 'First aid supplies', 'Courier charges'];
  for (let i = 0; i < pcExpenses.length; i++) {
    await prisma.pettyCashExpense.create({
      data: { imprestId: imprest.id, date: daysAgo(i * 3), description: pcExpenses[i], amount: P(30000 + i * 10000), category: 'OFFICE_EXPENSE', isApproved: i < 3, approvedById: i < 3 ? finMgr.id : undefined },
    });
  }
  console.log('Created cash management data.');

  // ═══════════════════════════════════════════
  // 68. AUDIT LOGS (50)
  // ═══════════════════════════════════════════
  const auditActions = ['LOGIN', 'CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'VIEW', 'EXPORT', 'ASSIGN'];
  const auditEntities = ['Lead', 'Booking', 'Payment', 'Ticket', 'Invoice', 'PO', 'RABill', 'User'];
  for (let i = 0; i < 50; i++) {
    await prisma.auditLog.create({
      data: {
        userId: users[i % users.length].id,
        action: auditActions[i % auditActions.length],
        entity: auditEntities[i % auditEntities.length],
        entityId: `entity-${i}`,
        createdAt: hoursAgo(i * 3),
      },
    });
  }

  // ═══════════════════════════════════════════
  // 69. INSPECTION TEMPLATES
  // ═══════════════════════════════════════════
  const templateData = [
    { name: 'Elevator Inspection', cat: 'ELEVATOR', items: ['Cable condition', 'Door operation', 'Emergency phone', 'Lighting', 'Levelling accuracy', 'Brake test', 'Overload sensor', 'Pit cleanliness'] },
    { name: 'DG Inspection', cat: 'GENERATOR', items: ['Oil level', 'Coolant level', 'Battery voltage', 'Belt condition', 'Exhaust system', 'Fuel filter', 'Air filter'] },
    { name: 'Fire System Inspection', cat: 'FIRE_SYSTEM', items: ['Sprinkler test', 'Hydrant pressure', 'Alarm panel', 'Extinguisher expiry', 'Hose reel', 'Emergency lighting'] },
  ];
  for (const tmpl of templateData) {
    const t = await prisma.inspectionTemplate.create({ data: { name: tmpl.name, assetCategory: tmpl.cat } });
    for (let i = 0; i < tmpl.items.length; i++) {
      await prisma.inspectionTemplateItem.create({ data: { templateId: t.id, category: tmpl.cat, item: tmpl.items[i], sortOrder: i } });
    }
  }

  // ═══════════════════════════════════════════
  // 70. SAVED REPORTS
  // ═══════════════════════════════════════════
  const reportNames = ['Monthly Lease Collection', 'Tenant Occupancy Trend', 'Helpdesk SLA Compliance', 'Vendor Payment Aging', 'Construction Progress'];
  for (const rn of reportNames) {
    await prisma.savedReport.create({
      data: { name: rn, entity: 'LeaseInvoice', columns: ['invoiceNumber', 'tenantId', 'netPayable', 'status'], userId: admin.id, orgId: org.id },
    });
  }

  // ═══════════════════════════════════════════
  // 71. NOTIFICATIONS
  // ═══════════════════════════════════════════
  for (let i = 0; i < 12; i++) {
    await prisma.notification.create({
      data: { userId: admin.id, type: ['PAYMENT', 'TICKET', 'APPROVAL', 'ALERT'][i % 4], title: `Notification ${i + 1}`, body: `Action required — item ${i + 1}`, link: '/dashboard', createdAt: hoursAgo(i * 2) },
    });
  }

  // ═══════════════════════════════════════════
  // 72. LICENSE KEY
  // ═══════════════════════════════════════════
  await prisma.licenseKey.create({
    data: { orgId: org.id, key: 'NEEV-ENT-2026-PHOENIX-001', plan: 'ENTERPRISE', expiresAt: new Date('2027-12-31'), isActive: true, activatedAt: new Date('2026-01-01') },
  });

  console.log('\n✅ Phoenix Palladium Mumbai seed complete!');
  console.log(`   Organization: ${org.name} (${org.id})`);
  console.log(`   Project: ${project.name} (${project.id})`);
  console.log(`   Users: ${users.length}`);
  console.log(`   Units: ${units.length}`);
  console.log(`   Tenants: ${tenants.length}`);
  console.log(`   Leases: ${leases.length}`);
  console.log(`   Login: atul.ruia@phoenixmalls.com / Phoenix@2026`);
  console.log(`   Cash PIN: 123456`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
