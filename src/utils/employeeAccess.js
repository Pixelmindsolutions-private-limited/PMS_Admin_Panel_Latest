export const getLoginDetails = () => {
  try {
    return JSON.parse(sessionStorage.getItem("loginDetails") || "null");
  } catch (error) {
    console.error("Failed to parse login details:", error);
    return null;
  }
};

export const isAdminUser = (user = getLoginDetails()) =>
  String(user?.role || "").trim().toLowerCase() === "admin";

const ACTION_ALIASES = {
  add: ["add", "create"],
  create: ["create", "add"],
  export: ["export", "download"],
  download: ["download", "export"],
};

const COMPONENT_ALIASES = {
  staffManagement: ["staffManagement", "staff"],
  assignedWorks: ["assignedWorks", "assigned-works"],
  workSession: ["workSession", "work-session"],
  employeeAccess: ["employeeAccess", "employee-access"],
};

const getModulePermissions = (user, component) => {
  const modulePermissions = user?.modulePermissions ?? user?.accessibleModules;
  const aliases = COMPONENT_ALIASES[component] || [component];

  if (Array.isArray(modulePermissions)) {
    const module = modulePermissions.find(
      (entry) => entry && typeof entry === "object" && aliases.includes(entry.component),
    );
    if (module) return module;
    if (modulePermissions.some((entry) => aliases.includes(entry))) {
      return { component, items: [{ name: "*", permission: ["view"] }] };
    }
    return null;
  }

  if (!modulePermissions || typeof modulePermissions !== "object") return null;

  const moduleKey = aliases.find((alias) =>
    Object.prototype.hasOwnProperty.call(modulePermissions, alias),
  );
  if (!moduleKey) return null;

  const legacyPermissions = modulePermissions[moduleKey];
  if (Array.isArray(legacyPermissions)) {
    return {
      component,
      items: [{ name: "*", permission: legacyPermissions }],
    };
  }
  if (typeof legacyPermissions === "string") {
    return {
      component,
      items: [{ name: "*", permission: [legacyPermissions] }],
    };
  }
  if (typeof legacyPermissions === "boolean") {
    return {
      component,
      items: [{ name: "*", permission: legacyPermissions ? ["view"] : [] }],
    };
  }
  if (legacyPermissions && typeof legacyPermissions === "object") {
    if (Array.isArray(legacyPermissions.items)) return legacyPermissions;
    return {
      component,
      items: Object.entries(legacyPermissions).map(([name, permissions]) => ({
        name,
        permission: Array.isArray(permissions)
          ? permissions
          : typeof permissions === "string"
            ? [permissions]
            : permissions
              ? ["view"]
              : [],
      })),
    };
  }

  return null;
};

const getItemPermissions = (module, itemName) => {
  if (!Array.isArray(module?.items)) return [];
  const item = module.items.find(
    (entry) => entry.name === itemName || entry.name === "*",
  );
  if (Array.isArray(item?.permission)) return item.permission;
  return typeof item?.permission === "string" ? [item.permission] : [];
};

export const hasEmployeePermission = (
  component,
  itemName,
  action,
  user = getLoginDetails(),
) => {
  if (isAdminUser(user)) return true;

  const isWriteAction = ["add", "create", "edit", "delete"].includes(action);
  if (!user || (user.isReadOnly && isWriteAction)) return false;

  const module = getModulePermissions(user, component);
  const grantedActions = getItemPermissions(module, itemName);
  const acceptedActions = ACTION_ALIASES[action] || [action];

  return acceptedActions.some((permission) => grantedActions.includes(permission));
};

export const hasAnyEmployeePermission = (
  component,
  user = getLoginDetails(),
  itemName,
) => {
  if (isAdminUser(user)) return true;
  if (!user) return false;

  const module = getModulePermissions(user, component);
  if (!Array.isArray(module?.items)) return false;
  return module.items.some((item) => {
    if (itemName && item.name !== itemName && item.name !== "*") return false;
    const permissions = getItemPermissions(
      { items: [item] },
      item.name || itemName,
    );
    return permissions.some(
      (permission) =>
        !user.isReadOnly ||
        !["add", "create", "edit", "delete"].includes(permission),
    );
  });
};
