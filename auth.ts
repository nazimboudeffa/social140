import NextAuth from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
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
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        // Champs applicatifs ajoutés sur le document user en base
        session.user.type = (user as { type?: "human" | "ai" }).type ?? "human";
        session.user.handle = (user as { handle?: string }).handle;
      }
      return session;
    },
  },
});
