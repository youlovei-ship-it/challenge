import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './config';
import { ai900Lectures } from '@/data/ai900Lectures';
import { AI900Progress, Project, InflearnLog, CodeUpSubmission } from '@/types';

// ============================================
// AI-900 관련 함수
// ============================================

/**
 * AI-900 강좌 목록 조회
 */
export async function getAI900Progress(uid: string): Promise<AI900Progress[]> {
  try {
    const progressRef = collection(db, `users/${uid}/ai900Progress`);
    const q = query(progressRef, orderBy('studyDate', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        studyDate: data.studyDate.toDate(),
        completed: data.completed,
        completedAt: data.completedAt ? data.completedAt.toDate() : null,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      };
    });
  } catch (error) {
    console.error('AI-900 진행 상황 조회 에러:', error);
    throw error;
  }
}

/**
 * 특정 AI-900 강좌 조회
 */
export async function getAI900Lecture(uid: string, lectureId: string): Promise<AI900Progress | null> {
  try {
    const docRef = doc(db, `users/${uid}/ai900Progress/${lectureId}`);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    return {
      id: docSnap.id,
      title: data.title,
      studyDate: data.studyDate.toDate(),
      completed: data.completed,
      completedAt: data.completedAt ? data.completedAt.toDate() : null,
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate(),
    };
  } catch (error) {
    console.error('AI-900 강좌 조회 에러:', error);
    throw error;
  }
}

/**
 * AI-900 강좌 생성
 */
export async function createAI900Lecture(
  uid: string,
  data: { title: string; studyDate: Date; completed?: boolean }
): Promise<string> {
  try {
    const progressRef = collection(db, `users/${uid}/ai900Progress`);
    const newDocRef = doc(progressRef);

    await setDoc(newDocRef, {
      title: data.title,
      studyDate: Timestamp.fromDate(data.studyDate),
      completed: data.completed || false,
      completedAt: data.completed ? Timestamp.now() : null,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return newDocRef.id;
  } catch (error) {
    console.error('AI-900 강좌 생성 에러:', error);
    throw error;
  }
}

/**
 * AI-900 강좌 수정
 */
export async function updateAI900Lecture(
  uid: string,
  lectureId: string,
  data: Partial<{ title: string; studyDate: Date; completed: boolean }>
): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/ai900Progress/${lectureId}`);
    const updateData: any = {
      updatedAt: Timestamp.now(),
    };

    if (data.title !== undefined) {
      updateData.title = data.title;
    }
    if (data.studyDate !== undefined) {
      updateData.studyDate = Timestamp.fromDate(data.studyDate);
    }
    if (data.completed !== undefined) {
      updateData.completed = data.completed;
      updateData.completedAt = data.completed ? Timestamp.now() : null;
    }

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('AI-900 강좌 수정 에러:', error);
    throw error;
  }
}

/**
 * AI-900 강좌 삭제
 */
export async function deleteAI900Lecture(uid: string, lectureId: string): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/ai900Progress/${lectureId}`);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('AI-900 강좌 삭제 에러:', error);
    throw error;
  }
}

/**
 * AI-900 강좌 완료 토글
 */
