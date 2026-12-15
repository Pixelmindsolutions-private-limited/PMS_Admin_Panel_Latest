// // src/utils/auth.js
// export const getAuthToken = () => {
//   try {
//     const adminDetails = sessionStorage.getItem("loginDetails");
//     if (!adminDetails) return null;
//     const parsed = JSON.parse(adminDetails);
//     return parsed.token || null;
//   } catch {
//     return null;
//   }
// };

// export const getAuthHeaders = () => {
//   const token = getAuthToken();
//   return {
//     "Content-Type": "application/json",
//     ...(token && { Authorization: `Bearer ${token}` }),
//   };
// };



// utils/Auth.js


export const API_BASE = "https://pmsbackend.pixelmindsolutions.com/api" ;

export const API_BASE_URL = "https://pmsbackend.pixelmindsolutions.com/api" ;

export const getLoginDetails = () => {
  try {
    return JSON.parse(sessionStorage.getItem("loginDetails") || "null");
  } catch (error) {
    console.error("Error reading login details from sessionStorage:", error);
    return null;
  }
};

export const getAuthToken = () => getLoginDetails()?.token || null;

export const getAuthorizationHeaders = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getAuthHeaders = () => {
  const authorizationHeaders = getAuthorizationHeaders();

  if (!authorizationHeaders.Authorization) {
    console.warn("No auth token found in sessionStorage");
    return {};
  }

  return {
    ...authorizationHeaders,
    "Content-Type": "application/json"
  };
};

// Optional: Function to check if user is authenticated
export const isAuthenticated = () => {
  return !!getAuthToken();
};

// Optional: Function to get token
export const getToken = () => {
  return getAuthToken();
};
