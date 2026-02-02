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
import { createProject } from '@/lib/firebase/firestore';

export default function NewProjectPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [weekNumber, setWeekNumber] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [vercelUrl, setVercelUrl] = useState('');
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
    if (!weekNumber || !title || !description) {
      setError('모든 필수 필드를 입력해주세요.');
      return;
    }

    const weekNum = parseInt(weekNumber);
    if (isNaN(weekNum) || weekNum < 1) {
      setError('주차 번호는 1 이상의 숫자여야 합니다.');
      return;
    }

    if (title.length < 1 || title.length > 100) {
      setError('작품 제목은 1~100자 사이여야 합니다.');
      return;
    }

    if (description.length < 10) {
      setError('작품 설명은 최소 10자 이상이어야 합니다.');
      return;
    }

    if (vercelUrl && !isValidUrl(vercelUrl)) {
      setError('올바른 URL 형식을 입력해주세요.');
      return;
    }

    if (!user) return;

    try {
      setLoading(true);
      await createProject(user.uid, {
        weekNumber: weekNum,
        title: title.trim(),
        description: description.trim(),
        vercelUrl: vercelUrl.trim() || null,
      });

      alert('작품이 제출되었습니다!');
      router.push('/projects');
    } catch (err: any) {
      setError(err.message || '작품 제출에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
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
            <span>🎨</span>
            새 작품 제출
          </h1>
          <p className="text-gray-600 mt-2">주차별로 1개의 작품만 제출 가능합니다</p>
        </div>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                type="number"
                label="주차 번호"
                placeholder="1"
                value={weekNumber}
                onChange={(e) => setWeekNumber(e.target.value)}
                required
                min="1"
              />
              <p className="text-sm text-gray-500 -mt-4">
                1 이상의 숫자를 입력하세요
              </p>

              <Input
                type="text"
                label="작품 제목"
                placeholder="React Todo App"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={100}
              />

              <Textarea
                label="작품 설명"
                placeholder="작품에 대한 설명을 입력하세요&#10;어떤 기술을 사용했는지, 무엇을 배웠는지 등을 작성해주세요"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={6}
              />
              <p className="text-sm text-gray-500 -mt-4">
                최소 10자 이상 입력하세요
              </p>

              <Input
                type="url"
                label="Vercel 배포 주소 (선택)"
                placeholder="https://my-project.vercel.app"
                value={vercelUrl}
                onChange={(e) => setVercelUrl(e.target.value)}
              />

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <Button type="submit" loading={loading}>
                  제출하기
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/projects')}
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
