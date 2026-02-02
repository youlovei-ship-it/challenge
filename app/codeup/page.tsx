'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { getCodeUpSubmissions } from '@/lib/firebase/firestore';
import { CodeUpSubmission } from '@/types';

export default function CodeUpPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState<CodeUpSubmission[]>([]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'student') {
        router.push('/admin');
      } else {
        loadSubmissions();
      }
    }
  }, [user, authLoading, router]);

  const loadSubmissions = async () => {
    if (!user) return;

    try {
      const data = await getCodeUpSubmissions(user.uid);
      setSubmissions(data);
    } catch (error) {
      console.error('제출 목록 로딩 에러:', error);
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

  // 제출 현황 통계
  const totalSubmissions = submissions.length;
  const completionRate = ((totalSubmissions / 100) * 100).toFixed(0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span>🐍</span>
            CodeUp 파이썬 기초 100제
          </h1>
          <p className="text-gray-600 mt-2">
            파이썬 기초 문제를 풀고 코드를 제출하세요
          </p>
        </div>

        {/* 진행률 카드 */}
        <Card className="mb-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 mb-1">전체 진행률</p>
                <p className="text-5xl font-bold">
                  {totalSubmissions}/100
                </p>
                <p className="text-purple-100 mt-1">{completionRate}% 완료</p>
              </div>
              <div className="text-right">
                <p className="text-6xl opacity-20">🎯</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            제출한 문제 ({totalSubmissions}개)
          </h2>
          <Link href="/codeup/new">
            <Button>+ 새 문제 제출</Button>
          </Link>
        </div>

        {submissions.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">🐍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                아직 제출한 문제가 없습니다
              </h3>
              <p className="text-gray-600 mb-6">
                파이썬 기초 100제를 풀고 코드를 제출해보세요!
              </p>
              <Link href="/codeup/new">
                <Button>첫 문제 제출하기</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {submissions.map((submission) => (
              <Card key={submission.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-sm font-semibold text-purple-600">
                        문제 {submission.problemNumber}번
                      </span>
                      <CardTitle className="text-lg mt-1">
                        {submission.title}
                      </CardTitle>
                    </div>
                    <span className="text-2xl">✅</span>
                  </div>
                </CardHeader>
                <CardContent>
                  {submission.description && (
                    <p className="text-sm text-gray-600 mb-3">
                      {submission.description.length > 100
                        ? `${submission.description.substring(0, 100)}...`
                        : submission.description}
                    </p>
                  )}
                  <div className="bg-gray-900 rounded-lg p-3 overflow-x-auto">
                    <code className="text-green-400 text-xs">
                      {submission.code.split('\n').slice(0, 3).join('\n')}
                      {submission.code.split('\n').length > 3 && '\n...'}
                    </code>
                  </div>
                </CardContent>
                <CardFooter>
                  <Link href={`/codeup/${submission.id}`} className="w-full">
                    <Button variant="outline" size="sm" className="w-full">
                      상세보기 / 수정
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
