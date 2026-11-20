/**
 * Route & Screen Map Resolver - Fase 2.C
 * Mapea y valida las rutas oficiales de 05_SCREEN_MAP.md garantizando roles y accesibilidad.
 */

export type AppRole = 'ANONYMOUS' | 'VIEWER' | 'MODEL' | 'ADMIN';

export interface RouteDefinition {
  path: string;
  allowedRoles: AppRole[];
  requiresAdult: boolean;
  requiresKYC: boolean;
  navSection: 'public' | 'viewer' | 'creator' | 'admin' | 'legal';
}

export const SCREEN_MAP_REGISTRY: Record<string, RouteDefinition> = {
  '/': { path: '/', allowedRoles: ['ANONYMOUS', 'VIEWER', 'MODEL', 'ADMIN'], requiresAdult: false, requiresKYC: false, navSection: 'public' },
  '/age-check': { path: '/age-check', allowedRoles: ['ANONYMOUS'], requiresAdult: false, requiresKYC: false, navSection: 'public' },
  '/auth/login': { path: '/auth/login', allowedRoles: ['ANONYMOUS'], requiresAdult: false, requiresKYC: false, navSection: 'public' },
  '/auth/signup': { path: '/auth/signup', allowedRoles: ['ANONYMOUS'], requiresAdult: false, requiresKYC: false, navSection: 'public' },
  '/discover': { path: '/discover', allowedRoles: ['VIEWER', 'MODEL', 'ADMIN'], requiresAdult: true, requiresKYC: false, navSection: 'viewer' },
  '/live': { path: '/live', allowedRoles: ['VIEWER', 'MODEL', 'ADMIN'], requiresAdult: true, requiresKYC: false, navSection: 'viewer' },
  '/wallet': { path: '/wallet', allowedRoles: ['VIEWER'], requiresAdult: true, requiresKYC: false, navSection: 'viewer' },
  '/creator/onboarding': { path: '/creator/onboarding', allowedRoles: ['VIEWER', 'MODEL'], requiresAdult: true, requiresKYC: false, navSection: 'creator' },
  '/creator/dashboard': { path: '/creator/dashboard', allowedRoles: ['MODEL'], requiresAdult: true, requiresKYC: true, navSection: 'creator' },
  '/creator/studio': { path: '/creator/studio', allowedRoles: ['MODEL'], requiresAdult: true, requiresKYC: true, navSection: 'creator' },
  '/admin': { path: '/admin', allowedRoles: ['ADMIN'], requiresAdult: true, requiresKYC: false, navSection: 'admin' },
  '/legal': { path: '/legal', allowedRoles: ['ANONYMOUS', 'VIEWER', 'MODEL', 'ADMIN'], requiresAdult: false, requiresKYC: false, navSection: 'legal' },
};

export function resolveRouteAccess(
  path: string,
  user: { role: AppRole; isAdult: boolean; hasKYC: boolean }
): { allowed: boolean; redirectTo?: string; reason?: string } {
  const route = SCREEN_MAP_REGISTRY[path];
  if (!route) {
    return { allowed: false, redirectTo: '/', reason: 'Ruta no encontrada' };
  }

  if (route.requiresAdult && !user.isAdult) {
    return { allowed: false, redirectTo: '/age-check', reason: 'Requiere confirmación de mayoría de edad' };
  }

  if (route.requiresKYC && !user.hasKYC) {
    return { allowed: false, redirectTo: '/creator/onboarding', reason: 'Requiere verificación KYC aprobada' };
  }

  if (!route.allowedRoles.includes(user.role)) {
    return { allowed: false, redirectTo: '/auth/login', reason: 'Rol no autorizado para acceder a esta ruta' };
  }

  return { allowed: true };
}
