'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Loading } from '@/components/ui/Loading';
import { getAI900Progress, getProjects, getRecentInflearnLogsCount, getCodeUpSubmissions } from '@/lib/firebase/firestore';
import { getCurrentWeek, formatDateShort } from '@/lib/utils';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [ai900Stats, setAI900Stats] = useState({ completed: 0, total: 31 });
  const [currentWeekProject, setCurrentWeekProject] = useState<any>(null);
  const [inflearnCount, setInflearnCount] = useState(0);
  const [codeupCount, setCodeupCount] = useState(0);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'student') {
        router.push('/admin');
      } else {
        loadDashboardData();
      }
    }
  }, [user, authLoading, router]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      // AI-900 진행률 조회
      const progress = await getAI900Progress(user.uid);
      const completedCount = progress.filter((p) => p.completed).length;
      const totalCount = progress.length;
      setAI900Stats({ completed: completedCount, total: totalCount });

      // 최근 완료한 강좌 3개
      const recentCompleted = progress
        .filter((p) => p.completed && p.completedAt)
        .sort((a, b) => (b.completedAt!.getTime() - a.completedAt!.getTime()))
        .slice(0, 3);

      // 현재 주차 작품 확인
      const currentWeek = getCurrentWeek();
      const projects = await getProjects(user.uid);
      const weekProject = projects.find((p) => p.weekNumber === currentWeek);
      setCurrentWeekProject(weekProject);

      // 최근 작품 2개
      const recentProjects = projects.slice(0, 2);

      // 인프런 기록 수
      const count = await getRecentInflearnLogsCount(user.uid);
      setInflearnCount(count);

      // CodeUp 제출 수
      const codeupSubmissions = await getCodeUpSubmissions(user.uid);
      setCodeupCount(codeupSubmissions.length);

      // 최근 활동 조합
      const activities = [
        ...recentCompleted.map((lec) => ({
          type: 'ai900',
          title: lec.title,
          date: lec.completedAt!,
        })),
        ...recentProjects.map((proj) => ({
          type: 'project',
          title: `${proj.weekNumber}주차: ${proj.title}`,
          date: proj.createdAt,
        })),
      ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5);

      setRecentActivities(activities);
    } catch (error) {
      console.error('대시보드 데이터 로딩 에러:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user) {
    return null;
  }

  const currentWeek = getCurrentWeek();
  const ai900Percentage = (ai900Stats.completed / ai900Stats.total) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            안녕하세요, {user.name}님! 👋
          </h1>
          <p className="text-gray-600 mt-2">오늘도 열심히 학습해봅시다!</p>
        </div>

        {/* 4개의 요약 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* AI-900 진행률 */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="text-3xl">📚</span>
                <CardTitle>AI-900 진행률</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary mb-2">
                {ai900Stats.completed} / {ai900Stats.total}
              </div>
              <p className="text-gray-600 mb-4">완료</p>
              <Progress value={ai900Percentage} />
              <Link href="/ai900">
                <Button className="w-full mt-4" variant="outline">
                  강의 보러가기
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* 이번 주 작품 */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="text-3xl">🎨</span>
                <CardTitle>이번 주 작품</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold text-gray-700 mb-2">
                {currentWeek}주차
              </div>
              {currentWeekProject ? (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">✅</span>
                    <span className="text-secondary font-medium">제출 완료</span>
                  </div>
                  <p className="text-gray-600 mb-4">{currentWeekProject.title}</p>
                  <Link href="/projects">
                    <Button className="w-full" variant="outline">
                      작품 보기
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">⏳</span>
                    <span className="text-warning font-medium">미제출</span>
                  </div>
                  <p className="text-gray-600 mb-4">아직 제출하지 않았습니다</p>
                  <Link href="/projects/new">
                    <Button className="w-full">
                      작품 제출하기
                    </Button>
                  </Link>
                </>
              )}
            </CardContent>
          </Card>

          {/* 인프런 기록 */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="text-3xl">📝</span>
                <CardTitle>인프런 기록</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold text-gray-700 mb-2">
                최근 7일
              </div>
              <div className="text-4xl font-bold text-primary mb-4">
                {inflearnCount}개 작성
              </div>
              <Link href="/inflearn/new">
                <Button className="w-full">
                  기록 작성하기
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* CodeUp 파이썬 100제 */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="text-3xl">🐍</span>
                <CardTitle>CodeUp 100제</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold text-gray-700 mb-2">
                전체 진행률
              </div>
              <div className="text-4xl font-bold text-purple-600 mb-2">
                {codeupCount} / 100
              </div>
              <p className="text-gray-600 mb-4">
                {((codeupCount / 100) * 100).toFixed(0)}% 완료
              </p>
              <Link href="/codeup/new">
                <Button className="w-full">
                  문제 제출하기
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* 최근 활동 */}
        <Card>
          <CardHeader>
            <CardTitle>최근 활동</CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivities.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                아직 활동 기록이 없습니다. 학습을 시작해보세요!
              </p>
            ) : (
              <div className="space-y-3">
                {recentActivities.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {activity.type === 'ai900' ? '✅' : '🎨'}
                      </span>
                      <div>
                        <p className="font-medium text-gray-900">
                          {activity.title}
                        </p>
                        <p className="text-sm text-gray-500">
                          {activity.type === 'ai900' ? 'AI-900 강의 완료' : '작품 제출'}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatDateShort(activity.date)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
