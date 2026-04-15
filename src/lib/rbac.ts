type Permission = 'read' | 'write' | 'delete' | 'approve';
type Module = 'legal' | 'design' | 'construction' | 'procurement' | 'store' |
  'sales' | 'leasing' | 'finance' | 'handover' | 'community' | 'billing' |
  'facilities' | 'guard' | 'utilities' | 'hr' | 'settings';

const ALL_MODULES: Module[] = ['legal','design','construction','procurement','store','sales','leasing',
  'finance','handover','community','billing','facilities','guard','utilities','hr','settings'];

const ALL_PERMISSIONS: Permission[] = ['read','write','delete','approve'];

function allModulePerms(): Record<Module, Permission[]> {
  return Object.fromEntries(ALL_MODULES.map(m => [m, [...ALL_PERMISSIONS]])) as Record<Module, Permission[]>;
}

function noPerms(): Record<Module, Permission[]> {
  return Object.fromEntries(ALL_MODULES.map(m => [m, [] as Permission[]])) as Record<Module, Permission[]>;
}

const ROLE_PERMISSIONS: Record<string, Record<Module, Permission[]>> = {
  SUPER_ADMIN: allModulePerms(),
  ORG_ADMIN: allModulePerms(),
  PROJECT_MANAGER: {
    legal: ['read','write'], design: ['read','write','approve'],
    construction: ['read','write','approve'], procurement: ['read','write','approve'],
    store: ['read','write'], sales: ['read','write'], leasing: ['read','write'],
    finance: ['read'], handover: ['read','write'], community: ['read'],
    billing: ['read'], facilities: ['read','write'], guard: ['read'],
    utilities: ['read'], hr: ['read','write'], settings: ['read'],
  },
  SALES_HEAD: {
    ...noPerms(),
    sales: ['read','write','approve'], settings: ['read'],
  },
  SALES_EXEC: {
    ...noPerms(),
    sales: ['read','write'], settings: ['read'],
  },
  SITE_ENGINEER: {
    ...noPerms(),
    construction: ['read','write'], procurement: ['read','write'],
    store: ['read','write'], design: ['read'], handover: ['read','write'],
    facilities: ['read'], utilities: ['read'], settings: ['read'],
  },
  FINANCE_MANAGER: {
    ...noPerms(),
    finance: ['read','write','approve'], sales: ['read'], leasing: ['read'],
    billing: ['read','write'], procurement: ['read'], settings: ['read'],
  },
  FINANCE_EXEC: {
    ...noPerms(),
    finance: ['read','write'], sales: ['read'], leasing: ['read'],
    billing: ['read'], settings: ['read'],
  },
  COMMUNITY_MANAGER: {
    ...noPerms(),
    community: ['read','write','approve'], billing: ['read','write'],
    facilities: ['read','write'], guard: ['read'], settings: ['read'],
  },
  FACILITY_MANAGER: {
    ...noPerms(),
    facilities: ['read','write','approve'], community: ['read'],
    guard: ['read','write'], utilities: ['read','write'], settings: ['read'],
  },
  STORE_MANAGER: {
    ...noPerms(),
    store: ['read','write','approve'], procurement: ['read','write'],
    settings: ['read'],
  },
  TECHNICIAN: {
    ...noPerms(),
    facilities: ['read','write'], settings: ['read'],
  },
  SECURITY_GUARD: {
    ...noPerms(),
    guard: ['read','write'], community: ['read'], settings: ['read'],
  },
  RESIDENT_USER: {
    ...noPerms(),
    community: ['read'], billing: ['read'], facilities: ['read','write'],
    settings: ['read'],
  },
};

export function hasPermission(
  role: string,
  module: Module,
  permission: Permission
): boolean {
  const rolePerms = ROLE_PERMISSIONS[role];
  if (!rolePerms) return false;
  return rolePerms[module]?.includes(permission) ?? false;
}

export type { Permission, Module };
