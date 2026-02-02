'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { getUserData, UserData } from '@/lib/firebase/auth';

/**
 * Auth Context 타입
 */
interface AuthContextType {
  user: UserData | null;
  loading: boolean;
  error: string | null;
}

/**
 * Auth Context 생성
 */
const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  error: null,
});

/**
 * Auth Context Provider
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Firebase Auth 상태 변경 리스너
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser: FirebaseUser | null) => {
        try {
          if (firebaseUser) {
            // 로그인 상태: Firestore에서 사용자 정보 가져오기
            const userData = await getUserData(firebaseUser.uid);

            if (userData) {
              setUser(userData);
            } else {
              setError('사용자 정보를 찾을 수 없습니다.');
              setUser(null);
            }
          } else {
            // 로그아웃 상태
            setUser(null);
          }
        } catch (err) {
          console.error('Auth 상태 변경 에러:', err);
          setError('사용자 정보를 불러오는 중 오류가 발생했습니다.');
          setUser(null);
        } finally {
          setLoading(false);
        }
      }
    );

    // 컴포넌트 언마운트 시 리스너 제거
    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth Hook
 * Auth Context를 사용하기 위한 커스텀 Hook
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth는 AuthProvider 내부에서만 사용할 수 있습니다.');
  }
  return context;
}
