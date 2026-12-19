import assert from "node:assert/strict";
import test from "node:test";
import { isSuperAdminEmail } from "../lib/admin.ts";

test("super-admins come from SUPER_ADMIN_EMAIL only", () => {
  process.env.SUPER_ADMIN_EMAIL = "boss@example.com, Second@Example.com";
  assert.equal(isSuperAdminEmail("boss@example.com"), true);
  assert.equal(isSuperAdminEmail("second@example.com"), true);
  assert.equal(isSuperAdminEmail(" BOSS@example.com "), true);
  assert.equal(isSuperAdminEmail("someone@example.com"), false);
  assert.equal(isSuperAdminEmail(null), false);
  assert.equal(isSuperAdminEmail(undefined), false);
  delete process.env.SUPER_ADMIN_EMAIL;
  assert.equal(isSuperAdminEmail("boss@example.com"), false);
});
