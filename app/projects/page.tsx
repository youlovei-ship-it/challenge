'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { getProjects } from '@/lib/firebase/firestore';
import { Project } from '@/types';
import { formatDateShort } from '@/lib/utils';

export default function ProjectsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'student') {
        router.push('/admin');
      } else {
        loadProjects();
      }
    }
  }, [user, authLoading, router]);

  const loadProjects = async () => {
    if (!user) return;

    try {
      const data = await getProjects(user.uid);
      setProjects(data);
    } catch (error) {
      console.error('작품 목록 로딩 에러:', error);
      alert('작품 목록을 불러오는데 실패했습니다.');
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

  // 주차별로 그룹화
  const projectsByWeek = projects.reduce((acc, project) => {
    if (!acc[project.weekNumber]) {
      acc[project.weekNumber] = [];
    }
    acc[project.weekNumber].push(project);
    return acc;
  }, {} as Record<number, Project[]>);

  const weekNumbers = Object.keys(projectsByWeek)
    .map(Number)
    .sort((a, b) => b - a); // 최신 주차가 먼저

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <span>🎨</span>
              주간 작품 제출
            </h1>
            <p className="text-gray-600 mt-2">매주 1개의 작품을 제출해주세요</p>
          </div>
          <Link href="/projects/new">
            <Button>+ 새 작품 제출</Button>
          </Link>
        </div>

        {projects.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                아직 제출한 작품이 없습니다
              </h3>
              <p className="text-gray-600 mb-6">
                첫 번째 작품을 제출해보세요!
              </p>
              <Link href="/projects/new">
                <Button>작품 제출하기</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {weekNumbers.map((weekNumber) => (
              <div key={weekNumber}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {weekNumber}주차
                </h2>
                <div className="space-y-4">
                  {projectsByWeek[weekNumber].map((project) => (
                    <Card key={project.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <CardTitle>{project.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-700 whitespace-pre-wrap mb-4">
                          {project.description.length > 150
                            ? `${project.description.substring(0, 150)}...`
                            : project.description}
                        </p>
                        {project.vercelUrl && (
                          <a
                            href={project.vercelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline flex items-center gap-1"
                          >
                            🔗 GitHub: {project.vercelUrl}
                          </a>
                        )}
                        <p className="text-sm text-gray-500 mt-4">
                          📅 제출일: {formatDateShort(project.createdAt)}
                        </p>
                        {project.updatedAt.getTime() !== project.createdAt.getTime() && (
                          <p className="text-sm text-gray-500">
                            수정일: {formatDateShort(project.updatedAt)}
                          </p>
                        )}
                      </CardContent>
                      <CardFooter>
                        <Link href={`/projects/${project.id}`}>
                          <Button variant="outline" size="sm">
                            상세보기
                          </Button>
                        </Link>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
