import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from './config';

/**
 * 사용자 역할 타입
 */
export type UserRole = 'student' | 'admin';

/**
 * 사용자 정보 인터페이스
 */
export interface UserData {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

/**
 * 회원가입 함수
 * @param email 이메일
 * @param password 비밀번호
 * @param name 이름
 * @returns 생성된 사용자 정보
 */
export async function signUp(
  email: string,
  password: string,
  name: string
): Promise<UserData> {
  try {
    // Firebase Auth로 계정 생성
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // 관리자 이메일인지 확인
    const role = isAdminEmail(email) ? 'admin' : 'student';

    // Firestore에 사용자 정보 저장
    const userData: UserData = {
      uid: user.uid,
      email: user.email!,
      name,
      role,
      createdAt: new Date(),
    };

    await setDoc(doc(db, 'users', user.uid), {
      ...userData,
      createdAt: Timestamp.now(),
    });

    return userData;
  } catch (error: any) {
    console.error('회원가입 에러:', error);
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * 로그인 함수
 * @param email 이메일
 * @param password 비밀번호
 * @returns 사용자 정보
 */
export async function signIn(email: string, password: string): Promise<UserData> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Firestore에서 사용자 정보 가져오기
    const userData = await getUserData(user.uid);

    if (!userData) {
      throw new Error('사용자 정보를 찾을 수 없습니다.');
    }

    return userData;
  } catch (error: any) {
    console.error('로그인 에러:', error);
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * 로그아웃 함수
 */
export async function signOut(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('로그아웃 에러:', error);
    throw new Error('로그아웃에 실패했습니다.');
  }
}

/**
 * 비밀번호 재설정 이메일 전송
 * @param email 이메일
 */
export async function resetPassword(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error: any) {
    console.error('비밀번호 재설정 에러:', error);
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * Firestore에서 사용자 정보 가져오기
 * @param uid 사용자 UID
 * @returns 사용자 정보
 */
export async function getUserData(uid: string): Promise<UserData | null> {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    return {
      uid: data.uid,
      email: data.email,
      name: data.name,
      role: data.role,
      createdAt: data.createdAt.toDate(),
    };
  } catch (error) {
    console.error('사용자 정보 조회 에러:', error);
    return null;
  }
}

/**
 * 관리자 이메일인지 확인
 * @param email 이메일
 * @returns 관리자 여부
 */
export function isAdminEmail(email: string): boolean {
  const adminEmails = process.env.NEXT_PUBLIC_ADMIN_EMAILS?.split(',') || [];
  return adminEmails.includes(email.trim());
}

/**
 * Firebase Auth 에러 메시지 한글화
 * @param errorCode Firebase Auth 에러 코드
 * @returns 한글 에러 메시지
 */
function getAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return '이미 사용 중인 이메일입니다.';
    case 'auth/invalid-email':
      return '유효하지 않은 이메일 형식입니다.';
    case 'auth/operation-not-allowed':
      return '이메일/비밀번호 로그인이 비활성화되어 있습니다.';
    case 'auth/weak-password':
      return '비밀번호는 최소 6자 이상이어야 합니다.';
    case 'auth/user-disabled':
      return '비활성화된 계정입니다.';
    case 'auth/user-not-found':
      return '존재하지 않는 계정입니다.';
    case 'auth/wrong-password':
      return '잘못된 비밀번호입니다.';
    case 'auth/invalid-credential':
      return '이메일 또는 비밀번호가 올바르지 않습니다.';
    case 'auth/too-many-requests':
      return '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.';
    default:
      return '인증 중 오류가 발생했습니다. 다시 시도해주세요.';
  }
}
