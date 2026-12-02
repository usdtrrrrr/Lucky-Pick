import type {
  AuthCredentials,
  AuthProvider,
  AuthSession,
  AuthState,
  AuthStateChangeCallback,
  AuthUser,
} from "@/types";

const DEFAULT_STUB_USER: AuthUser = {
  id: "stub-user-001",
  email: "dev@luckypick.local",
  displayName: "Local Stub User",
  createdAt: "2026-01-01T00:00:00.000Z",
};

function createStubSession(user: AuthUser): AuthSession {
  const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  return {
    user,
    accessToken: "stub-access-token",
    expiresAt: oneHourFromNow,
  };
}

export class StubAuthProvider implements AuthProvider {
  private session: AuthSession | null;
  private listeners = new Set<AuthStateChangeCallback>();

  constructor(initialSession: AuthSession | null = null) {
    this.session = initialSession;
  }

  async getSession(): Promise<AuthSession | null> {
    return this.session;
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    return this.session?.user ?? null;
  }

  async signIn(credentials: AuthCredentials): Promise<AuthSession> {
    const email = credentials.email.trim() || DEFAULT_STUB_USER.email;
    const displayName = email.split("@")[0] || DEFAULT_STUB_USER.displayName;

    const user: AuthUser = {
      ...DEFAULT_STUB_USER,
      email,
      displayName,
    };

    this.session = createStubSession(user);
    this.notify();
    return this.session;
  }

  async signOut(): Promise<void> {
    this.session = null;
    this.notify();
  }

  onAuthStateChange(callback: AuthStateChangeCallback): () => void {
    this.listeners.add(callback);
    callback(this.getStateSnapshot());

    return () => {
      this.listeners.delete(callback);
    };
  }

  private getStateSnapshot(): AuthState {
    return {
      status: this.session ? "authenticated" : "unauthenticated",
      user: this.session?.user ?? null,
      session: this.session,
    };
  }

  private notify(): void {
    const snapshot = this.getStateSnapshot();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}
