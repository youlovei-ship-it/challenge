'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { createCodeUpSubmission } from '@/lib/firebase/firestore';

export default function NewCodeUpPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [problemNumber, setProblemNumber] = useState('');
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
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
    if (!problemNumber || !title || !code) {
      setError('문제 번호, 제목, 코드는 필수입니다.');
      return;
    }

    const problemNum = parseInt(problemNumber);
    if (isNaN(problemNum) || problemNum < 1 || problemNum > 100) {
      setError('문제 번호는 1~100 사이여야 합니다.');
      return;
    }

    if (title.length < 1 || title.length > 100) {
      setError('제목은 1~100자 사이여야 합니다.');
      return;
    }

    if (code.length < 1) {
      setError('코드를 입력해주세요.');
      return;
    }

    if (!user) return;

    try {
      setLoading(true);
      await createCodeUpSubmission(user.uid, {
        problemNumber: problemNum,
        title: title.trim(),
        code: code.trim(),
        description: description.trim() || null,
      });

      alert('문제가 제출되었습니다!');
      router.push('/codeup');
    } catch (err: any) {
      setError(err.message || '제출에 실패했습니다.');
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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span>🐍</span>
            새 문제 제출
          </h1>
          <p className="text-gray-600 mt-2">
            CodeUp 파이썬 기초 100제 중 푼 문제의 코드를 제출하세요
          </p>
        </div>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                type="number"
                label="문제 번호"
                placeholder="1"
                value={problemNumber}
                onChange={(e) => setProblemNumber(e.target.value)}
                required
                min="1"
                max="100"
              />
              <p className="text-sm text-gray-500 -mt-4">
                1~100 사이의 문제 번호를 입력하세요
              </p>

              <Input
                type="text"
                label="문제 제목"
                placeholder="예: Hello World 출력"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={100}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  파이썬 코드 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  rows={12}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm bg-gray-900 text-green-400"
                  placeholder="# 여기에 파이썬 코드를 입력하세요
print('Hello, World!')"
                />
              </div>

              <Textarea
                label="설명 / 느낀점 (선택)"
                placeholder="문제를 풀면서 어려웠던 점, 배운 점 등을 자유롭게 작성해주세요"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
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
                  onClick={() => router.push('/codeup')}
                >
                  취소
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">💡 팁</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• 같은 문제 번호는 1번만 제출 가능합니다</li>
            <li>• 제출 후 상세 페이지에서 수정할 수 있습니다</li>
            <li>• 코드는 실행 가능한 파이썬 코드를 작성해주세요</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
