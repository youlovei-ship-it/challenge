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
import { getInflearnLog, updateInflearnLog, deleteInflearnLog } from '@/lib/firebase/firestore';
import { InflearnLog } from '@/types';
import { formatDate } from '@/lib/utils';

export default function InflearnLogDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const logId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [log, setLog] = useState<InflearnLog | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // 수정 모드 상태
  const [courseTitle, setCourseTitle] = useState('');
  const [content, setContent] = useState('');
  const [studyDate, setStudyDate] = useState('');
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
        loadLog();
      }
    }
  }, [user, authLoading, router, logId]);

  const loadLog = async () => {
    if (!user) return;

    try {
      const data = await getInflearnLog(user.uid, logId);
      if (!data) {
        alert('기록을 찾을 수 없습니다.');
        router.push('/inflearn');
        return;
      }
      setLog(data);
      setCourseTitle(data.courseTitle);
      setContent(data.content);
      setStudyDate(data.studyDate.toISOString().split('T')[0]);
    } catch (error) {
      console.error('기록 로딩 에러:', error);
      alert('기록을 불러오는데 실패했습니다.');
      router.push('/inflearn');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!courseTitle || !content) {
      setError('강의명과 내용은 필수입니다.');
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
      setUpdating(true);
      await updateInflearnLog(user.uid, logId, {
        courseTitle: courseTitle.trim(),
        content: content.trim(),
        studyDate: new Date(studyDate),
      });

      alert('기록이 수정되었습니다!');
      setIsEditing(false);
      await loadLog();
    } catch (err: any) {
      setError(err.message || '기록 수정에 실패했습니다.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('정말 이 기록을 삭제하시겠습니까?')) {
      return;
    }

    if (!user) return;

    try {
      setDeleting(true);
      await deleteInflearnLog(user.uid, logId);
      alert('기록이 삭제되었습니다.');
      router.push('/inflearn');
    } catch (error) {
      console.error('기록 삭제 에러:', error);
      alert('기록 삭제에 실패했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user || !log) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.push('/inflearn')}>
            ← 목록으로 돌아가기
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-2xl">{log.courseTitle}</CardTitle>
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
                  label="강의명"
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
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows={12}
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
                      setCourseTitle(log.courseTitle);
                      setContent(log.content);
                      setStudyDate(log.studyDate.toISOString().split('T')[0]);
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
                    학습 내용
                  </h3>
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {log.content}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    📚 수강일: {formatDate(log.studyDate)}
                  </p>
                  <p className="text-sm text-gray-500">
                    📅 작성일: {formatDate(log.createdAt)}
                  </p>
                  {log.updatedAt.getTime() !== log.createdAt.getTime() && (
                    <p className="text-sm text-gray-500">
                      수정일: {formatDate(log.updatedAt)}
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
