import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import * as SecureStore from "expo-secure-store";

type ProfileContextValue = {
  name: string;
  photoUri: string | null;
  biometricEnabled: boolean;
  setName: (value: string) => void;
  setPhotoUri: (value: string | null) => void;
  setBiometricEnabled: (value: boolean) => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState("Trindade");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  useEffect(() => {
    void Promise.all([
      SecureStore.getItemAsync("profile.name"),
      SecureStore.getItemAsync("profile.photo"),
      SecureStore.getItemAsync("profile.biometric"),
    ]).then(([savedName, savedPhoto, savedBiometric]) => {
      if (savedName) setName(savedName);
      if (savedPhoto) setPhotoUri(savedPhoto);
      setBiometricEnabled(savedBiometric === "true");
    }).catch(() => undefined);
  }, []);

  const updateName = (value: string) => { setName(value); void SecureStore.setItemAsync("profile.name", value).catch(() => undefined); };
  const updatePhoto = (value: string | null) => {
    setPhotoUri(value);
    if (value) void SecureStore.setItemAsync("profile.photo", value).catch(() => undefined);
    else void SecureStore.deleteItemAsync("profile.photo").catch(() => undefined);
  };
  const updateBiometric = (value: boolean) => { setBiometricEnabled(value); void SecureStore.setItemAsync("profile.biometric", String(value)).catch(() => undefined); };
  return <ProfileContext.Provider value={{ name, photoUri, biometricEnabled, setName: updateName, setPhotoUri: updatePhoto, setBiometricEnabled: updateBiometric }}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const value = useContext(ProfileContext);
  if (!value) throw new Error("useProfile must be used within ProfileProvider");
  return value;
}
