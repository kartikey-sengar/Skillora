import NextAuth, { CredentialsSignin } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import connectDB from './mongodb';
import User from '@/models/User';

class CustomAuthError extends CredentialsSignin {
  constructor(code) {
    super();
    this.code = code;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new CustomAuthError('Email and password are required');
        }

        try {
          await connectDB();
        } catch (error) {
          console.error(
            'MongoDB connection failed during credential sign-in:',
            error.name,
            error.code || 'NO_CODE'
          );
          throw new CustomAuthError(
            'Sign-in is temporarily unavailable. Check the Render database configuration and MongoDB Atlas network access.'
          );
        }

        const user = await User.findOne({
          email: credentials.email.toLowerCase().trim(),
        }).select('+passwordHash');

        if (!user || !user.passwordHash) {
          throw new CustomAuthError('No account found with this email');
        }

        if (user.accountStatus === 'pending') {
          throw new CustomAuthError('Your account is pending approval. Please wait for admin approval.');
        }

        if (user.accountStatus === 'suspended') {
          throw new CustomAuthError('Your account has been suspended. Please contact the administrator.');
        }

        if (user.accountStatus === 'rejected') {
          throw new CustomAuthError('Your registration was rejected. Please contact the administrator.');
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);

        if (!isValid) {
          throw new CustomAuthError('Invalid password');
        }

        await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          studentId: user.studentId,
          department: user.department,
          capabilityTier: user.capabilityTier,
          accountStatus: user.accountStatus,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.studentId = user.studentId;
        token.department = user.department;
        token.capabilityTier = user.capabilityTier;
        token.accountStatus = user.accountStatus;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.studentId = token.studentId;
        session.user.department = token.department;
        session.user.capabilityTier = token.capabilityTier;
        session.user.accountStatus = token.accountStatus;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  secret: process.env.NEXTAUTH_SECRET,
});
