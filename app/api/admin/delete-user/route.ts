/**
 * 학생 완전 삭제 API
 * Firebase Auth 계정과 Firestore 데이터를 모두 삭제합니다
 * 관리자만 접근 가능
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth } from '@/lib/firebase/admin-config';
import { deleteStudent } from '@/lib/firebase/admin';

/**
 * POST /api/admin/delete-user
 * Firebase Auth 계정과 Firestore 데이터를 삭제합니다
 */
export async function POST(request: NextRequest) {
  try {
    // 요청 본문 파싱
    const body = await request.json();
    const { studentId, adminEmail } = body;

    // 필수 파라미터 확인
    if (!studentId) {
      return NextResponse.json(
        { error: '학생 ID가 필요합니다.' },
        { status: 400 }
      );
    }

    if (!adminEmail) {
      return NextResponse.json(
        { error: '관리자 이메일이 필요합니다.' },
        { status: 401 }
      );
    }

    // 관리자 권한 확인
    const adminEmails = process.env.NEXT_PUBLIC_ADMIN_EMAILS?.split(',') || [];
    if (!adminEmails.includes(adminEmail)) {
      return NextResponse.json(
        { error: '관리자 권한이 없습니다.' },
        { status: 403 }
      );
    }

    // 1. Firestore 데이터 삭제 (기존 함수 사용)
    await deleteStudent(studentId);

    // 2. Firebase Auth 계정 삭제
    try {
      const adminAuth = getAdminAuth();
      await adminAuth.deleteUser(studentId);
      console.log(`Firebase Auth 계정 삭제 완료: ${studentId}`);
    } catch (authError: any) {
      // Auth 계정이 이미 삭제되었거나 없는 경우 무시
      if (authError.code !== 'auth/user-not-found') {
        console.error('Firebase Auth 계정 삭제 에러:', authError);
        // Auth 삭제 실패해도 Firestore는 이미 삭제되었으므로 계속 진행
      }
    }

    return NextResponse.json({
      success: true,
      message: '학생이 완전히 삭제되었습니다.',
    });
  } catch (error: any) {
    console.error('학생 삭제 API 에러:', error);
    return NextResponse.json(
      { error: error.message || '학생 삭제에 실패했습니다.' },
      { status: 500 }
    );
  }
}
