import { NextResponse } from 'next/server';

const spec = {
  openapi: '3.0.3',
  info: {
    title: 'Neev API',
    version: '1.0.0',
    description: 'Enterprise Real Estate Platform API — manages sales, leasing, facilities, construction, procurement, finance, and community modules.',
    contact: { name: 'Neev Support', email: 'support@neev.city' },
  },
  servers: [
    { url: '/api', description: 'Current server' },
  ],
  tags: [
    { name: 'Auth', description: 'Authentication endpoints' },
    { name: 'Sales', description: 'Leads, units, bookings, site visits, channel partners' },
    { name: 'Leasing', description: 'Tenants, leases, invoices, occupancy' },
    { name: 'Finance', description: 'Collections, budgets, payments, escrow, GST' },
    { name: 'Facilities', description: 'Helpdesk, assets, housekeeping, waste management' },
    { name: 'Construction', description: 'Tasks, DPR, contractors, RA bills, quality, safety' },
    { name: 'Procurement', description: 'Materials, vendors, POs, requisitions, RFQ' },
    { name: 'Community', description: 'Visitors, notices, polls, events, discussions' },
    { name: 'HR', description: 'Employees, attendance, payroll, leaves' },
    { name: 'Admin', description: 'Organizations, licenses, system settings' },
    { name: 'System', description: 'Health check, search, notifications' },
  ],
  paths: {
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        requestBody: { content: { 'application/json': { schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 1 } } } } } },
        responses: { '200': { description: 'Login success, sets neev-token cookie' }, '401': { description: 'Invalid credentials' } },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register new organization',
        requestBody: { content: { 'application/json': { schema: { type: 'object', required: ['name', 'email', 'password', 'orgName'], properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 8 }, orgName: { type: 'string' } } } } } },
        responses: { '201': { description: 'Organization and user created' } },
      },
    },
    '/sales/leads': {
      get: {
        tags: ['Sales'],
        summary: 'List leads',
        parameters: [
          { name: 'projectId', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['NEW', 'CONTACTED', 'SITE_VISIT_SCHEDULED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'CONVERTED', 'LOST'] } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Paginated list of leads' } },
      },
      post: {
        tags: ['Sales'],
        summary: 'Create lead',
        requestBody: { content: { 'application/json': { schema: { type: 'object', required: ['name', 'phone', 'source', 'projectId', 'createdById'], properties: { name: { type: 'string' }, phone: { type: 'string', pattern: '^\\+91\\d{10}$' }, source: { type: 'string' }, projectId: { type: 'string' }, email: { type: 'string' } } } } } },
        responses: { '201': { description: 'Lead created' }, '400': { description: 'Validation error' } },
      },
    },
    '/sales/units': {
      get: {
        tags: ['Sales'],
        summary: 'List units',
        parameters: [
          { name: 'projectId', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['AVAILABLE', 'BOOKED', 'SOLD', 'BLOCKED', 'LOCKED'] } },
        ],
        responses: { '200': { description: 'List of units' } },
      },
    },
    '/sales/bookings': {
      get: { tags: ['Sales'], summary: 'List bookings', responses: { '200': { description: 'List of bookings' } } },
      post: { tags: ['Sales'], summary: 'Create booking', responses: { '201': { description: 'Booking created' } } },
    },
    '/leasing/tenants': {
      get: { tags: ['Leasing'], summary: 'List tenants', responses: { '200': { description: 'List of tenants' } } },
      post: { tags: ['Leasing'], summary: 'Create tenant', responses: { '201': { description: 'Tenant created' } } },
    },
    '/leasing/leases': {
      get: { tags: ['Leasing'], summary: 'List leases', responses: { '200': { description: 'List of leases' } } },
      post: { tags: ['Leasing'], summary: 'Create lease', responses: { '201': { description: 'Lease created' } } },
    },
    '/leasing/invoices': {
      get: { tags: ['Leasing'], summary: 'List invoices', responses: { '200': { description: 'Paginated list of invoices' } } },
    },
    '/facilities/helpdesk': {
      get: { tags: ['Facilities'], summary: 'List helpdesk tickets', parameters: [{ name: 'status', in: 'query', schema: { type: 'string' } }], responses: { '200': { description: 'List of tickets' } } },
      post: { tags: ['Facilities'], summary: 'Create ticket', responses: { '201': { description: 'Ticket created' } } },
    },
    '/facilities/assets': {
      get: { tags: ['Facilities'], summary: 'List assets', responses: { '200': { description: 'List of assets' } } },
    },
    '/construction/tasks': {
      get: { tags: ['Construction'], summary: 'List construction tasks', responses: { '200': { description: 'Task list' } } },
    },
    '/construction/dpr': {
      get: { tags: ['Construction'], summary: 'List DPR entries', responses: { '200': { description: 'Daily progress reports' } } },
    },
    '/procurement/purchase-orders': {
      get: { tags: ['Procurement'], summary: 'List purchase orders', responses: { '200': { description: 'PO list' } } },
      post: { tags: ['Procurement'], summary: 'Create purchase order', responses: { '201': { description: 'PO created' } } },
    },
    '/procurement/vendors': {
      get: { tags: ['Procurement'], summary: 'List vendors', responses: { '200': { description: 'Vendor list' } } },
    },
    '/finance/collections': {
      get: { tags: ['Finance'], summary: 'List payment collections', responses: { '200': { description: 'Collections list' } } },
    },
    '/community/visitors': {
      get: { tags: ['Community'], summary: 'List visitors', responses: { '200': { description: 'Visitor list' } } },
      post: { tags: ['Community'], summary: 'Register visitor', responses: { '201': { description: 'Visitor registered' } } },
    },
    '/hr/employees': {
      get: { tags: ['HR'], summary: 'List employees', responses: { '200': { description: 'Employee list' } } },
    },
    '/admin/organizations': {
      get: { tags: ['Admin'], summary: 'List organizations', responses: { '200': { description: 'Organization list' } } },
    },
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        description: 'Returns database connectivity and memory status',
        responses: {
          '200': { description: 'All systems healthy', content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string', enum: ['healthy', 'degraded'] }, checks: { type: 'object' }, uptime: { type: 'number' } } } } } },
          '503': { description: 'One or more systems degraded' },
        },
      },
    },
    '/search': {
      get: {
        tags: ['System'],
        summary: 'Global search',
        parameters: [{ name: 'q', in: 'query', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Search results across all modules' } },
      },
    },
  },
  components: {
    securitySchemes: {
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'neev-token' },
    },
  },
  security: [{ cookieAuth: [] }],
};

export async function GET() {
  return NextResponse.json(spec);
}
