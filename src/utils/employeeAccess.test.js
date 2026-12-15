import {
  hasAnyEmployeePermission,
  hasEmployeePermission,
} from "./employeeAccess";

const user = {
  role: "Staff",
  isReadOnly: false,
  modulePermissions: [
    {
      component: "clients",
      items: [
        {
          name: "All Clients",
          permission: ["view", "edit", "export"],
        },
      ],
    },
  ],
};

describe("hasEmployeePermission", () => {
  it("checks the requested module, item, and action", () => {
    expect(hasEmployeePermission("clients", "All Clients", "edit", user)).toBe(true);
    expect(hasEmployeePermission("clients", "All Clients", "delete", user)).toBe(false);
    expect(hasEmployeePermission("projects", "All Projects", "view", user)).toBe(false);
  });

  it("supports add/create and export/download aliases", () => {
    const userWithAliases = {
      ...user,
      modulePermissions: [
        {
          component: "clients",
          items: [{ name: "All Clients", permission: ["create", "download"] }],
        },
      ],
    };

    expect(hasEmployeePermission("clients", "All Clients", "add", userWithAliases)).toBe(true);
    expect(hasEmployeePermission("clients", "All Clients", "export", userWithAliases)).toBe(true);
  });

  it("denies writes in read-only mode while preserving view access", () => {
    const readOnlyUser = { ...user, isReadOnly: true };

    expect(hasEmployeePermission("clients", "All Clients", "view", readOnlyUser)).toBe(true);
    expect(hasEmployeePermission("clients", "All Clients", "edit", readOnlyUser)).toBe(false);
  });

  it("allows administrators regardless of module permissions", () => {
    const admin = { role: "Admin", modulePermissions: [] };

    expect(hasEmployeePermission("clients", "All Clients", "delete", admin)).toBe(true);
  });

  it("recognizes action-only module access and legacy component keys", () => {
    const actionOnlyUser = {
      role: "Staff",
      modulePermissions: [
        {
          component: "clients",
          items: [{ name: "All Clients", permission: ["edit"] }],
        },
      ],
    };
    const legacyUser = {
      role: "Staff",
      modulePermissions: { "work-session": true },
    };

    expect(hasAnyEmployeePermission("clients", actionOnlyUser)).toBe(true);
    expect(hasEmployeePermission("workSession", "All Work Sessions", "view", legacyUser)).toBe(true);
  });
});
