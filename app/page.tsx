'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Loading } from '@/components/ui/Loading';
import { getAllStudents } from '@/lib/firebase/admin';
import { StudentStats } from '@/types';

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<StudentStats[]>([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await getAllStudents();
      setStudents(data);
    } catch (error) {
      console.error('대시보드 로딩 에러:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return <Loading />;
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
  const totalCodeUp = students.reduce((sum, s) => sum + (s.codeupCount || 0), 0);

  // 전체 진도율 계산 함수
  const calculateTotalProgress = (student: StudentStats): number => {
    const ai900Total = student.ai900Total || 31;
    const ai900Percent = ai900Total > 0 ? (student.ai900Completed / ai900Total) * 100 : 0;
    const codeupPercent = ((student.codeupCount || 0) / 100) * 100;
    const projectScore = student.projectsCount * 5; // 작품 1개당 5점
    const inflearnScore = student.inflearnLogsCount * 2; // 인프런 1개당 2점
    
    // 전체 점수 (AI-900 30% + CodeUp 30% + 작품 20% + 인프런 20%)
    const totalScore = (ai900Percent * 0.3) + (codeupPercent * 0.3) + 
                       (Math.min(projectScore, 100) * 0.2) + 
                       (Math.min(inflearnScore, 100) * 0.2);
    return totalScore;
  };

  // 순위 계산
  const rankedStudents = [...students]
    .map((student) => ({
      ...student,
      totalProgress: calculateTotalProgress(student),
    }))
    .sort((a, b) => b.totalProgress - a.totalProgress);

  const topThree = rankedStudents.slice(0, 3);
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* 헤더 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="text-4xl">📚</span>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900">전북인공지능고등학교</h1>
                <p className="text-base md:text-lg font-semibold text-primary">방학중 학습 챌린지</p>
                <p className="text-xs md:text-sm text-gray-600">학생 진행 상황 대시보드</p>
              </div>
            </div>
            <div className="flex gap-2">
              {!user ? (
                <>
                  <Link href="/auth/login">
                    <Button variant="outline" size="sm">로그인</Button>
                  </Link>
                  <Link href="/auth/signup">
                    <Button size="sm">회원가입</Button>
                  </Link>
                </>
              ) : (
                <Link href={user.role === 'admin' ? '/admin' : '/dashboard'}>
                  <Button size="sm">내 대시보드</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 전체 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="!text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 mb-1 text-sm">전체 학생</p>
                  <p className="text-5xl font-bold">{totalStudents}</p>
                  <p className="text-blue-100 text-sm mt-1">명</p>
                </div>
                <span className="text-6xl opacity-20">👥</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="!text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 mb-1 text-sm">평균 AI-900</p>
                  <p className="text-5xl font-bold">{avgAI900Percentage.toFixed(0)}%</p>
                  <p className="text-green-100 text-sm mt-1">{avgAI900Progress.toFixed(1)}/31 완료</p>
                </div>
                <span className="text-6xl opacity-20">📚</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="!text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 mb-1 text-sm">전체 작품</p>
                  <p className="text-5xl font-bold">{totalProjects}</p>
                  <p className="text-purple-100 text-sm mt-1">개 제출</p>
                </div>
                <span className="text-6xl opacity-20">🎨</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="!text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 mb-1 text-sm">인프런 기록</p>
                  <p className="text-5xl font-bold">{totalInflearnLogs}</p>
                  <p className="text-orange-100 text-sm mt-1">개 작성</p>
                </div>
                <span className="text-6xl opacity-20">📝</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 🏆 학습 순위 TOP 3 */}
        {topThree.length > 0 && (
          <Card className="mb-8 bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <span>🏆</span>
                학습 순위 TOP 3
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                전체 진도율 기준 (AI-900 30% + CodeUp 30% + 작품 20% + 인프런 20%)
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {topThree.map((student, index) => (
                  <div
                    key={student.user.uid}
                    className={`relative p-6 rounded-xl border-2 ${
                      index === 0
                        ? 'bg-gradient-to-br from-yellow-100 to-yellow-200 border-yellow-400 shadow-lg'
                        : index === 1
                        ? 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-400 shadow-md'
                        : 'bg-gradient-to-br from-orange-100 to-orange-200 border-orange-400 shadow-md'
                    }`}
                  >
                    {/* 메달 */}
                    <div className="absolute -top-4 -right-4 text-6xl drop-shadow-lg">
                      {medals[index]}
                    </div>

                    {/* 순위 */}
                    <div className="text-4xl font-bold mb-2" style={{
                      color: index === 0 ? '#b45309' : index === 1 ? '#4b5563' : '#c2410c'
                    }}>
                      {index + 1}위
                    </div>

                    {/* 학생 정보 */}
                    <div className="mb-4">
                      <h3 className="text-xl font-bold text-gray-900">
                        {student.user.name}
                      </h3>
                      <p className="text-sm text-gray-600">{student.user.email}</p>
                    </div>

                    {/* 전체 진도율 */}
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-semibold text-gray-700">전체 진도율</span>
                        <span className="text-2xl font-bold" style={{
                          color: index === 0 ? '#b45309' : index === 1 ? '#4b5563' : '#c2410c'
                        }}>
                          {student.totalProgress.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={student.totalProgress} showPercentage={false} />
                    </div>

                    {/* 세부 점수 */}
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">📚 AI-900</span>
                        <span className="font-semibold">{student.ai900Completed}/31</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">🐍 CodeUp</span>
                        <span className="font-semibold">{student.codeupCount || 0}/100</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">🎨 작품</span>
                        <span className="font-semibold">{student.projectsCount}개</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">📝 인프런</span>
                        <span className="font-semibold">{student.inflearnLogsCount}개</span>
                      </div>
                    </div>

                    {/* 관리자 링크 */}
                    {user && user.role === 'admin' && (
                      <Link href={`/admin/students/${student.user.uid}`} className="mt-4 block">
                        <Button size="sm" variant="outline" className="w-full">
                          상세보기
                        </Button>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 학생별 진행률 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">학생별 학습 진행률</CardTitle>
          </CardHeader>
          <CardContent>
            {students.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🎓</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  아직 등록된 학생이 없습니다
                </h3>
                <p className="text-gray-600 mb-6">
                  회원가입하여 학습을 시작하세요!
                </p>
                <Link href="/auth/signup">
                  <Button>회원가입하기</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {students.map((student) => {
                  const studentProgress = (student.ai900Completed / student.ai900Total) * 100;
                  return (
                    <div
                      key={student.user.uid}
                      className="p-5 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white text-xl font-bold">
                            {student.user.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900">
                              {student.user.name}
                            </h4>
                            <p className="text-sm text-gray-500">{student.user.email}</p>
                          </div>
                        </div>
                        {user && user.role === 'admin' && (
                          <Link href={`/admin/students/${student.user.uid}`}>
                            <Button size="sm" variant="outline">상세보기</Button>
                          </Link>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">AI-900 진행률</p>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-primary">
                              {student.ai900Completed}/{student.ai900Total}
                            </span>
                            <span className="text-sm text-gray-500">
                              ({studentProgress.toFixed(0)}%)
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">제출 작품</p>
                          <div className="text-2xl font-bold text-secondary">
                            {student.projectsCount}개
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">인프런 기록</p>
                          <div className="text-2xl font-bold text-warning">
                            {student.inflearnLogsCount}개
                          </div>
                        </div>
                      </div>

                      <Progress value={studentProgress} showPercentage={false} />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 하단 링크 */}
        {!user && (
          <div className="mt-8 text-center">
            <Card className="bg-primary text-white">
              <CardContent className="py-8">
                <h3 className="text-2xl font-bold mb-3">지금 시작하세요! 🚀</h3>
                <p className="text-blue-100 mb-6">
                  회원가입하고 AI-900 학습 챌린지에 참여하세요
                </p>
                <div className="flex justify-center gap-4">
                  <Link href="/auth/signup">
                    <Button variant="secondary" size="lg">회원가입</Button>
                  </Link>
                  <Link href="/auth/login">
                    <Button variant="outline" size="lg" className="!text-white !border-white hover:!bg-blue-600">
                      로그인
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
