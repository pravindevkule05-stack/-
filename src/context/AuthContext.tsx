import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';

// In-memory only OAuth access token cache (never persisted to localStorage/sessionStorage)
let cachedDriveAccessToken: string | null = null;
let isSigningInFlow = false;

export function normalizeEmailId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

export interface AdminEmailEntry {
  id: string;
  email: string;
  role: 'admin';
  addedBy: string;
}

interface AuthActionResult {
  ok: boolean;
  message: string;
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isPrimaryAdmin: boolean;
  hasDriveToken: boolean;
  authError: string | null;
  adminEmails: AdminEmailEntry[];
  signInCustomer: () => Promise<boolean>;
  signInAdmin: () => Promise<boolean>;
  signInAdminWithEmail: (email: string, password: string) => Promise<boolean>;
  registerAdminEmail: (email: string, password: string) => Promise<AuthActionResult>;
  sendAdminPasswordReset: (email: string) => Promise<AuthActionResult>;
  updateAdminPassword: (newPassword: string) => Promise<AuthActionResult>;
  addAdminEmail: (email: string) => Promise<void>;
  removeAdminEmail: (emailId: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  getDriveAccessToken: () => string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function resolveAdminPrivileges(
  firebaseUser: User,
): Promise<{isAdmin: boolean; isPrimaryAdmin: boolean}> {
  const email = (firebaseUser.email || '').trim().toLowerCase();
  if (!firebaseUser.emailVerified || !email) {
    return {isAdmin: false, isPrimaryAdmin: false};
  }

  if (email === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return {isAdmin: true, isPrimaryAdmin: true};
  }

  const adminUidDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
  if (adminUidDoc.exists() && adminUidDoc.data()?.role === 'admin') {
    return {isAdmin: true, isPrimaryAdmin: true};
  }

  const emailId = normalizeEmailId(email);
  if (emailId) {
    const adminEmailDoc = await getDoc(doc(db, 'adminEmails', emailId));
    if (adminEmailDoc.exists() && adminEmailDoc.data()?.role === 'admin') {
      return {isAdmin: true, isPrimaryAdmin: false};
    }
  }

  return {isAdmin: false, isPrimaryAdmin: false};
}

function mapAuthErrorMessage(error: unknown, fallback: string): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as {code?: unknown}).code)
      : '';
  const msg = error instanceof Error ? error.message : '';

  if (code.includes('operation-not-allowed') || msg.includes('operation-not-allowed')) {
    return 'Firebase Console मध्ये Authentication → Sign-in method → Email/Password चालू करा, किंवा खालील Google लॉगिन वापरा. / Enable Email/Password in Firebase Console or use Google Sign-In.';
  }
  if (
    code.includes('invalid-credential') ||
    code.includes('wrong-password') ||
    code.includes('user-not-found')
  ) {
    return 'ईमेल किंवा पासवर्ड चुकीचा आहे. प्रथमच पासवर्ड सेट करायचा असल्यास "प्रथमच सेटअप" टॅब वापरा. / Invalid email or password.';
  }
  if (code.includes('email-already-in-use')) {
    return 'या ईमेलवर पासवर्ड आधीच सेट आहे. कृपया "ईमेल लॉगिन" किंवा "पासवर्ड विसरलात?" वापरा. / Email already registered.';
  }
  if (code.includes('weak-password')) {
    return 'पासवर्ड किमान 6 अक्षरे/अंकांचा मजबूत ठेवा. / Password must be at least 6 characters.';
  }
  if (code.includes('too-many-requests')) {
    return 'खूप वेळा प्रयत्न झाले. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा. / Too many attempts, wait a moment.';
  }
  if (code.includes('requires-recent-login')) {
    return 'सुरक्षेसाठी कृपया लॉगआउट करून पुन्हा लॉगिन करा आणि मग पासवर्ड बदला. / Please log out and sign in again before changing password.';
  }
  return fallback;
}

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPrimaryAdmin, setIsPrimaryAdmin] = useState(false);
  const [hasDriveToken, setHasDriveToken] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminEmails, setAdminEmails] = useState<AdminEmailEntry[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (!firebaseUser || !firebaseUser.emailVerified) {
        if (!isSigningInFlow) {
          cachedDriveAccessToken = null;
          setHasDriveToken(false);
        }
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        const priv = await resolveAdminPrivileges(firebaseUser);
        setIsAdmin(priv.isAdmin);
        setIsPrimaryAdmin(priv.isPrimaryAdmin);
        if (!priv.isAdmin) {
          cachedDriveAccessToken = null;
          setHasDriveToken(false);
        }
      } catch (error) {
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
        cachedDriveAccessToken = null;
        setHasDriveToken(false);
        if (error instanceof Error && !error.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(error, OperationType.GET, `admins/${firebaseUser.uid}`);
        }
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isPrimaryAdmin) {
      setAdminEmails([]);
      return;
    }

    const unsub = onSnapshot(
      collection(db, 'adminEmails'),
      (snap) => {
        const list: AdminEmailEntry[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            email: typeof data.email === 'string' ? data.email : '',
            role: 'admin',
            addedBy: typeof data.addedBy === 'string' ? data.addedBy : '',
          };
        });
        setAdminEmails(list);
      },
      (error) => {
        if (error instanceof Error && !error.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(error, OperationType.LIST, 'adminEmails');
        }
      },
    );

    return unsub;
  }, [isPrimaryAdmin]);

  const signInCustomer = async (): Promise<boolean> => {
    setAuthError(null);
    isSigningInFlow = true;
    try {
      const customerProvider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, customerProvider);
      if (!cred.user.emailVerified) {
        setAuthError('ईमेल व्हेरिफाय केलेले नाही.');
        await signOut(auth);
        return false;
      }
      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google लॉगिन पूर्ण झाले नाही. कृपया पुन्हा प्रयत्न करा.');
      }
      return false;
    } finally {
      isSigningInFlow = false;
    }
  };

  const signInAdmin = async (): Promise<boolean> => {
    setAuthError(null);
    isSigningInFlow = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedUser = cred.user;
      if (!signedUser.emailVerified) {
        cachedDriveAccessToken = null;
        setHasDriveToken(false);
        setAuthError('ईमेल व्हेरिफाय केलेले नाही.');
        await signOut(auth);
        return false;
      }

      const oauthCred = GoogleAuthProvider.credentialFromResult(cred);
      const accessToken = oauthCred?.accessToken || null;
      const priv = await resolveAdminPrivileges(signedUser);

      if (priv.isAdmin) {
        cachedDriveAccessToken = accessToken;
        setHasDriveToken(Boolean(accessToken));
        setIsAdmin(true);
        setIsPrimaryAdmin(priv.isPrimaryAdmin);
        return true;
      }

      cachedDriveAccessToken = null;
      setHasDriveToken(false);
      setIsAdmin(false);
      setIsPrimaryAdmin(false);
      setAuthError(
        `तुम्हाला अ‍ॅडमिन परमिशन नाही (${signedUser.email}). फक्त अधिकृत अ‍ॅडमिन (${BOOTSTRAPPED_ADMIN_EMAIL} किंवा Admin Security मध्ये जोडलेले ईमेल) लॉगिन करू शकतात.`,
      );
      await signOut(auth);
      return false;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'लॉगिन करताना अडचण आली.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google लॉगिन पूर्ण झाले नाही. कृपया पुन्हा प्रयत्न करा.');
      }
      return false;
    } finally {
      isSigningInFlow = false;
    }
  };

  const signInAdminWithEmail = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setAuthError('कृपया ईमेल आणि पासवर्ड दोन्ही भरा. / Enter both email and password.');
      return false;
    }

    isSigningInFlow = true;
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const signedUser = cred.user;

      if (!signedUser.emailVerified) {
        try {
          await sendEmailVerification(signedUser);
        } catch {
          // ignore throttle errors on resend
        }
        setAuthError(
          'तुमचे ईमेल व्हेरिफाय केलेले नाही. तुमच्या इनबॉक्समधील व्हेरिफिकेशन लिंकवर क्लिक करा आणि पुन्हा लॉगिन करा. / Email not verified yet — check your inbox.',
        );
        await signOut(auth);
        return false;
      }

      const priv = await resolveAdminPrivileges(signedUser);
      if (priv.isAdmin) {
        setIsAdmin(true);
        setIsPrimaryAdmin(priv.isPrimaryAdmin);
        return true;
      }

      setIsAdmin(false);
      setIsPrimaryAdmin(false);
      setAuthError(
        `या ईमेलला (${signedUser.email}) अ‍ॅडमिन परवानगी नाही. मुख्य अ‍ॅडमिनने Security टॅबमध्ये हे ईमेल जोडणे आवश्यक आहे.`,
      );
      await signOut(auth);
      return false;
    } catch (error) {
      setAuthError(mapAuthErrorMessage(error, 'ईमेल लॉगिन पूर्ण झाले नाही. कृपया माहिती तपासा.'));
      return false;
    } finally {
      isSigningInFlow = false;
    }
  };

  const registerAdminEmail = async (
    email: string,
    password: string,
  ): Promise<AuthActionResult> => {
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || password.length < 6) {
      return {
        ok: false,
        message: 'वैध ईमेल आणि किमान 6 अक्षरांचा पासवर्ड द्या. / Enter a valid email and 6+ character password.',
      };
    }

    isSigningInFlow = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await sendEmailVerification(cred.user);
      await signOut(auth);
      return {
        ok: true,
        message:
          'खाते तयार झाले आणि व्हेरिफिकेशन लिंक ईमेलवर पाठवली आहे. लिंक कन्फर्म करून "ईमेल लॉगिन" ने प्रवेश करा.',
      };
    } catch (error) {
      const msg = mapAuthErrorMessage(error, 'खाते तयार करता आले नाही.');
      setAuthError(msg);
      return {ok: false, message: msg};
    } finally {
      isSigningInFlow = false;
    }
  };

  const sendAdminPasswordReset = async (email: string): Promise<AuthActionResult> => {
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return {
        ok: false,
        message: 'कृपया तुमचा अ‍ॅडमिन ईमेल भरा. / Please enter your admin email.',
      };
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return {
        ok: true,
        message:
          'पासवर्ड रीसेट लिंक तुमच्या ईमेलवर पाठवली आहे. कृपया इनबॉक्स किंवा Spam फोल्डर तपासा. / Password reset link sent!',
      };
    } catch (error) {
      const msg = mapAuthErrorMessage(error, 'पासवर्ड रीसेट लिंक पाठवता आली नाही.');
      setAuthError(msg);
      return {ok: false, message: msg};
    }
  };

  const updateAdminPassword = async (newPassword: string): Promise<AuthActionResult> => {
    if (!auth.currentUser) {
      return {ok: false, message: 'कृपया प्रथम लॉगिन करा.'};
    }
    if (newPassword.length < 6) {
      return {
        ok: false,
        message: 'नवीन पासवर्ड किमान 6 अक्षरांचा असावा. / Password must be at least 6 characters.',
      };
    }
    try {
      await updatePassword(auth.currentUser, newPassword);
      return {
        ok: true,
        message: 'तुमचा नवीन पासवर्ड सुरक्षितपणे अपडेट झाला आहे! / Password updated successfully!',
      };
    } catch (error) {
      return {
        ok: false,
        message: mapAuthErrorMessage(error, 'पासवर्ड बदलता आला नाही.'),
      };
    }
  };

  const addAdminEmail = async (email: string): Promise<void> => {
    const uid = auth.currentUser?.uid;
    const cleanEmail = email.trim().toLowerCase();
    const emailId = normalizeEmailId(cleanEmail);
    if (!isPrimaryAdmin || !uid || !cleanEmail.includes('@') || !emailId) {
      throw new Error('फक्त मुख्य अ‍ॅडमिनच नवीन अ‍ॅडमिन ईमेल जोडू शकतात.');
    }
    try {
      await setDoc(doc(db, 'adminEmails', emailId), {
        email: cleanEmail,
        role: 'admin',
        addedBy: uid,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `adminEmails/${emailId}`);
    }
  };

  const removeAdminEmail = async (emailId: string): Promise<void> => {
    if (!isPrimaryAdmin || !emailId) {
      throw new Error('फक्त मुख्य अ‍ॅडमिनच हे ईमेल काढू शकतात.');
    }
    try {
      await deleteDoc(doc(db, 'adminEmails', emailId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `adminEmails/${emailId}`);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    cachedDriveAccessToken = null;
    setHasDriveToken(false);
    await signOut(auth);
    setIsAdmin(false);
    setIsPrimaryAdmin(false);
  };

  const getDriveAccessToken = () => cachedDriveAccessToken;
  const clearAuthError = () => setAuthError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isPrimaryAdmin,
        hasDriveToken,
        authError,
        adminEmails,
        signInCustomer,
        signInAdmin,
        signInAdminWithEmail,
        registerAdminEmail,
        sendAdminPasswordReset,
        updateAdminPassword,
        addAdminEmail,
        removeAdminEmail,
        signOutUser,
        signOutAdmin: signOutUser,
        getDriveAccessToken,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
