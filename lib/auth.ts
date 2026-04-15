import { betterAuth } from "better-auth";
import { passkey } from "@better-auth/passkey";
import { twoFactor } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import Database from "better-sqlite3";

export const auth = betterAuth({
  database: new Database("./sqlite.db"),
  emailAndPassword: { 
    enabled: true, 
  },
  appName: "Better Auth Starter",
  plugins: [
    nextCookies(),
    passkey(),
    twoFactor()
  ],
});