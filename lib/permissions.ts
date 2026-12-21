export type AdminRole = 'SUPER_ADMIN' | 'MANAGER' | 'EDITOR';

export type Permission =
  | 'dashboard:view'
  | 'bookings:read'
  | 'bookings:write'
  | 'bookings:delete'
  | 'bookings:export'
  | 'catalog:read'
  | 'catalog:write'
  | 'catalog:delete'
  | 'media:write'
  | 'media:delete'
  | 'content:write'
  | 'settings:read'
  | 'settings:write'
  | 'email:manage'
  | 'users:manage'
  | 'github:manage'
  | 'security:own';

const ALL_PERMISSIONS: Permission[] = [
  'dashboard:view', 'bookings:read', 'bookings:write', 'bookings:delete', 'bookings:export',
  'catalog:read', 'catalog:write', 'catalog:delete', 'media:write', 'media:delete',
  'content:write', 'settings:read', 'settings:write', 'email:manage', 'users:manage',
  'github:manage', 'security:own'
];

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  MANAGER: [
    'dashboard:view', 'bookings:read', 'bookings:write', 'bookings:export',
    'catalog:read', 'catalog:write', 'catalog:delete', 'media:write', 'media:delete',
    'content:write', 'security:own'
  ],
  EDITOR: [
    'dashboard:view', 'catalog:read', 'catalog:write',
    'media:write', 'content:write', 'security:own'
  ]
};

export function isAdminRole(role: string): role is AdminRole {
  return role === 'SUPER_ADMIN' || role === 'MANAGER' || role === 'EDITOR';
}

export function hasPermission(role: string, permission: Permission): boolean {
  if (!isAdminRole(role)) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Super Administrator',
  MANAGER: 'Operations Manager',
  EDITOR: 'Content Editor'
};

export const BOOKING_STATUSES = ['New', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PACKAGE_CATEGORIES = [
  'Kashmir family packages',
  'Honeymoon packages',
  'Luxury Kashmir tours',
  'Budget-friendly tours',
  'Adventure tours',
  'Group tours',
  'Customized tours',
  'Weekend packages'
] as const;

export const HOTEL_CATEGORIES_FORM = [
  'Budget-friendly (2–3★)',
  '3★ Deluxe',
  '4★ Premium',
  '5★ Luxury',
  'Boutique Heritage',
  'Deluxe Houseboat'
];

export const VEHICLE_CORE_CATEGORIES = ['Sedan', 'SUV', 'Innova', 'Tempo Traveller', 'Luxury'] as const;
