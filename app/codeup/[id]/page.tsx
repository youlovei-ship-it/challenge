'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Loading } from '@/components/ui/Loading';
import { getCodeUpSubmission, updateCodeUpSubmission, deleteCodeUpSubmission } from '@/lib/firebase/firestore';
import { CodeUpSubmission } from '@/types';
import { formatDate } from '@/lib/utils';

export default function CodeUpDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const submissionId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [submission, setSubmission] = useState<CodeUpSubmission | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // 수정 모드 상태
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'student') {
        router.push('/admin');
      } else {
        loadSubmission();
      }
    }
  }, [user, authLoading, router, submissionId]);

  const loadSubmission = async () => {
    if (!user) return;

    try {
      const data = await getCodeUpSubmission(user.uid, submissionId);
      if (!data) {
        alert('제출을 찾을 수 없습니다.');
        router.push('/codeup');
        return;
      }
      setSubmission(data);
      setTitle(data.title);
      setCode(data.code);
      setDescription(data.description || '');
    } catch (error) {
      console.error('제출 로딩 에러:', error);
      alert('제출을 불러오는데 실패했습니다.');
      router.push('/codeup');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title || !code) {
      setError('제목과 코드는 필수입니다.');
      return;
    }

    if (title.length < 1 || title.length > 100) {
      setError('제목은 1~100자 사이여야 합니다.');
      return;
    }

    if (!user) return;

    try {
      setUpdating(true);
      await updateCodeUpSubmission(user.uid, submissionId, {
        title: title.trim(),
        code: code.trim(),
        description: description.trim() || null,
      });

      alert('제출이 수정되었습니다!');
      setIsEditing(false);
      await loadSubmission();
    } catch (err: any) {
      setError(err.message || '수정에 실패했습니다.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('정말 이 제출을 삭제하시겠습니까?')) {
      return;
    }

    if (!user) return;

    try {
      setDeleting(true);
      await deleteCodeUpSubmission(user.uid, submissionId);
      alert('제출이 삭제되었습니다.');
      router.push('/codeup');
    } catch (error) {
      console.error('제출 삭제 에러:', error);
      alert('제출 삭제에 실패했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user || !submission) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.push('/codeup')}>
            ← 목록으로 돌아가기
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-sm font-semibold text-purple-600">
                  문제 {submission.problemNumber}번
                </span>
                <CardTitle className="text-2xl mt-1">{submission.title}</CardTitle>
              </div>
              {!isEditing && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditing(true)}
                  >
                    수정
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={handleDelete}
                    loading={deleting}
                  >
                    삭제
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent>
            {isEditing ? (
              <form onSubmit={handleUpdate} className="space-y-6">
                <Input
                  type="text"
                  label="문제 제목"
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
                    rows={16}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm bg-gray-900 text-green-400"
                  />
                </div>

                <Textarea
                  label="설명 / 느낀점 (선택)"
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
                  <Button type="submit" loading={updating}>
                    저장
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false);
                      setTitle(submission.title);
                      setCode(submission.code);
                      setDescription(submission.description || '');
                      setError('');
                    }}
                  >
                    취소
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    파이썬 코드
                  </h3>
                  <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-green-400 text-sm font-mono">
                      {submission.code}
                    </pre>
                  </div>
                </div>

                {submission.description && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      설명 / 느낀점
                    </h3>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                      {submission.description}
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    📅 제출일: {formatDate(submission.createdAt)}
                  </p>
                  {submission.updatedAt.getTime() !== submission.createdAt.getTime() && (
                    <p className="text-sm text-gray-500">
                      수정일: {formatDate(submission.updatedAt)}
                    </p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
