import { getAuthorizationHeaders } from "./Auth";

describe("getAuthorizationHeaders", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("uses the current login token instead of a module-load value", () => {
    sessionStorage.setItem("loginDetails", JSON.stringify({ token: "first-token" }));
    expect(getAuthorizationHeaders()).toEqual({
      Authorization: "Bearer first-token",
    });

    sessionStorage.setItem("loginDetails", JSON.stringify({ token: "staff-token" }));
    expect(getAuthorizationHeaders()).toEqual({
      Authorization: "Bearer staff-token",
    });
  });

  it("omits authorization when no login token is available", () => {
    expect(getAuthorizationHeaders()).toEqual({});
  });
});
