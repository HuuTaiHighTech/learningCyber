import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './main.css'
import Course from './pages/client/Course';
import Profile from './pages/client/Profile'
import SigninAndSignup from './pages/client/SigninAndSignup';
import ClientTemplate from './template/ClientTemplate';
import Home from './pages/client/Home';
import Intro from './pages/client/Intro';
import Contact from './pages/client/Contact';
import DetailCourse from './pages/client/DetailCourse';
import ProtectedRoute from './middleware/ProtectedRoute'
import CourseManagement from './pages/admin/managerCourses/CourseManagement'
import EnrollmentCourse from './pages/admin/managerCourses/EnrollmentCourse'
import EnrollmentUser from './pages/admin/managerUsers/EnrollmentUser'
import UsersManagement from './pages/admin/managerUsers/UsersManagement'
import AdminTemplate from './template/AdminTemplate';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route element={<ProtectedRoute requiredRole="GV" />}>
        <Route path="/admin" element={<AdminTemplate />}>
          <Route path="/admin" element={<Navigate to="/admin/courses/" replace />} />
          <Route path="courses/*" element={<CourseManagement />} />
          <Route path="courses/new" element={<CourseManagement mode="create" />} />
          <Route
            path="courses/:courseId/edit"
            element={<CourseManagement mode="edit" />}
          />
          <Route path="enrollments" element={<EnrollmentCourse />} />
          <Route path="enrollment-users" element={<EnrollmentUser />} />
          <Route path="users" element={<UsersManagement />} />
        </Route>
      </Route>
      <Route path="/" element={<ClientTemplate />}>
        <Route index element={<Home />} />
        <Route path='introduce' element={<Intro />} />
        <Route path='contact' element={<Contact />} />
        <Route path='sign-in' element={<SigninAndSignup />} />
        <Route path='sign-up' element={<SigninAndSignup />} />
        <Route
          path='403'
          element={
            <main className="container py-5" role="alert">
              <h1>403 - Không có quyền truy cập</h1>
              <p>Tài khoản của bạn không có quyền truy cập trang này.</p>
            </main>
          }
        />
        <Route element={<ProtectedRoute />}>
          <Route path='course' element={<Course />} />
          <Route path='course/detail' element={<DetailCourse />} />
          <Route path='profile' element={<Profile />} />
        </Route>
      </Route>

    </Routes>
  </BrowserRouter>
)
