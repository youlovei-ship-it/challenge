'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { createInflearnLog } from '@/lib/firebase/firestore';

export default function NewInflearnLogPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [courseTitle, setCourseTitle] = useState('');
  const [content, setContent] = useState('');
  const [studyDate, setStudyDate] = useState(new Date().toISOString().split('T')[0]); // 오늘 날짜 기본값
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'student') {
        router.push('/admin');
      }
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 유효성 검사
    if (!courseTitle || !content || !studyDate) {
      setError('모든 필드를 입력해주세요.');
      return;
    }

    if (courseTitle.length < 1 || courseTitle.length > 100) {
      setError('강의명은 1~100자 사이여야 합니다.');
      return;
    }

    if (content.length < 10) {
      setError('내용은 최소 10자 이상이어야 합니다.');
      return;
    }

    if (!user) return;

    try {
      setLoading(true);
      await createInflearnLog(user.uid, {
        courseTitle: courseTitle.trim(),
        content: content.trim(),
        studyDate: new Date(studyDate),
      });

      alert('기록이 작성되었습니다!');
      router.push('/inflearn');
    } catch (err: any) {
      setError(err.message || '기록 작성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <Loading />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span>📝</span>
            새 인프런 기록 작성
          </h1>
          <p className="text-gray-600 mt-2">학습한 내용과 느낀 점을 기록해보세요</p>
        </div>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                type="text"
                label="강의명"
                placeholder="React 완벽 가이드"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                required
                maxLength={100}
              />

              <Input
                type="date"
                label="수강 날짜"
                value={studyDate}
                onChange={(e) => setStudyDate(e.target.value)}
                required
              />

              <Textarea
                label="학습 내용 / 느낀 점"
                placeholder="오늘 학습한 내용과 느낀 점을 자유롭게 작성해주세요&#10;&#10;예시:&#10;- 오늘 배운 주요 개념&#10;- 어려웠던 부분&#10;- 새롭게 알게 된 점&#10;- 실습하면서 느낀 점"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={10}
              />
              <p className="text-sm text-gray-500 -mt-4">
                최소 10자 이상 입력하세요
              </p>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <Button type="submit" loading={loading}>
                  작성하기
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/inflearn')}
                >
                  취소
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
