import { NavLink } from 'react-router-dom'

const HeaderAdmin = () => (
  <aside className="admin-course-sidebar">
    <div className="admin-course-brand">
      <img src="/img/LogoHeader.svg" alt="E-learning Admin" />
    </div>

    <div className="admin-course-nav-group">KHÓA HỌC</div>
    <NavLink
      className={({ isActive }) =>
        `admin-course-nav-link${isActive ? ' active' : ''}`
      }
      to="/admin/courses"
    >
      Quản lý khóa học
    </NavLink>
    <NavLink
      className={({ isActive }) =>
        `admin-course-nav-link${isActive ? ' active' : ''}`
      }
      to="/admin/enrollments"
    >
      Ghi danh theo khóa học
    </NavLink>

    <div className="admin-course-nav-group admin-course-nav-heading">
      NGƯỜI DÙNG
    </div>
    <NavLink
      className={({ isActive }) =>
        `admin-course-nav-link${isActive ? ' active' : ''}`
      }
      to="/admin/users"
    >
      Quản lý người dùng
    </NavLink>
    <NavLink
      className={({ isActive }) =>
        `admin-course-nav-link${isActive ? ' active' : ''}`
      }
      to="/admin/enrollment-users"
    >
      Ghi danh theo học viên
    </NavLink>
    <div className="admin-course-nav-spacer" />
    <footer className="admin-course-sidebar-footer">
      <NavLink
        className="feature-user"
        to="/profile"
        aria-label="Tài khoản"
      >
        <i className="fa-solid fa-user" />
      </NavLink>
    </footer>
  </aside>
)

export default HeaderAdmin