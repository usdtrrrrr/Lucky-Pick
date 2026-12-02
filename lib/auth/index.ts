import type { AuthProvider } from "@/types";
import { StubAuthProvider } from "./stub-auth";

let activeAuthProvider: AuthProvider = new StubAuthProvider();

export function getAuthProvider(): AuthProvider {
  return activeAuthProvider;
}

export function setAuthProvider(provider: AuthProvider): void {
  activeAuthProvider = provider;
}

export { StubAuthProvider } from "./stub-auth";