export async function toggleLectureCompletion(
  uid: string,
  lectureId: string,
  completed: boolean
): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/ai900Progress/${lectureId}`);
    await updateDoc(docRef, {
      completed,
      completedAt: completed ? Timestamp.now() : null,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('강좌 완료 토글 에러:', error);
    throw error;
  }
}

// ============================================
// 작품 관련 함수
// ============================================

/**
 * 작품 목록 조회
 */
export async function getProjects(uid: string): Promise<Project[]> {
  try {
    const projectsRef = collection(db, `users/${uid}/projects`);
    const q = query(projectsRef, orderBy('weekNumber', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        weekNumber: data.weekNumber,
        title: data.title,
        description: data.description,
        vercelUrl: data.vercelUrl || null,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      };
    });
  } catch (error) {
    console.error('작품 목록 조회 에러:', error);
    throw error;
  }
}

/**
 * 특정 작품 조회
 */
export async function getProject(uid: string, projectId: string): Promise<Project | null> {
  try {
    const docRef = doc(db, `users/${uid}/projects/${projectId}`);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    return {
      id: docSnap.id,
      weekNumber: data.weekNumber,
      title: data.title,
      description: data.description,
      vercelUrl: data.vercelUrl || null,
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate(),
    };
  } catch (error) {
    console.error('작품 조회 에러:', error);
    throw error;
  }
}

/**
 * 특정 주차에 작품이 이미 존재하는지 확인
 */
export async function checkWeekProjectExists(
  uid: string,
  weekNumber: number,
  excludeProjectId?: string
): Promise<boolean> {
  try {
    const projectsRef = collection(db, `users/${uid}/projects`);
    const q = query(projectsRef, where('weekNumber', '==', weekNumber));
    const snapshot = await getDocs(q);

    // 수정 모드인 경우 현재 작품은 제외
    if (excludeProjectId) {
      return snapshot.docs.some((doc) => doc.id !== excludeProjectId);
    }

    return !snapshot.empty;
  } catch (error) {
    console.error('주차 작품 확인 에러:', error);
    throw error;
  }
}

/**
 * 작품 생성
 */
export async function createProject(
  uid: string,
  data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  try {
    // 동일 주차 작품 존재 여부 확인
    const exists = await checkWeekProjectExists(uid, data.weekNumber);
    if (exists) {
      throw new Error(`이미 ${data.weekNumber}주차 작품을 제출했습니다.`);
    }

    const projectsRef = collection(db, `users/${uid}/projects`);
    const newDocRef = doc(projectsRef);

    await setDoc(newDocRef, {
      ...data,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return newDocRef.id;
  } catch (error: any) {
    console.error('작품 생성 에러:', error);
    throw error;
  }
}

/**
 * 작품 수정
 */
export async function updateProject(
  uid: string,
  projectId: string,
  data: Partial<Omit<Project, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/projects/${projectId}`);
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('작품 수정 에러:', error);
    throw error;
  }
}

/**
 * 작품 삭제
 */
export async function deleteProject(uid: string, projectId: string): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/projects/${projectId}`);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('작품 삭제 에러:', error);
    throw error;
  }
}

// ============================================
// 인프런 학습 기록 관련 함수
// ============================================

/**
 * 인프런 학습 기록 목록 조회
 */
export async function getInflearnLogs(uid: string): Promise<InflearnLog[]> {
  try {
    const logsRef = collection(db, `users/${uid}/inflearnLogs`);
    const q = query(logsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        courseTitle: data.courseTitle,
        content: data.content,
        studyDate: data.studyDate.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      };
    });
  } catch (error) {
    console.error('인프런 기록 조회 에러:', error);
    throw error;
  }
}

/**
 * 특정 인프런 학습 기록 조회
 */
export async function getInflearnLog(uid: string, logId: string): Promise<InflearnLog | null> {
  try {
    const docRef = doc(db, `users/${uid}/inflearnLogs/${logId}`);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    return {
      id: docSnap.id,
      courseTitle: data.courseTitle,
      content: data.content,
      studyDate: data.studyDate.toDate(),
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate(),
    };
  } catch (error) {
    console.error('인프런 기록 조회 에러:', error);
    throw error;
  }
}

/**
 * 인프런 학습 기록 생성
 */
export async function createInflearnLog(
  uid: string,
  data: Omit<InflearnLog, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  try {
    const logsRef = collection(db, `users/${uid}/inflearnLogs`);
    const newDocRef = doc(logsRef);

    await setDoc(newDocRef, {
      ...data,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return newDocRef.id;
  } catch (error) {
    console.error('인프런 기록 생성 에러:', error);
    throw error;
  }
}

/**
 * 인프런 학습 기록 수정
 */
export async function updateInflearnLog(
  uid: string,
  logId: string,
  data: Partial<Omit<InflearnLog, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/inflearnLogs/${logId}`);
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('인프런 기록 수정 에러:', error);
    throw error;
  }
}

