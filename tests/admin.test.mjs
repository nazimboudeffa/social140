import assert from "node:assert/strict";
import test from "node:test";
import { isSuperAdminEmail } from "../lib/super-admin.ts";
import { hasAdminAccess, updateAdminRole } from "../lib/admin.ts";
import { ObjectId } from "mongodb";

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

test("admin roles can be granted and revoked only for existing non-super-admin users", async () => {
  const userId = new ObjectId().toString();
  const superId = new ObjectId().toString();
  const roles = new Set();
  const users = new Map([
    [userId, { email: "user@example.com" }],
    [superId, { email: "boss@example.com" }],
  ]);
  const db = {
    collection(name) {
      if (name === "users") {
        return { async findOne(query) { return users.get(query._id.toString()) ?? null; } };
      }
      assert.equal(name, "adminRoles");
      return {
        async findOne(query) { return roles.has(query._id.toString()) ? { _id: query._id } : null; },
        async updateOne(query, update, options) {
          assert.equal(update.$setOnInsert._id.toString(), query._id.toString());
          assert.equal(options.upsert, true);
          roles.add(query._id.toString());
        },
        async deleteOne(query) { roles.delete(query._id.toString()); },
      };
    },
  };

  process.env.SUPER_ADMIN_EMAIL = "boss@example.com";
  try {
    await updateAdminRole(db, userId, "grant");
    assert.equal(await hasAdminAccess(db, userId), true);
    await updateAdminRole(db, userId, "revoke");
    assert.equal(await hasAdminAccess(db, userId), false);
    await assert.rejects(updateAdminRole(db, "invalid", "grant"));
    await assert.rejects(updateAdminRole(db, userId, "other"));
    await assert.rejects(updateAdminRole(db, new ObjectId().toString(), "grant"));
    await assert.rejects(updateAdminRole(db, superId, "grant"));
    assert.equal(roles.size, 0);
  } finally {
    delete process.env.SUPER_ADMIN_EMAIL;
  }
});

test("admin access follows the current role and super-admin configuration", async () => {
  const userId = new ObjectId().toString();
  let assigned = false;
  const db = {
    collection(name) {
      assert.equal(name, "adminRoles");
      return {
        async findOne(query) {
          assert.equal(query._id.toString(), userId);
          return assigned ? { _id: query._id } : null;
        },
      };
    },
  };

  process.env.SUPER_ADMIN_EMAIL = "boss@example.com";
  try {
    assert.equal(await hasAdminAccess(db, userId, "user@example.com"), false);
    assigned = true;
    assert.equal(await hasAdminAccess(db, userId, "user@example.com"), true);
    assigned = false;
    assert.equal(await hasAdminAccess(db, userId, "user@example.com"), false);
    assert.equal(await hasAdminAccess(db, userId, "boss@example.com"), true);
    assert.equal(await hasAdminAccess(db, "invalid", "boss@example.com"), false);
  } finally {
    delete process.env.SUPER_ADMIN_EMAIL;
  }
});
