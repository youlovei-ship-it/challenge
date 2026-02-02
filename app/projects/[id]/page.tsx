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
import { getProject, updateProject, deleteProject } from '@/lib/firebase/firestore';
import { Project } from '@/types';
import { formatDate } from '@/lib/utils';

export default function ProjectDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<Project | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // 수정 모드 상태
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [vercelUrl, setGithubUrl] = useState('');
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
        loadProject();
      }
    }
  }, [user, authLoading, router, projectId]);

  const loadProject = async () => {
    if (!user) return;

    try {
      const data = await getProject(user.uid, projectId);
      if (!data) {
        alert('작품을 찾을 수 없습니다.');
        router.push('/projects');
        return;
      }
      setProject(data);
      setTitle(data.title);
      setDescription(data.description);
      setGithubUrl(data.vercelUrl || '');
    } catch (error) {
      console.error('작품 로딩 에러:', error);
      alert('작품을 불러오는데 실패했습니다.');
      router.push('/projects');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title || !description) {
      setError('제목과 설명은 필수입니다.');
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
      setUpdating(true);
      await updateProject(user.uid, projectId, {
        title: title.trim(),
        description: description.trim(),
        vercelUrl: vercelUrl.trim() || null,
      });

      alert('작품이 수정되었습니다!');
      setIsEditing(false);
      await loadProject();
    } catch (err: any) {
      setError(err.message || '작품 수정에 실패했습니다.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('정말 이 작품을 삭제하시겠습니까?')) {
      return;
    }

    if (!user) return;

    try {
      setDeleting(true);
      await deleteProject(user.uid, projectId);
      alert('작품이 삭제되었습니다.');
      router.push('/projects');
    } catch (error) {
      console.error('작품 삭제 에러:', error);
      alert('작품 삭제에 실패했습니다.');
    } finally {
      setDeleting(false);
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

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user || !project) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.push('/projects')}>
            ← 목록으로 돌아가기
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm text-gray-500 mb-1">
                  {project.weekNumber}주차
                </div>
                <CardTitle className="text-2xl">{project.title}</CardTitle>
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
                  label="작품 제목"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={100}
                />

                <Textarea
                  label="작품 설명"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={8}
                />

                <Input
                  type="url"
                  label="GitHub 링크 (선택)"
                  value={vercelUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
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
                      setTitle(project.title);
                      setDescription(project.description);
                      setGithubUrl(project.vercelUrl || '');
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
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    작품 설명
                  </h3>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {project.description}
                  </p>
                </div>

                {project.vercelUrl && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      GitHub 링크
                    </h3>
                    <a
                      href={project.vercelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline break-all flex items-center gap-1"
                    >
                      🔗 {project.vercelUrl}
                    </a>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    📅 제출일: {formatDate(project.createdAt)}
                  </p>
                  {project.updatedAt.getTime() !== project.createdAt.getTime() && (
                    <p className="text-sm text-gray-500">
                      수정일: {formatDate(project.updatedAt)}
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
