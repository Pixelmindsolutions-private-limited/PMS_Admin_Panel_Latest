import React from "react";
import {
  getLoginDetails,
  hasEmployeePermission,
  isAdminUser,
} from "../utils/employeeAccess";

const PermissionGate = ({
  component,
  item,
  actions = [],
  adminOnly = false,
  children,
}) => {
  const user = getLoginDetails();
  const allowed = adminOnly
    ? isAdminUser(user)
    : actions.some((action) =>
        hasEmployeePermission(component, item, action, user),
      );

  if (allowed) return children;

  return (
    <div
      role="alert"
      className="mx-auto mt-10 max-w-xl rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-900"
    >
      <h2 className="text-lg font-semibold">Access denied</h2>
      <p className="mt-1 text-sm">You do not have permission to access this page.</p>
    </div>
  );
};

export default PermissionGate;
