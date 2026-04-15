export type FieldType = 'string' | 'number' | 'date' | 'enum' | 'boolean';

export interface FieldConfig {
  label: string;
  type: FieldType;
  prismaField?: string;
  enumValues?: string[];
  isMoney?: boolean;
}

export type EntityName =
  | 'Leads'
  | 'Bookings'
  | 'Units'
  | 'Vendors'
  | 'Payments'
  | 'Tickets'
  | 'Bills'
  | 'Employees';

export interface EntityConfig {
  label: string;
  prismaModel: string;
  scopeField: 'projectId' | 'orgId' | 'nested';
  fields: Record<string, FieldConfig>;
}

export const ENTITY_CONFIGS: Record<EntityName, EntityConfig> = {
  Leads: {
    label: 'Leads',
    prismaModel: 'lead',
    scopeField: 'projectId',
    fields: {
      name: { label: 'Name', type: 'string' },
      email: { label: 'Email', type: 'string' },
      phone: { label: 'Phone', type: 'string' },
      source: {
        label: 'Source',
        type: 'enum',
        enumValues: [
          'WEBSITE', 'WALK_IN', 'REFERRAL', 'BROKER', 'NINETY_NINE_ACRES',
          'MAGICBRICKS', 'HOUSING_DOT_COM', 'FACEBOOK', 'GOOGLE_ADS',
          'JUST_DIAL', 'COLD_CALL', 'NEWSPAPER', 'SMS_CAMPAIGN',
        ],
      },
      status: {
        label: 'Status',
        type: 'enum',
        enumValues: [
          'NEW', 'CONTACTED', 'SITE_VISIT_SCHEDULED', 'SITE_VISIT_DONE',
          'NEGOTIATION', 'BOOKING_INITIATED', 'CONVERTED', 'LOST', 'JUNK',
        ],
      },
      interestedBHK: {
        label: 'Interested BHK',
        type: 'enum',
        enumValues: ['ONE_BHK', 'TWO_BHK', 'THREE_BHK', 'FOUR_BHK', 'PENTHOUSE', 'STUDIO'],
      },
      budget: { label: 'Budget', type: 'number', isMoney: true },
      score: { label: 'Score', type: 'number' },
      createdAt: { label: 'Created At', type: 'date' },
    },
  },
  Bookings: {
    label: 'Bookings',
    prismaModel: 'booking',
    scopeField: 'projectId',
    fields: {
      bookingNumber: { label: 'Booking Number', type: 'string' },
      customerName: { label: 'Customer Name', type: 'string' },
      unitNumber: { label: 'Unit Number', type: 'string' },
      totalValue: { label: 'Total Value', type: 'number', isMoney: true },
      paidAmount: { label: 'Paid Amount', type: 'number', isMoney: true },
      status: {
        label: 'Status',
        type: 'enum',
        enumValues: [
          'INITIATED', 'TOKEN_PAID', 'AGREEMENT_DRAFT', 'AGREEMENT_SIGNED',
          'LOAN_APPLIED', 'LOAN_APPROVED', 'LOAN_REJECTED',
          'REGISTRATION_PENDING', 'REGISTERED', 'CANCELLED',
          'REFUND_INITIATED', 'REFUND_COMPLETED',
        ],
      },
      bookingDate: { label: 'Booking Date', type: 'date', prismaField: 'createdAt' },
    },
  },
  Units: {
    label: 'Units',
    prismaModel: 'unit',
    scopeField: 'nested',
    fields: {
      unitNumber: { label: 'Unit Number', type: 'string' },
      bhk: {
        label: 'BHK',
        type: 'enum',
        enumValues: ['ONE_BHK', 'TWO_BHK', 'THREE_BHK', 'FOUR_BHK', 'PENTHOUSE', 'STUDIO'],
      },
      floor: { label: 'Floor', type: 'number' },
      superArea: { label: 'Super Area (sq.ft)', type: 'number' },
      currentPrice: { label: 'Current Price', type: 'number', isMoney: true },
      status: {
        label: 'Status',
        type: 'enum',
        enumValues: ['AVAILABLE', 'BLOCKED', 'BOOKED', 'SOLD', 'LEASED', 'OCCUPIED'],
      },
      facing: {
        label: 'Facing',
        type: 'enum',
        enumValues: [
          'NORTH', 'SOUTH', 'EAST', 'WEST',
          'NORTH_EAST', 'NORTH_WEST', 'SOUTH_EAST', 'SOUTH_WEST',
        ],
      },
    },
  },
  Vendors: {
    label: 'Vendors',
    prismaModel: 'vendor',
    scopeField: 'orgId',
    fields: {
      name: { label: 'Name', type: 'string' },
      companyName: { label: 'Company Name', type: 'string' },
      category: {
        label: 'Category',
        type: 'enum',
        enumValues: [
          'CIVIL', 'ELECTRICAL', 'PLUMBING', 'PAINTING', 'FLOORING',
          'ELEVATOR', 'HVAC', 'SECURITY', 'LANDSCAPING', 'INTERIORS',
          'WATERPROOFING', 'PEST_CONTROL', 'STRUCTURAL', 'CEMENT_DEALER',
          'STEEL_SUPPLIER', 'SAND_SUPPLIER', 'AGGREGATE_SUPPLIER',
          'READY_MIX', 'OTHER',
        ],
      },
      city: { label: 'City', type: 'string' },
      state: { label: 'State', type: 'string' },
      rating: { label: 'Rating', type: 'number' },
      isApproved: { label: 'Approved', type: 'boolean' },
    },
  },
  Payments: {
    label: 'Payments (Milestones)',
    prismaModel: 'paymentMilestone',
    scopeField: 'nested',
    fields: {
      milestoneName: { label: 'Milestone Name', type: 'string', prismaField: 'name' },
      amount: { label: 'Amount', type: 'number', isMoney: true },
      paidAmount: { label: 'Paid Amount', type: 'number', isMoney: true },
      status: {
        label: 'Status',
        type: 'enum',
        enumValues: ['UPCOMING', 'DUE', 'OVERDUE', 'PARTIALLY_PAID', 'PAID'],
      },
      dueDate: { label: 'Due Date', type: 'date' },
    },
  },
  Tickets: {
    label: 'Helpdesk Tickets',
    prismaModel: 'helpdeskTicket',
    scopeField: 'projectId',
    fields: {
      ticketNumber: { label: 'Ticket Number', type: 'string' },
      category: {
        label: 'Category',
        type: 'enum',
        enumValues: [
          'PLUMBING', 'ELECTRICAL', 'CIVIL', 'CARPENTRY', 'PEST_CONTROL',
          'ELEVATOR', 'SECURITY', 'HOUSEKEEPING', 'LANDSCAPING', 'PAINTING',
          'WATERPROOFING', 'AC_HVAC', 'INTERCOM', 'PARKING', 'OTHER',
        ],
      },
      priority: {
        label: 'Priority',
        type: 'enum',
        enumValues: ['URGENT', 'HIGH', 'MEDIUM', 'LOW'],
      },
      status: {
        label: 'Status',
        type: 'enum',
        enumValues: ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED', 'REOPENED'],
      },
      subject: { label: 'Subject', type: 'string' },
      slaBreached: { label: 'SLA Breached', type: 'boolean' },
      createdAt: { label: 'Created At', type: 'date' },
    },
  },
  Bills: {
    label: 'Maintenance Bills',
    prismaModel: 'maintenanceBill',
    scopeField: 'projectId',
    fields: {
      billNumber: { label: 'Bill Number', type: 'string' },
      totalAmount: { label: 'Total Amount', type: 'number', isMoney: true },
      paidAmount: { label: 'Paid Amount', type: 'number', isMoney: true },
      status: {
        label: 'Status',
        type: 'enum',
        enumValues: ['GENERATED', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'WAIVED'],
      },
      month: { label: 'Month', type: 'number' },
      year: { label: 'Year', type: 'number' },
    },
  },
  Employees: {
    label: 'Employees',
    prismaModel: 'employee',
    scopeField: 'projectId',
    fields: {
      name: { label: 'Name', type: 'string' },
      designation: { label: 'Designation', type: 'string' },
      department: { label: 'Department', type: 'string' },
      salary: { label: 'Salary', type: 'number', isMoney: true },
      employeeType: { label: 'Employee Type', type: 'string' },
      isActive: { label: 'Active', type: 'boolean' },
    },
  },
};

