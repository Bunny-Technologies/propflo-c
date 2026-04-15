export const PROJECT_TYPES = ['RESIDENTIAL', 'COMMERCIAL'] as const;
export type ProjectType = typeof PROJECT_TYPES[number];

export const PROJECT_STATUSES = ['UPCOMING', 'ONGOING', 'COMPLETED', 'NEW_LAUNCH'] as const;
export type ProjectStatus = typeof PROJECT_STATUSES[number];

export const USER_ROLES = ['SUPER_ADMIN', 'ORG_ADMIN', 'PROJECT_MANAGER', 'SALES_HEAD', 'SALES_EXEC', 'SITE_ENGINEER', 'FINANCE_MANAGER', 'FINANCE_EXEC', 'COMMUNITY_MANAGER', 'FACILITY_MANAGER', 'STORE_MANAGER', 'TECHNICIAN', 'SECURITY_GUARD', 'RESIDENT_USER'] as const;
export type UserRole = typeof USER_ROLES[number];

export const UNIT_STATUSES = ['AVAILABLE', 'BLOCKED', 'BOOKED', 'SOLD', 'LEASED', 'OCCUPIED'] as const;
export type UnitStatus = typeof UNIT_STATUSES[number];

export const BHK_TYPES = ['ONE_BHK', 'TWO_BHK', 'THREE_BHK', 'FOUR_BHK', 'PENTHOUSE', 'STUDIO'] as const;
export type BHKType = typeof BHK_TYPES[number];

export const LEAD_STATUSES = ['NEW', 'CONTACTED', 'SITE_VISIT_SCHEDULED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'CONVERTED', 'LOST', 'JUNK'] as const;
export type LeadStatus = typeof LEAD_STATUSES[number];

export const LEAD_SOURCES = ['WEBSITE', 'WALK_IN', 'REFERRAL', 'BROKER', 'NINETY_NINE_ACRES', 'MAGICBRICKS', 'HOUSING_DOT_COM', 'FACEBOOK', 'GOOGLE_ADS', 'JUST_DIAL', 'COLD_CALL', 'NEWSPAPER', 'SMS_CAMPAIGN'] as const;
export type LeadSource = typeof LEAD_SOURCES[number];

export const BOOKING_STATUSES = ['INITIATED', 'TOKEN_PAID', 'AGREEMENT_DRAFT', 'AGREEMENT_SIGNED', 'LOAN_APPLIED', 'LOAN_APPROVED', 'LOAN_REJECTED', 'REGISTRATION_PENDING', 'REGISTERED', 'CANCELLED', 'REFUND_INITIATED', 'REFUND_COMPLETED'] as const;
export type BookingStatus = typeof BOOKING_STATUSES[number];

export const TICKET_STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED', 'REOPENED'] as const;
export type TicketStatus = typeof TICKET_STATUSES[number];

export const TICKET_PRIORITIES = ['URGENT', 'HIGH', 'MEDIUM', 'LOW'] as const;
export type TicketPriority = typeof TICKET_PRIORITIES[number];

export const TICKET_CATEGORIES = ['PLUMBING', 'ELECTRICAL', 'CIVIL', 'CARPENTRY', 'PEST_CONTROL', 'ELEVATOR', 'SECURITY', 'HOUSEKEEPING', 'LANDSCAPING', 'PAINTING', 'WATERPROOFING', 'AC_HVAC', 'INTERCOM', 'PARKING', 'OTHER'] as const;
export type TicketCategory = typeof TICKET_CATEGORIES[number];

export const VENDOR_CATEGORIES = ['CIVIL', 'ELECTRICAL', 'PLUMBING', 'PAINTING', 'FLOORING', 'ELEVATOR', 'HVAC', 'SECURITY', 'LANDSCAPING', 'INTERIORS', 'WATERPROOFING', 'PEST_CONTROL', 'STRUCTURAL', 'CEMENT_DEALER', 'STEEL_SUPPLIER', 'SAND_SUPPLIER', 'AGGREGATE_SUPPLIER', 'READY_MIX', 'OTHER'] as const;
export type VendorCategory = typeof VENDOR_CATEGORIES[number];

export const PO_STATUSES = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED'] as const;
export type POStatus = typeof PO_STATUSES[number];

export const BILL_STATUSES = ['GENERATED', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'WAIVED'] as const;
export type BillStatus = typeof BILL_STATUSES[number];

export const BHK_LABELS: Record<string, string> = {
  ONE_BHK: '1 BHK', TWO_BHK: '2 BHK', THREE_BHK: '3 BHK',
  FOUR_BHK: '4 BHK', PENTHOUSE: 'Penthouse', STUDIO: 'Studio',
};

export const LEAD_SOURCE_LABELS: Record<string, string> = {
  WEBSITE: 'Website', WALK_IN: 'Walk-in', REFERRAL: 'Referral', BROKER: 'Broker',
  NINETY_NINE_ACRES: '99acres', MAGICBRICKS: 'MagicBricks', HOUSING_DOT_COM: 'Housing.com',
  FACEBOOK: 'Facebook', GOOGLE_ADS: 'Google Ads', JUST_DIAL: 'JustDial',
  COLD_CALL: 'Cold Call', NEWSPAPER: 'Newspaper', SMS_CAMPAIGN: 'SMS Campaign',
};
