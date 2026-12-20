import NextAuth from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";
import { ensureUserHandle } from "@/lib/users";
import { getDb } from "@/lib/db";
import { ensureIndexes } from "@/lib/indexes";
import { MAX_USERS } from "@/lib/constants";
import { canSignIn, createUserWithinLimit } from "@/lib/user-limit";

const mongoAdapter = MongoDBAdapter(clientPromise);
const createUser = mongoAdapter.createUser;
if (!createUser) throw new Error("L'adaptateur MongoDB ne prend pas en charge la création de comptes.");

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: {
    ...mongoAdapter,
    async createUser(user) {
      await ensureIndexes();
      const db = await getDb();
      return createUserWithinLimit(db, MAX_USERS, async (slot) => {
        const userWithSlot = { ...user, registrationSlot: slot };
        return createUser(userWithSlot);
      });
    },
  },
  providers: [
    Nodemailer({
      // Fallback pour permettre le build sans secrets; définir EMAIL_SERVER en runtime.
      server: process.env.EMAIL_SERVER || "smtp://user:pass@localhost:587",
      from: process.env.EMAIL_FROM || "Social140 <no-reply@example.com>",
      maxAge: 10 * 60, // 10 minutes
    }),
  ],
  session: { strategy: "database" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      return canSignIn(await getDb(), user.email, MAX_USERS);
    },
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.handle = (user as { handle?: string }).handle ?? (await ensureUserHandle(user.id));
      }
      return session;
    },
  },
});
