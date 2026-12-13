import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { adminMi, destekTokenImzala, destekTokenDogrula } from "./admin-utils";

describe("admin helpers", () => {
  const originalEnv = process.env.ADMIN_EMAILS;

  beforeEach(() => {
    process.env.ADMIN_EMAILS = "admin@takora.app, Patron@Test.com ";
  });

  afterEach(() => {
    process.env.ADMIN_EMAILS = originalEnv;
  });

  it("ADMIN_EMAILS içindeki e-postaları büyük/küçük harf duyarsız tanır", () => {
    expect(adminMi("admin@takora.app")).toBe(true);
    expect(adminMi("PATRON@TEST.COM")).toBe(true);
    expect(adminMi("kullanici@takora.app")).toBe(false);
    expect(adminMi(null)).toBe(false);
  });

  it("destek token imzalar ve doğrular", () => {
    const token = destekTokenImzala("isl_12345");
    expect(destekTokenDogrula(token)).toBe("isl_12345");
    expect(destekTokenDogrula(token + "x")).toBeNull();
    expect(destekTokenDogrula("isl_12345.sahte")).toBeNull();
    expect(destekTokenDogrula(null)).toBeNull();
  });
});
