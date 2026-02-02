/**
 * Firebase Admin SDK 설정
 * 서버사이드에서만 사용 (API Routes)
 */

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

let adminApp: App;

/**
 * Firebase Admin SDK 초기화
 * 환경 변수에서 Service Account Key를 JSON 문자열로 읽어옵니다
 */
function initAdmin() {
  if (getApps().length === 0) {
    // 환경 변수에서 Service Account Key 읽기
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

    if (!serviceAccount) {
      throw new Error(
        'FIREBASE_SERVICE_ACCOUNT_KEY 환경 변수가 설정되지 않았습니다.'
      );
    }

    try {
      const parsedServiceAccount = JSON.parse(serviceAccount);
      
      adminApp = initializeApp({
        credential: cert(parsedServiceAccount),
      });
    } catch (error) {
      console.error('Firebase Admin 초기화 에러:', error);
      throw new Error('Firebase Admin SDK 초기화 실패');
    }
  } else {
    adminApp = getApps()[0];
  }

  return adminApp;
}

/**
 * Firebase Admin Auth 인스턴스
 */
export function getAdminAuth() {
  if (!adminApp) {
    initAdmin();
  }
  return getAuth(adminApp);
}

/**
 * Firebase Admin Firestore 인스턴스
 */
export function getAdminFirestore() {
  if (!adminApp) {
    initAdmin();
  }
  return getFirestore(adminApp);
}
