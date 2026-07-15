import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db, profiles, users } from "@/db";
import { IS_LOCAL, LOCAL_USER_ID } from "@/lib/local-mode";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        const user = db.select().from(users).where(eq(users.email, email)).get();
        // Same null (-> same generic error) whether the email exists or the
        // password is wrong — no account enumeration through login.
        if (!user) return null;
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return null;

        return { id: String(user.id), email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.uid = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.uid) session.user.id = String(token.uid);
      return session;
    },
  },
});

/** In the desktop build there is exactly one local user; seed it once. */
function ensureLocalUser(): number {
  const existing = db.select({ id: users.id }).from(users).where(eq(users.id, LOCAL_USER_ID)).get();
  if (existing) return existing.id;
  const inserted = db
    .insert(users)
    .values({ id: LOCAL_USER_ID, email: "local@taxnote.app", passwordHash: "-", name: "เครื่องนี้" })
    .run();
  const uid = Number(inserted.lastInsertRowid);
  db.insert(profiles).values({ userId: uid }).run();
  return uid;
}

/** Numeric user id of the current session, or null. LOCAL_MODE skips auth. */
export async function currentUserId(): Promise<number | null> {
  if (IS_LOCAL) return ensureLocalUser();
  const session = await auth();
  const id = session?.user?.id;
  return id ? Number(id) : null;
}
