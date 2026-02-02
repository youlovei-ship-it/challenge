import { collection, getDocs, query, where, orderBy, doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from './config';
import { getAI900Progress, getProjects, getInflearnLogs, getCodeUpSubmissions } from './firestore';
import { StudentStats } from '@/types';

/**
 * 전체 학생 목록 조회 (관리자용)
 */
export async function getAllStudents(): Promise<StudentStats[]> {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('role', '==', 'student'), orderBy('name', 'asc'));
    const snapshot = await getDocs(q);

    const students: StudentStats[] = [];

    for (const doc of snapshot.docs) {
      const userData = doc.data();
      const uid = doc.id;

      // 각 학생의 진행 상황 조회
      const ai900Progress = await getAI900Progress(uid);
      const projects = await getProjects(uid);
      const inflearnLogs = await getInflearnLogs(uid);
      const codeupSubmissions = await getCodeUpSubmissions(uid);

      const ai900Completed = ai900Progress.filter((p) => p.completed).length;
      const ai900Total = ai900Progress.length;

      students.push({
        user: {
          uid,
          email: userData.email,
          name: userData.name,
          role: userData.role,
          createdAt: userData.createdAt.toDate(),
        },
        ai900Completed,
        ai900Total: ai900Total || 31, // 강좌가 없으면 31로 기본값
        projectsCount: projects.length,
        inflearnLogsCount: inflearnLogs.length,
        codeupCount: codeupSubmissions.length,
      });
    }

    return students;
  } catch (error) {
    console.error('전체 학생 조회 에러:', error);
    throw error;
  }
}

/**
 * 특정 학생의 상세 정보 조회 (관리자용)
 */
export async function getStudentDetails(studentId: string) {
  try {
    // 학생 기본 정보
    const usersRef = collection(db, 'users');
    const userSnapshot = await getDocs(query(usersRef, where('__name__', '==', studentId)));

    if (userSnapshot.empty) {
      throw new Error('학생을 찾을 수 없습니다.');
    }

    const userData = userSnapshot.docs[0].data();
    const user = {
      uid: studentId,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      createdAt: userData.createdAt.toDate(),
    };

    // AI-900 진행 상황
    const ai900Progress = await getAI900Progress(studentId);

    // 작품 목록
    const projects = await getProjects(studentId);

    // 인프런 기록
    const inflearnLogs = await getInflearnLogs(studentId);

    return {
      user,
      ai900Progress,
      projects,
      inflearnLogs,
    };
  } catch (error) {
    console.error('학생 상세 정보 조회 에러:', error);
    throw error;
  }
}

/**
 * 학생 삭제 (관리자용)
 * Firestore 데이터만 삭제됩니다.
 * Firebase Auth 계정은 Firebase Console에서 수동으로 삭제해야 합니다.
 */
export async function deleteStudent(studentId: string): Promise<void> {
  try {
    const batch = writeBatch(db);

    // 1. AI-900 진행 상황 삭제
    const ai900Ref = collection(db, `users/${studentId}/ai900Progress`);
    const ai900Snapshot = await getDocs(ai900Ref);
    ai900Snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });

    // 2. 작품 삭제
    const projectsRef = collection(db, `users/${studentId}/projects`);
    const projectsSnapshot = await getDocs(projectsRef);
    projectsSnapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });

    // 3. 인프런 기록 삭제
    const inflearnRef = collection(db, `users/${studentId}/inflearnLogs`);
    const inflearnSnapshot = await getDocs(inflearnRef);
    inflearnSnapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });

    // 4. CodeUp 제출 삭제
    const codeupRef = collection(db, `users/${studentId}/codeupSubmissions`);
    const codeupSnapshot = await getDocs(codeupRef);
    codeupSnapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });

    // 5. 사용자 문서 삭제
    const userDocRef = doc(db, 'users', studentId);
    batch.delete(userDocRef);

    // 일괄 삭제 실행
    await batch.commit();

    console.log(`학생 ${studentId}의 모든 Firestore 데이터가 삭제되었습니다.`);
  } catch (error) {
    console.error('학생 삭제 에러:', error);
    throw new Error('학생 삭제에 실패했습니다.');
  }
}
