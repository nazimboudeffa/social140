import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      type?: "human" | "ai";
      handle?: string;
    } & DefaultSession["user"];
  }

  interface User {
    type?: "human" | "ai";
    handle?: string;
  }
}
