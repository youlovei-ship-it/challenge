import { collection, doc, getDocs, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from './config';

/**
 * AI-900 강좌 제목 업데이트 (관리자 전용)
 */
export async function updateLectureTitle(
  userId: string,
  lectureId: string,
  newTitle: string
): Promise<void> {
  try {
    const lectureRef = doc(db, 'users', userId, 'ai900Progress', lectureId);
    await updateDoc(lectureRef, {
      title: newTitle,
    });
  } catch (error) {
    console.error('강좌 제목 업데이트 에러:', error);
    throw new Error('강좌 제목 업데이트에 실패했습니다.');
  }
}

/**
 * 모든 학생의 특정 강좌 제목 일괄 업데이트 (관리자 전용)
 */
export async function updateLectureTitleForAllStudents(
  lectureId: string,
  newTitle: string
): Promise<void> {
  try {
    // 모든 학생 조회
    const usersSnapshot = await getDocs(collection(db, 'users'));
    
    // 각 학생의 해당 강좌 제목 업데이트
    const updatePromises = usersSnapshot.docs.map(async (userDoc) => {
      const lectureRef = doc(db, 'users', userDoc.id, 'ai900Progress', lectureId);
      await updateDoc(lectureRef, {
        title: newTitle,
      });
    });

    await Promise.all(updatePromises);
  } catch (error) {
    console.error('전체 강좌 제목 업데이트 에러:', error);
    throw new Error('전체 강좌 제목 업데이트에 실패했습니다.');
  }
}
