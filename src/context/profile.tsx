import { createContext, useContext, useState, type ReactNode } from "react";

import { DEMO_EMAIL } from "@/constants/auth";
import { MONTHS } from "@/constants/profile";

export type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  birthMonth: number | null;
  birthYear: number | null;
  skinType: string;
  race: string;
  memberSince: string;
  photoUri: string | null;
};

type ProfileContextValue = {
  profile: Profile;
  updateProfile: (profile: Profile) => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

const initialProfile: Profile = {
  firstName: "Suraj",
  lastName: "Thapa",
  email: DEMO_EMAIL,
  phone: "",
  gender: "",
  birthMonth: null,
  birthYear: null,
  skinType: "",
  race: "",
  memberSince: "December 2026",
  photoUri: null,
};

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(initialProfile);

  return (
    <ProfileContext.Provider value={{ profile, updateProfile: setProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const value = useContext(ProfileContext);
  if (!value) {
    throw new Error("useProfile must be used within ProfileProvider");
  }
  return value;
}

export function displayName(profile: Profile) {
  return `${profile.firstName} ${profile.lastName}`.trim();
}

export function formatBirth(month: number | null, year: number | null) {
  if (month == null || year == null) {
    return "";
  }
  const name = MONTHS[month - 1];
  if (!name) {
    return "";
  }
  return `${name} ${year}`;
}
