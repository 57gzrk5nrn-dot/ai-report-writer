import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import * as bcrypt from "bcryptjs";
import { prisma } from "./db";
import { UserRole } from "./types";

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    emailVerified?: Date | null;
    firstName: string;
    lastName: string;
    role: string;
    tenantId: string;
  }

  interface Session {
    user: User;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    tenantId: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        tenantId: { label: "Tenant ID", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password || !credentials?.tenantId) {
          return null;
        }

        const { email, password, tenantId } = credentials;

        const user = await prisma.user.findFirst({
          where: {
            email: email as string,
            tenantId: tenantId as string,
            isActive: true,
          },
          include: {
            tenant: true,
          },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValidPassword = await bcrypt.compare(
          password as string,
          user.passwordHash
        );

        if (!isValidPassword) {
          return null;
        }

        // Update last login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          tenantId: user.tenantId,
          emailVerified: null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.role = user.role;
        token.tenantId = user.tenantId;
      }
      return token;
    },
    async session({ session, token }) {
      return {
        ...session,
        user: {
          id: token.id as string,
          email: token.email as string,
          emailVerified: null,
          firstName: token.firstName as string,
          lastName: token.lastName as string,
          role: token.role as string,
          tenantId: token.tenantId as string,
        },
      };
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 hours
  },
});

/**
 * Get the current session user
 */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user;
}

/**
 * Check if the current user has a specific role or higher
 */
export function hasRole(userRole: string, requiredRole: UserRole): boolean {
  const roleHierarchy: Record<UserRole, number> = {
    [UserRole.VIEWER]: 0,
    [UserRole.OFFICER]: 1,
    [UserRole.SUPERVISOR]: 2,
    [UserRole.ADMIN]: 3,
  };

  return roleHierarchy[userRole as UserRole] >= roleHierarchy[requiredRole];
}

/**
 * Check if user has access to a specific tenant
 */
export function hasTenantAccess(userTenantId: string, targetTenantId: string): boolean {
  return userTenantId === targetTenantId;
}

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}
