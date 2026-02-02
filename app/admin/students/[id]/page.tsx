'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Loading } from '@/components/ui/Loading';
import { getStudentDetails } from '@/lib/firebase/admin';
import { createProject, updateProject, deleteProject } from '@/lib/firebase/firestore';
import { AI900Progress, Project, InflearnLog, User } from '@/types';
import { formatDate, formatDateShort } from '@/lib/utils';

export default function StudentDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const studentId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<User | null>(null);
  const [ai900Progress, setAI900Progress] = useState<AI900Progress[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [inflearnLogs, setInflearnLogs] = useState<InflearnLog[]>([]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'admin') {
        router.push('/dashboard');
      } else {
        loadStudentDetails();
      }
    }
  }, [user, authLoading, router, studentId]);

  const loadStudentDetails = async () => {
    try {
      const data = await getStudentDetails(studentId);
      setStudent(data.user);
      setAI900Progress(data.ai900Progress);
      setProjects(data.projects);
      setInflearnLogs(data.inflearnLogs);
    } catch (error) {
      console.error('학생 상세 정보 로딩 에러:', error);
      alert('학생 정보를 불러오는데 실패했습니다.');
      router.push('/admin');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async (
    weekNumber: number,
    title: string,
    description: string,
    vercelUrl: string | null
  ) => {
    try {
      await createProject(studentId, {
        weekNumber,
        title,
        description,
        vercelUrl,
      });
      alert('작품이 추가되었습니다!');
      await loadStudentDetails();
    } catch (error: any) {
      alert(error.message || '작품 추가에 실패했습니다.');
    }
  };

  const handleEditProject = async (project: Project) => {
    const title = prompt('작품 제목:', project.title);
    if (title === null) return; // 취소

    const desc = prompt('작품 설명:', project.description);
    if (desc === null) return;

    const github = prompt('GitHub 링크 (없으면 비워두세요):', project.vercelUrl || '');

    try {
      await updateProject(studentId, project.id, {
        title,
        description: desc,
        vercelUrl: github || null,
      });
      alert('작품이 수정되었습니다!');
      await loadStudentDetails();
    } catch (error: any) {
      alert(error.message || '작품 수정에 실패했습니다.');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('정말 이 작품을 삭제하시겠습니까?')) {
      return;
    }

    try {
      await deleteProject(studentId, projectId);
      alert('작품이 삭제되었습니다!');
      await loadStudentDetails();
    } catch (error: any) {
      alert(error.message || '작품 삭제에 실패했습니다.');
    }
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user || !student) {
    return null;
  }

  const completedCount = ai900Progress.filter((p) => p.completed).length;
  const totalCount = ai900Progress.length;
  const percentage = (completedCount / totalCount) * 100;
  const completedLectures = ai900Progress.filter((p) => p.completed);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.push('/admin')}>
            ← 목록으로 돌아가기
          </Button>
        </div>

        {/* 학생 기본 정보 */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="text-4xl">👤</span>
              <div>
                <CardTitle className="text-3xl">{student.name}</CardTitle>
                <p className="text-gray-600 mt-1">{student.email}</p>
                <p className="text-sm text-gray-500 mt-1">
                  가입일: {formatDate(student.createdAt)}
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* AI-900 진행 상황 */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>📚</span>
              AI-900 진행 상황
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-lg font-semibold text-gray-700">
                  진행률: {completedCount} / {totalCount} 완료
                </p>
                <p className="text-2xl font-bold text-primary">
                  {percentage.toFixed(0)}%
                </p>
              </div>
              <Progress value={percentage} />
            </div>

            {completedLectures.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">
                  완료한 강좌 ({completedLectures.length}개)
                </h4>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {completedLectures.map((lecture) => (
                    <div
                      key={lecture.id}
                      className="flex items-center justify-between p-3 bg-green-50 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-green-600 font-semibold">✓</span>
                        <span className="text-gray-900">{lecture.title}</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        <div>수강: {formatDateShort(lecture.studyDate)}</div>
                        {lecture.completedAt && (
                          <div>완료: {formatDateShort(lecture.completedAt)}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 작품 제출 내역 */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <span>🎨</span>
                작품 제출 내역 ({projects.length}개)
              </CardTitle>
              <Button
                size="sm"
                onClick={() => {
                  const weekNum = prompt('추가할 주차 번호를 입력하세요:');
                  if (weekNum) {
                    const title = prompt('작품 제목을 입력하세요:');
                    if (title) {
                      const desc = prompt('작품 설명을 입력하세요:');
                      if (desc) {
                        const github = prompt('GitHub 링크를 입력하세요 (선택, 없으면 취소):');
                        handleAddProject(parseInt(weekNum), title, desc, github || null);
                      }
                    }
                  }
                }}
              >
                + 작품 추가
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                아직 제출한 작품이 없습니다.
              </p>
            ) : (
              <div className="space-y-4">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className="text-sm font-semibold text-primary">
                          {project.weekNumber}주차
                        </span>
                        <h4 className="text-lg font-semibold text-gray-900">
                          {project.title}
                        </h4>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-sm text-gray-500">
                          {formatDateShort(project.createdAt)}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditProject(project)}
                        >
                          수정
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleDeleteProject(project.id)}
                        >
                          삭제
                        </Button>
                      </div>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap mb-3">
                      {project.description}
                    </p>
                    {project.vercelUrl && (
                      <a
                        href={project.vercelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1 text-sm"
                      >
                        🔗 {project.vercelUrl}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 인프런 수강 기록 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>📝</span>
              인프런 수강 기록 ({inflearnLogs.length}개)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {inflearnLogs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                아직 작성한 기록이 없습니다.
              </p>
            ) : (
              <div className="space-y-4">
                {inflearnLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">
                        {log.courseTitle}
                      </h4>
                      <span className="text-sm text-gray-500">
                        {formatDateShort(log.createdAt)}
                      </span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {log.content}
                    </p>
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
