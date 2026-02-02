'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { ai900Lectures } from '@/data/ai900Lectures';
import { updateLectureTitleForAllStudents } from '@/lib/firebase/lectures';

export default function AdminLecturesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [lectures, setLectures] = useState(ai900Lectures);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'admin') {
        router.push('/dashboard');
      }
    }
  }, [user, authLoading, router]);

  const handleEdit = (lecture: typeof ai900Lectures[0]) => {
    setEditingId(lecture.id);
    setEditTitle(lecture.title);
  };

  const handleSave = async (lectureId: string) => {
    if (!editTitle.trim()) {
      alert('강좌 제목을 입력해주세요.');
      return;
    }

    try {
      setUpdating(true);
      await updateLectureTitleForAllStudents(lectureId, editTitle);
      
      // 로컬 상태 업데이트
      setLectures(
        lectures.map((l) =>
          l.id === lectureId ? { ...l, title: editTitle } : l
        )
      );
      
      setEditingId(null);
      alert('강좌 제목이 모든 학생에게 업데이트되었습니다!');
    } catch (error: any) {
      alert(error.message || '강좌 제목 업데이트에 실패했습니다.');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditTitle('');
  };

  if (authLoading) {
    return <Loading />;
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.push('/admin')}>
            ← 관리자 홈으로
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>📚</span>
              AI-900 강좌 관리 (31개)
            </CardTitle>
            <p className="text-sm text-gray-600 mt-2">
              강좌 제목을 수정하면 모든 학생에게 자동으로 적용됩니다.
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lectures.map((lecture) => (
                <div
                  key={lecture.id}
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex-shrink-0 w-12 text-center">
                    <span className="text-lg font-bold text-primary">
                      {lecture.order}
                    </span>
                  </div>

                  {editingId === lecture.id ? (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        disabled={updating}
                        autoFocus
                      />
                      <Button
                        size="sm"
                        onClick={() => handleSave(lecture.id)}
                        loading={updating}
                      >
                        저장
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={updating}
                      >
                        취소
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <p className="text-gray-900 font-medium">
                          {lecture.title}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(lecture)}
                      >
                        수정
                      </Button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
