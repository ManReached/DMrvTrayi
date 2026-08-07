export interface PermissionModuleConfig {
  id: string;
  label: string;
  routes?: string[];
  legacyKeys?: string[];
}

export const PERMISSION_MODULES: PermissionModuleConfig[] = [
  {
    id: 'Dashboard',
    label: 'Dashboard',
    routes: ['/Dashboard'],
  },
  {
    id: 'Profile',
    label: 'Profile',
    routes: ['/Role', '/User'],
  },
  {
    id: 'Region',
    label: 'Region',
    routes: ['/State', '/District', '/Block', '/Village'],
    legacyKeys: ['Regions'],
  },
  {
    id: 'Practices',
    label: 'Practices',
    routes: ['/Practice'],
    legacyKeys: ['Practice'],
  },
  {
    id: 'Project',
    label: 'Project',
    routes: ['/Projects'],
    legacyKeys: ['Projects'],
  },
  {
    id: 'Clients',
    label: 'Clients',
    routes: ['/Clients'],
  },
  {
    id: 'Data Collector',
    label: 'Data Collector',
    routes: ['/DataCollectors'],
    legacyKeys: ['DataCollectors'],
  },
  {
    id: 'Verification Officer',
    label: 'Verification Officer',
    routes: ['/VerificationOfficers'],
    legacyKeys: ['VerificationOfficers'],
  },
  {
    id: 'Farmer Verification',
    label: 'Farmer Verification',
    routes: ['/Farmers'],
    legacyKeys: ['Farmers'],
  },
  {
    id: 'Data Mapping',
    label: 'Data Mapping',
    routes: ['/FarmerVerification'],
    legacyKeys: ['Farmer Verification'],
  },
  {
    id: 'Configurations',
    label: 'Configurations',
    routes: ['/CropType', '/Crop', '/Seeds', '/Intervention'],
  },
  {
    id: 'Master Screens',
    label: 'Master Screens',
    routes: [
      '/Machinetype',
      '/Machinebrand',
      '/Fertilizer',
      '/SeedTreatment',
      '/SeedTreatmentnames',
      '/Chemicalname',
    ],
    legacyKeys: ['MasterScreens'],
  },
  {
    id: 'Reports',
    label: 'Reports',
    routes: ['/Reports'],
  },
  {
    id: 'Notifications',
    label: 'Notifications',
    routes: ['/Notifications'],
  },
  {
    id: 'DC Transfer',
    label: 'DC Transfer',
    routes: ['/dctransfer', '/dc-transfer'],
    legacyKeys: ['DataCollectorTransfer'],
  },
  {
    id: 'My Profile',
    label: 'My Profile',
    routes: ['/my-profile'],
  },
  {
    id: 'Help & Support',
    label: 'Help & Support',
    routes: ['/help-support'],
  },
  {
    id: 'Notes',
    label: 'Notes',
    routes: ['/Notes'],
  },
];

/**
 * Dynamically generated list of all current permission IDs.
 * Adding a new module to PERMISSION_MODULES automatically updates this list.
 */
export const ALL_PERMISSIONS: string[] = PERMISSION_MODULES.map((mod) => mod.id);

/**
 * Maps legacy permission names from existing role data into updated permission names.
 */
export function mapLegacyPermissions(permissions: any): string[] {
  if (!permissions) return [];

  let list: string[] = [];
  if (Array.isArray(permissions)) {
    list = permissions;
  } else if (typeof permissions === 'string') {
    list = permissions.split(',').map((s) => s.trim());
  } else {
    return [];
  }

  const mappedSet = new Set<string>();

  for (const perm of list) {
    if (!perm) continue;
    const trimmed = perm.trim();

    if (ALL_PERMISSIONS.includes(trimmed)) {
      mappedSet.add(trimmed);
      continue;
    }

    let foundMatch = false;
    for (const mod of PERMISSION_MODULES) {
      if (mod.legacyKeys && mod.legacyKeys.includes(trimmed)) {
        mappedSet.add(mod.id);
        foundMatch = true;
        break;
      }
    }

    if (!foundMatch) {
      mappedSet.add(trimmed);
    }
  }

  return Array.from(mappedSet);
}

/**
 * Helper function to check if a user has access to a permission module (supporting SuperAdmin and legacy keys).
 */
export function hasUserPermission(
  userPermissions: string[] | string | null | undefined,
  permissionId: string
): boolean {
  if (!userPermissions) return false;

  let permList: string[] = [];
  if (typeof userPermissions === 'string') {
    if (userPermissions === 'SuperAdmin') return true;
    permList = userPermissions.split(',').map((s) => s.trim());
  } else if (Array.isArray(userPermissions)) {
    permList = userPermissions;
  }

  if (permList.includes('SuperAdmin')) return true;

  const targetMod = PERMISSION_MODULES.find((m) => m.id === permissionId);
  if (!targetMod) {
    return permList.includes(permissionId);
  }

  if (permList.includes(targetMod.id)) return true;
  if (targetMod.legacyKeys) {
    for (const legacyKey of targetMod.legacyKeys) {
      if (permList.includes(legacyKey)) return true;
    }
  }

  return false;
}
