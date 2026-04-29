import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import { AuthGuard } from 'src/auth/guard';
import DashboardLayout from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

// ----------------------------------------------------------------------

// OVERVIEW
const IndexPage = lazy(() => import('src/pages/dashboard/app'));

// MANAGEMENT PAGES
const UserManagementPage = lazy(() => import('src/pages/user-management'));
const CourseManagementPage = lazy(() => import('src/pages/course-management'));
const LessonManagementPage = lazy(() => import('src/pages/lesson-management'));
const TestManagementPage = lazy(() => import('src/pages/test-management'));
const ResultsPage = lazy(() => import('src/pages/results'));

// KNOWLEDGE BASE MANAGEMENT PAGES
const MenuManagementPage = lazy(() => import('src/pages/menu-management'));
const PromotionsManagementPage = lazy(() => import('src/pages/promotions-management'));
const ContentGenerationPage = lazy(() => import('src/pages/content-generation'));

// USER PAGES
const MyCoursesPage = lazy(() => import('src/pages/my-courses'));
const LearningPage = lazy(() => import('src/pages/learning'));
const StartLessonPage = lazy(() => import('src/pages/start-lesson'));
const TakeTestPage = lazy(() => import('src/pages/take-test'));
// ----------------------------------------------------------------------

export const dashboardRoutes = [
  {
    path: 'dashboard',
    element: (
      <AuthGuard>
        <DashboardLayout>
          <Suspense fallback={<LoadingScreen />}>
            <Outlet />
          </Suspense>
        </DashboardLayout>
      </AuthGuard>
    ),
    children: [
      { element: <IndexPage />, index: true },
      { path: 'user-management', element: <UserManagementPage /> },
      { path: 'course-management', element: <CourseManagementPage /> },
      { path: 'lesson-management', element: <LessonManagementPage /> },
      { path: 'test-management', element: <TestManagementPage /> },
      { path: 'results', element: <ResultsPage /> },
      { path: 'my-courses', element: <MyCoursesPage /> },
      { path: 'learning/:courseId', element: <LearningPage /> },
      { path: 'start-lesson/:courseId/:lessonId', element: <StartLessonPage /> },
      { path: 'test/:courseId/:lessonId', element: <TakeTestPage /> },
      // Knowledge Base Management
      { path: 'menu-management', element: <MenuManagementPage /> },
      { path: 'promotions-management', element: <PromotionsManagementPage /> },
      { path: 'content-generation', element: <ContentGenerationPage /> },
    ],
  },
];
