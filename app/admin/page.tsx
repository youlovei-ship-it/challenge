'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { getAllStudents, deleteStudent } from '@/lib/firebase/admin';
import { StudentStats } from '@/types';
import { formatDateShort } from '@/lib/utils';

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<StudentStats[]>([]);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'admin') {
        router.push('/dashboard');
      } else {
        loadStudents();
      }
    }
  }, [user, authLoading, router]);

  const loadStudents = async () => {
    try {
      const data = await getAllStudents();
      setStudents(data);
    } catch (error) {
      console.error('학생 목록 로딩 에러:', error);
      alert('학생 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (studentId: string, studentName: string) => {
    const confirmation = confirm(
      `정말 "${studentName}" 학생을 삭제하시겠습니까?\n\n` +
      `⚠️ 이 작업은 되돌릴 수 없습니다!\n\n` +
      `삭제되는 데이터:\n` +
      `• Firebase Authentication 계정\n` +
      `• AI-900 진행 상황\n` +
      `• 작품 제출 내역\n` +
      `• 인프런 학습 기록\n` +
      `• CodeUp 제출 내역\n` +
      `• 사용자 정보`
    );

    if (!confirmation) {
      return;
    }

    const doubleCheck = prompt(
      `정말로 삭제하시려면 학생 이름을 정확히 입력하세요:\n"${studentName}"`
    );

    if (doubleCheck !== studentName) {
      alert('이름이 일치하지 않습니다. 삭제가 취소되었습니다.');
      return;
    }

    if (!user?.email) {
      alert('관리자 이메일을 확인할 수 없습니다.');
      return;
    }

    try {
      setDeleting(studentId);

      // API 호출하여 Firebase Auth + Firestore 모두 삭제
      const response = await fetch('/api/admin/delete-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          adminEmail: user.email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '학생 삭제에 실패했습니다.');
      }

      alert(`"${studentName}" 학생이 완전히 삭제되었습니다.\n(Firebase Authentication 계정 포함)`);
      await loadStudents(); // 목록 새로고침
    } catch (error: any) {
      console.error('학생 삭제 에러:', error);
      alert(error.message || '학생 삭제에 실패했습니다.');
    } finally {
      setDeleting(null);
    }
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user) {
    return null;
  }

  // 통계 계산
  const totalStudents = students.length;
  const avgAI900Progress =
    totalStudents > 0
      ? students.reduce((sum, s) => sum + s.ai900Completed, 0) / totalStudents
      : 0;
  const avgAI900Percentage = (avgAI900Progress / 31) * 100;
  const totalProjects = students.reduce((sum, s) => sum + s.projectsCount, 0);
  const totalInflearnLogs = students.reduce((sum, s) => sum + s.inflearnLogsCount, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span>👥</span>
            전체 학생 목록
          </h1>
          <p className="text-gray-600 mt-2">
            총 {totalStudents}명의 학생이 등록되어 있습니다
          </p>
        </div>

        {/* 전체 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent>
              <p className="text-gray-600 mb-1">평균 AI-900 진행률</p>
              <p className="text-4xl font-bold text-primary">
                {avgAI900Percentage.toFixed(0)}%
              </p>
              <p className="text-gray-500 text-sm mt-1">
                평균 {avgAI900Progress.toFixed(1)} / 31 완료
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-gray-600 mb-1">전체 작품 수</p>
              <p className="text-4xl font-bold text-secondary">{totalProjects}개</p>
              <p className="text-gray-500 text-sm mt-1">
                평균 {totalStudents > 0 ? (totalProjects / totalStudents).toFixed(1) : 0}개 /
                학생
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-gray-600 mb-1">전체 인프런 기록</p>
              <p className="text-4xl font-bold text-warning">{totalInflearnLogs}개</p>
              <p className="text-gray-500 text-sm mt-1">
                평균{' '}
                {totalStudents > 0 ? (totalInflearnLogs / totalStudents).toFixed(1) : 0}개 /
                학생
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 학생 목록 테이블 */}
        <Card>
          <CardHeader>
            <CardTitle>학생 목록</CardTitle>
          </CardHeader>
          <CardContent>
            {students.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">아직 등록된 학생이 없습니다.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">
                        이름
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">
                        이메일
                      </th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700">
                        AI-900
                      </th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700">
                        작품
                      </th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700">
                        인프런
                      </th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700">
                        가입일
                      </th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700">
                        액션
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr
                        key={student.user.uid}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-3 px-4">{student.user.name}</td>
                        <td className="py-3 px-4 text-gray-600 text-sm">
                          {student.user.email}
                        </td>
                        <td className="text-center py-3 px-4">
                          <span
                            className={`font-semibold ${
                              student.ai900Completed === student.ai900Total
                                ? 'text-secondary'
                                : 'text-primary'
                            }`}
                          >
                            {student.ai900Completed}/{student.ai900Total}
                          </span>
                        </td>
                        <td className="text-center py-3 px-4">
                          <span className="font-semibold text-gray-700">
                            {student.projectsCount}개
                          </span>
                        </td>
                        <td className="text-center py-3 px-4">
                          <span className="font-semibold text-gray-700">
                            {student.inflearnLogsCount}개
                          </span>
                        </td>
                        <td className="text-center py-3 px-4 text-gray-600 text-sm">
                          {formatDateShort(student.user.createdAt)}
                        </td>
                        <td className="text-center py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <Link href={`/admin/students/${student.user.uid}`}>
                              <Button size="sm" variant="outline">
                                상세보기
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteStudent(student.user.uid, student.user.name)}
                              loading={deleting === student.user.uid}
                              disabled={deleting !== null}
                            >
                              삭제
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
