import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithPopup,
    updateProfile
} from 'firebase/auth';
import { getFirebaseClient } from '../firebase';
import API_BASE_URL from '../apiConfig';

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [hasBackendSession, setHasBackendSession] = useState(() => Boolean(localStorage.getItem('user')));
    const [loading, setLoading] = useState(true);

    async function signup(email, password, displayName) {
        const { auth } = await getFirebaseClient();
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) {
            await updateProfile(userCredential.user, { displayName });
        }
        return userCredential;
    }

    async function login(email, password) {
        const { auth } = await getFirebaseClient();
        return signInWithEmailAndPassword(auth, email, password);
    }

    async function logout() {
        localStorage.removeItem('user');
        setHasBackendSession(false);
        const { auth } = await getFirebaseClient();
        return signOut(auth);
    }

    async function resetPassword(email) {
        const { auth } = await getFirebaseClient();
        return sendPasswordResetEmail(auth, email);
    }

    async function googleSignIn() {
        const { auth, googleProvider } = await getFirebaseClient();
        return signInWithPopup(auth, googleProvider);
    }

    useEffect(() => {
        let active = true;
        let unsubscribe = () => {};
        getFirebaseClient()
            .then(({ auth }) => {
                if (!active) return;
                unsubscribe = onAuthStateChanged(auth, (user) => {
                    setCurrentUser(user);
                    setLoading(false);
                });
            })
            .catch((err) => {
                console.error('Firebase client init error:', err);
                if (active) setLoading(false);
            });

        return () => {
            active = false;
            unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (!currentUser || !localStorage.getItem('user')) {
            setHasBackendSession(false);
            return undefined;
        }
        let active = true;
        fetch(`${API_BASE_URL}/api/auth/user`, { credentials: 'include' })
            .then((res) => (res.ok ? res.json() : { authenticated: false }))
            .then((data) => {
                if (!active) return;
                if (data && data.authenticated !== false) {
                    setHasBackendSession(true);
                } else {
                    localStorage.removeItem('user');
                    setHasBackendSession(false);
                }
            })
            .catch(() => {
                if (active) setHasBackendSession(Boolean(localStorage.getItem('user')));
            });
        return () => {
            active = false;
        };
    }, [currentUser]);

    const value = {
        currentUser,
        hasBackendSession,
        isAuthenticated: Boolean(currentUser && (hasBackendSession || localStorage.getItem('user'))),
        signup,
        login,
        logout,
        resetPassword,
        googleSignIn,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