/**
 * 인프런 학습 기록 삭제
 */
export async function deleteInflearnLog(uid: string, logId: string): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/inflearnLogs/${logId}`);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('인프런 기록 삭제 에러:', error);
    throw error;
  }
}

/**
 * 최근 7일간 작성한 인프런 기록 개수 조회
 */
export async function getRecentInflearnLogsCount(uid: string): Promise<number> {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const logsRef = collection(db, `users/${uid}/inflearnLogs`);
    const q = query(logsRef, where('createdAt', '>=', Timestamp.fromDate(sevenDaysAgo)));
    const snapshot = await getDocs(q);

    return snapshot.size;
  } catch (error) {
    console.error('최근 인프런 기록 개수 조회 에러:', error);
    return 0;
  }
}

// ============================================
// CodeUp 파이썬 100제 관련 함수
// ============================================

/**
 * CodeUp 제출 목록 조회
 */
export async function getCodeUpSubmissions(uid: string): Promise<CodeUpSubmission[]> {
  try {
    const submissionsRef = collection(db, `users/${uid}/codeupSubmissions`);
    const q = query(submissionsRef, orderBy('problemNumber', 'asc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        problemNumber: data.problemNumber,
        title: data.title,
        code: data.code,
        description: data.description || null,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      };
    });
  } catch (error) {
    console.error('CodeUp 제출 목록 조회 에러:', error);
    throw error;
  }
}

/**
 * 특정 CodeUp 제출 조회
 */
export async function getCodeUpSubmission(
  uid: string,
  submissionId: string
): Promise<CodeUpSubmission | null> {
  try {
    const docRef = doc(db, `users/${uid}/codeupSubmissions/${submissionId}`);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    return {
      id: docSnap.id,
      problemNumber: data.problemNumber,
      title: data.title,
      code: data.code,
      description: data.description || null,
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate(),
    };
  } catch (error) {
    console.error('CodeUp 제출 조회 에러:', error);
    throw error;
  }
}

/**
 * 특정 문제 번호의 제출이 이미 존재하는지 확인
 */
export async function checkProblemExists(
  uid: string,
  problemNumber: number
): Promise<boolean> {
  try {
    const submissionsRef = collection(db, `users/${uid}/codeupSubmissions`);
    const q = query(submissionsRef, where('problemNumber', '==', problemNumber));
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error('문제 존재 여부 확인 에러:', error);
    return false;
  }
}

/**
 * CodeUp 제출 생성
 */
export async function createCodeUpSubmission(
  uid: string,
  data: Omit<CodeUpSubmission, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  try {
    // 중복 확인
    const exists = await checkProblemExists(uid, data.problemNumber);
    if (exists) {
      throw new Error('이미 제출한 문제입니다. 수정 페이지에서 수정해주세요.');
    }

    const submissionsRef = collection(db, `users/${uid}/codeupSubmissions`);
    const newDocRef = doc(submissionsRef);

    await setDoc(newDocRef, {
      ...data,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return newDocRef.id;
  } catch (error) {
    console.error('CodeUp 제출 생성 에러:', error);
    throw error;
  }
}

/**
 * CodeUp 제출 수정
 */
export async function updateCodeUpSubmission(
  uid: string,
  submissionId: string,
  data: Partial<Omit<CodeUpSubmission, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/codeupSubmissions/${submissionId}`);
    await updateDoc(docRef, {
      ...data,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('CodeUp 제출 수정 에러:', error);
    throw error;
  }
}

/**
 * CodeUp 제출 삭제
 */
export async function deleteCodeUpSubmission(uid: string, submissionId: string): Promise<void> {
  try {
    const docRef = doc(db, `users/${uid}/codeupSubmissions/${submissionId}`);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('CodeUp 제출 삭제 에러:', error);
    throw error;
  }
}
