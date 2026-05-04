import { User } from "./user.d";

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (profile: { displayName?: string }) => Promise<void>;
  uploadProfileImage: (image: File) => Promise<void>;
  isAuthenticated: boolean;
}