export const ENTITY_NAMES: EntityName[] = [
  'Leads', 'Bookings', 'Units', 'Vendors', 'Payments', 'Tickets', 'Bills', 'Employees',
];

export function isValidEntity(entity: string): entity is EntityName {
  return ENTITY_NAMES.includes(entity as EntityName);
}

export function getEntityFields(entity: EntityName): Record<string, FieldConfig> {
  return ENTITY_CONFIGS[entity].fields;
}

export function getNumericFields(entity: EntityName): string[] {
  return Object.entries(ENTITY_CONFIGS[entity].fields)
    .filter(([, f]) => f.type === 'number')
    .map(([key]) => key);
}

export function isWhitelistedField(entity: EntityName, field: string): boolean {
  return field in ENTITY_CONFIGS[entity].fields;
}

export type FilterOperator = 'equals' | 'contains' | 'gt' | 'lt' | 'between';

export interface ReportFilter {
  field: string;
  operator: FilterOperator;
  value: string;
  valueTo?: string;
}

export interface ReportAggregate {
  field: string;
  function: 'count' | 'sum' | 'average';
}

export interface ReportSort {
  field: string;
  direction: 'ASC' | 'DESC';
}

export interface ReportConfig {
  entity: EntityName;
  columns: string[];
  filters: ReportFilter[];
  groupBy?: string;
  aggregates: ReportAggregate[];
  sort?: ReportSort;
}
