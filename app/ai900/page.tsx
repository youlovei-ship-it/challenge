'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Progress } from '@/components/ui/Progress';
import { Loading } from '@/components/ui/Loading';
import { 
  getAI900Progress, 
  createAI900Lecture, 
  updateAI900Lecture, 
  deleteAI900Lecture,
  toggleLectureCompletion 
} from '@/lib/firebase/firestore';
import { AI900Progress } from '@/types';
import { formatDate, formatDateShort } from '@/lib/utils';

export default function AI900Page() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<AI900Progress[]>([]);
  const [updatingLectures, setUpdatingLectures] = useState<Set<string>>(new Set());
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'student') {
        router.push('/admin');
      } else {
        loadProgress();
      }
    }
  }, [user, authLoading, router]);

  const loadProgress = async () => {
    if (!user) return;

    try {
      const data = await getAI900Progress(user.uid);
      setProgress(data);
    } catch (error) {
      console.error('진행 상황 로딩 에러:', error);
      alert('진행 상황을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (lectureId: string, currentStatus: boolean) => {
    if (!user) return;
    if (updatingLectures.has(lectureId)) return;

    setUpdatingLectures((prev) => new Set(prev).add(lectureId));

    try {
      await toggleLectureCompletion(user.uid, lectureId, !currentStatus);
      await loadProgress(); // 목록 새로고침
    } catch (error) {
      console.error('강좌 완료 토글 에러:', error);
      alert('변경 사항을 저장하는데 실패했습니다.');
    } finally {
      setUpdatingLectures((prev) => {
        const newSet = new Set(prev);
        newSet.delete(lectureId);
        return newSet;
      });
    }
  };

  const handleAdd = async () => {
    if (!user) return;
    if (!newTitle.trim()) {
      alert('강좌 제목을 입력해주세요.');
      return;
    }

    try {
      await createAI900Lecture(user.uid, {
        title: newTitle.trim(),
        studyDate: new Date(newDate),
        completed: false,
      });
      setNewTitle('');
      setNewDate(new Date().toISOString().split('T')[0]);
      setIsAdding(false);
      await loadProgress();
    } catch (error: any) {
      alert(error.message || '강좌 추가에 실패했습니다.');
    }
  };

  const handleEdit = (lecture: AI900Progress) => {
    setEditingId(lecture.id);
    setEditTitle(lecture.title);
    setEditDate(lecture.studyDate.toISOString().split('T')[0]);
  };

  const handleUpdate = async (lectureId: string) => {
    if (!user) return;
    if (!editTitle.trim()) {
      alert('강좌 제목을 입력해주세요.');
      return;
    }

    try {
      await updateAI900Lecture(user.uid, lectureId, {
        title: editTitle.trim(),
        studyDate: new Date(editDate),
      });
      setEditingId(null);
      await loadProgress();
    } catch (error: any) {
      alert(error.message || '강좌 수정에 실패했습니다.');
    }
  };

  const handleDelete = async (lectureId: string, title: string) => {
    if (!confirm(`"${title}" 강좌를 삭제하시겠습니까?`)) {
      return;
    }

    if (!user) return;

    try {
      await deleteAI900Lecture(user.uid, lectureId);
      await loadProgress();
    } catch (error: any) {
      alert(error.message || '강좌 삭제에 실패했습니다.');
    }
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user) {
    return null;
  }

  const completedCount = progress.filter((p) => p.completed).length;
  const totalCount = progress.length;
  const percentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span>📚</span>
            AI-900 Azure AI Fundamentals
          </h1>
          <p className="text-gray-600 mt-2">수강한 강좌를 추가하고 완료하면 체크해주세요</p>
        </div>

        {/* 진행률 카드 */}
        <Card className="mb-6">
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-gray-600">진행률</p>
                <p className="text-3xl font-bold text-primary">
                  {completedCount} / {totalCount}
                </p>
              </div>
              <div className="text-right">
                <p className="text-gray-600">완료</p>
                <p className="text-3xl font-bold text-secondary">
                  {percentage.toFixed(0)}%
                </p>
              </div>
            </div>
            {totalCount > 0 && <Progress value={percentage} />}
            <p className="text-gray-500 text-sm mt-2">
              {totalCount > 0 ? `${totalCount - completedCount}개 남음` : '강좌를 추가해주세요'}
            </p>
          </CardContent>
        </Card>

        {/* 강좌 추가 버튼 */}
        <div className="mb-6">
          {!isAdding ? (
            <Button onClick={() => setIsAdding(true)} className="w-full">
              + 새 강좌 추가
            </Button>
          ) : (
            <Card className="bg-blue-50 border-2 border-blue-300">
              <CardContent>
                <h3 className="font-semibold text-gray-900 mb-4">새 강좌 추가</h3>
                <div className="space-y-4">
                  <Input
                    type="text"
                    label="강좌 제목"
                    placeholder="예: AI 개요 및 소개"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                  <Input
                    type="date"
                    label="수강 날짜"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    required
                  />
                  <div className="flex gap-2">
                    <Button onClick={handleAdd} className="flex-1">
                      추가
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsAdding(false);
                        setNewTitle('');
                        setNewDate(new Date().toISOString().split('T')[0]);
                      }}
                      className="flex-1"
                    >
                      취소
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* 강좌 목록 */}
        {progress.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                아직 추가된 강좌가 없습니다
              </h3>
              <p className="text-gray-600 mb-6">
                수강한 AI-900 강좌를 추가해주세요!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {progress.map((lecture) => (
              <Card
                key={lecture.id}
                className={`transition-all ${
                  lecture.completed ? 'bg-green-50 border-2 border-green-200' : 'hover:shadow-lg'
                }`}
              >
                <CardContent className="!p-4">
                  {editingId === lecture.id ? (
                    // 수정 모드
                    <div className="space-y-4">
                      <Input
                        type="text"
                        label="강좌 제목"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        required
                      />
                      <Input
                        type="date"
                        label="수강 날짜"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        required
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleUpdate(lecture.id)}>
                          저장
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingId(null)}
                        >
                          취소
                        </Button>
                      </div>
                    </div>
                  ) : (
                    // 보기 모드
                    <div className="flex items-start gap-4">
                      {/* 체크박스 */}
                      <div className="flex-shrink-0 mt-1">
                        <div
                          className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all cursor-pointer ${
                            lecture.completed
                              ? 'bg-secondary border-secondary'
                              : 'border-gray-300 hover:border-primary'
                          }`}
                          onClick={() => handleToggle(lecture.id, lecture.completed)}
                        >
                          {lecture.completed && (
                            <svg
                              className="w-4 h-4 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={3}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </div>
                      </div>

                      {/* 강좌 정보 */}
                      <div className="flex-1 min-w-0">
                        <h3
                          className={`text-lg font-semibold mb-1 ${
                            lecture.completed ? 'text-gray-700 line-through' : 'text-gray-900'
                          }`}
                        >
                          {lecture.title}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <span>📅 수강일: {formatDateShort(lecture.studyDate)}</span>
                          {lecture.completed && lecture.completedAt && (
                            <span className="text-green-600">
                              ✓ 완료: {formatDateShort(lecture.completedAt)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 액션 버튼 */}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(lecture);
                          }}
                        >
                          수정
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(lecture.id, lecture.title);
                          }}
                        >
                          삭제
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 완료 축하 메시지 */}
        {progress.length >= 31 && completedCount >= 31 && (
          <Card className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-300">
            <CardContent className="text-center py-8">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                축하합니다!
              </h3>
              <p className="text-gray-700">
                AI-900 강좌 31개 이상을 완료하셨습니다!
              </p>
            </CardContent>
          </Card>
        )}

        {/* 안내 메시지 */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">💡 사용 방법</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• "새 강좌 추가" 버튼으로 수강한 강좌를 추가하세요</li>
            <li>• 강좌 제목과 수강 날짜를 입력해주세요</li>
            <li>• 체크박스를 클릭하여 완료 표시를 할 수 있습니다</li>
            <li>• "수정" 버튼으로 제목과 날짜를 변경할 수 있습니다</li>
            <li>• "삭제" 버튼으로 잘못 추가한 강좌를 제거할 수 있습니다</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
