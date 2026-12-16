import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Pagination from '../../../components/Pagination'
import CreateAndUpdate from './CreateAndUpdate'
import { getAuthGroup } from '../../../middleware/interceptors'
import Course from '../../../modules/Course'
import CourseApi from '../../../modules/CourseApi'
import {
  getApiErrorMessage,
} from '../../../util/courseManagementUtils'
import '../../../css/UI/CourseManagement.css'

const courseApi = new CourseApi()

const getCourseDateOrder = (value) => {
  const match = String(value ?? '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return Number.NEGATIVE_INFINITY

  const [, day, month, year] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return Number.NEGATIVE_INFINITY
  }

  return date.getTime()
}

const toCourseModel = (course) => new Course({
  ...course,
  danhMucKhoaHoc: { maDanhMucKhoahoc: course.maDanhMucKhoaHoc },
  nguoiTao: { taiKhoan: course.taiKhoanNguoiTao },
})

const CourseManagement = ({ mode = 'list' }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { courseId } = useParams()
  const group = getAuthGroup()
  const [courses, setCourses] = useState([])
  const [categoryCourses, setCategoryCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingCategoryCourses, setIsLoadingCategoryCourses] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [filterError, setFilterError] = useState('')
  const [actionError, setActionError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [toastMessage, setToastMessage] = useState('')
  const isCreatePage = mode === 'create'
  const isEditPage = mode === 'edit'
  const isEditorOpen = isCreatePage || isEditPage
  const editingCourse = isEditPage
    ? courses.find((course) => course.maKhoaHoc === courseId)
    : null

  useEffect(() => {
    const controller = new AbortController()

    const loadCourses = async () => {
      setIsLoading(true)
      setLoadError('')
      setActionError('')

      try {
        const loadedCourses = await courseApi.getAll(group, controller.signal)
        const justCreatedCourse = location.state?.justCreatedCourse
        if (justCreatedCourse) {
          const createdCourse = toCourseModel(justCreatedCourse)
          setCourses([
            createdCourse,
            ...loadedCourses.filter(
              (course) => course.maKhoaHoc !== createdCourse.maKhoaHoc,
            ),
          ])
        } else {
          setCourses(loadedCourses)
        }
      } catch (error) {
        if (controller.signal.aborted) return
        setLoadError(getApiErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadCourses()
    return () => controller.abort()
  }, [group, location.state, refreshKey])

  useEffect(() => {
    if (!category) {
      return undefined
    }

    const controller = new AbortController()

    const loadCategoryCourses = async () => {
      setIsLoadingCategoryCourses(true)
      setFilterError('')

      try {
        setCategoryCourses(
          await courseApi.getByCategory(category, group, controller.signal),
        )
      } catch (error) {
        if (controller.signal.aborted) return
        setFilterError(getApiErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingCategoryCourses(false)
        }
      }
    }

    loadCategoryCourses()
    return () => controller.abort()
  }, [category, group, refreshKey])

  useEffect(() => {
    const controller = new AbortController()

    const loadCategories = async () => {
      setCategoryError('')
      try {
        setCategories(await courseApi.getCategories(controller.signal))
      } catch (error) {
        if (controller.signal.aborted) return
        setCategoryError(getApiErrorMessage(error))
      }
    }

    loadCategories()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!toastMessage) return undefined

    const timeoutId = window.setTimeout(() => setToastMessage(''), 2200)
    return () => window.clearTimeout(timeoutId)
  }, [toastMessage])

  const filteredCourses = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase()
    const coursesToFilter = category ? categoryCourses : courses
    return coursesToFilter.filter(
      (course) =>
        !normalizedKeyword ||
        course.tenKhoaHoc.toLowerCase().includes(normalizedKeyword),
    ).sort((first, second) => {
      const firstDate = getCourseDateOrder(first.ngayTao)
      const secondDate = getCourseDateOrder(second.ngayTao)
      return firstDate === secondDate ? 0 : secondDate - firstDate
    })
  }, [category, categoryCourses, courses, keyword])

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visibleCourses = filteredCourses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  const categoryName = (id) =>
    categories.find((item) => item.id === id)?.name ?? id

  const applySearch = () => {
    setKeyword(searchInput)
    setPage(1)
  }

  const handleSaveCourse = (savedCourse) => {
    if (editingCourse) {
      setRefreshKey((current) => current + 1)
    } else {
      const createdCourse = toCourseModel(savedCourse)
      setCourses((currentCourses) => [
        createdCourse,
        ...currentCourses.filter(
          (course) => course.maKhoaHoc !== createdCourse.maKhoaHoc,
        ),
      ])
      setCategory('')
      setKeyword('')
      setSearchInput('')
    }

    setToastMessage(editingCourse ? 'Đã cập nhật khóa học.' : 'Đã thêm khóa học.')
    setPage(1)
    navigate('/admin/courses', {
      state: editingCourse ? null : { justCreatedCourse: savedCourse },
    })
  }

  const handleCourseAction = async (action, course) => {
    if (action === 'edit') {
      navigate(`/admin/courses/${encodeURIComponent(course.maKhoaHoc)}/edit`)
      return
    }

    if (action === 'delete') {
      if (!window.confirm(`Xóa khóa học "${course.tenKhoaHoc}"?`)) return

      setActionError('')
      try {
        await courseApi.delete(course.maKhoaHoc)
        setRefreshKey((current) => current + 1)
        setToastMessage('Đã xóa khóa học.')
      } catch (error) {
        setActionError(getApiErrorMessage(error))
      }
      return
    }
  }

  return (
    <div className="admin-course-management">
      <div className="admin-course-main">
          <div className="admin-course-page-head">
            <h1>
              {isCreatePage ? 'Thêm khóa học' : isEditPage ? 'Sửa khóa học' : 'Quản lý khóa học'}
            </h1>
          </div>

          {isEditorOpen ? (
            <CreateAndUpdate
              key={editingCourse?.maKhoaHoc ?? 'new'}
              course={editingCourse}
              existingCourses={courses}
              categories={categories}
              group={group}
              isLoading={Boolean(isEditPage && isLoading)}
              notFound={Boolean(isEditPage && !editingCourse)}
              onSave={handleSaveCourse}
              onCancel={() => navigate('/admin/courses')}
            />
          ) : (
            <>
          {categoryError && <p className="alert alert-danger" role="alert">{categoryError}</p>}
          {filterError && <p className="alert alert-danger" role="alert">{filterError}</p>}
          {actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}
          {loadError && (
            <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
              <span>{loadError}</span>
              <button
                className="btn btn-line btn-row"
                type="button"
                onClick={() => setRefreshKey((current) => current + 1)}
              >
                Thử lại
              </button>
            </div>
          )}
          <section className="admin-course-panel">
            <div className="row g-3 align-items-end">
              <div className="col-lg-4">
                <label className="form-label" htmlFor="searchName">
                  Tìm theo tên khóa học
                </label>
                <input
                  id="searchName"
                  name="tenKhoaHoc"
                  className="form-control"
                  type="search"
                  placeholder="Tìm theo tên khóa học..."
                  autoComplete="off"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') applySearch()
                  }}
                />
              </div>
              <div className="col-6 col-lg-3">
                <label className="form-label" htmlFor="filterCategory">Danh mục</label>
                <select
                  id="filterCategory"
                  name="maDanhMucKhoaHoc"
                  className="form-select"
                  value={category}
                  onChange={(event) => {
                    const selectedCategory = event.target.value
                    setCategory(selectedCategory)
                    setFilterError('')
                    if (!selectedCategory) {
                      setIsLoadingCategoryCourses(false)
                    }
                    setPage(1)
                  }}
                >
                  <option value="">Tất cả danh mục</option>
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-6 col-lg-2">
                <label className="form-label" htmlFor="filterGroup">Nhóm</label>
                <input
                  id="filterGroup"
                  name="maNhom"
                  className="form-control"
                  type="text"
                  value={group}
                  disabled
                  aria-label="Mã nhóm khóa học"
                />
              </div>
              <div className="col-6 col-lg-auto">
                <button
                  className="btn btn-line btn-tool w-100"
                  type="button"
                  onClick={applySearch}
                >
                  Tìm kiếm
                </button>
              </div>
              <div className="col-6 col-lg-auto ms-lg-auto">
                <button
                  className="btn btn-ink btn-tool w-100"
                  type="button"
                  onClick={() => navigate('/admin/courses/new')}
                >
                  + Thêm khóa học
                </button>
              </div>
            </div>
          </section>

          <div className="admin-course-table-wrap mb-3">
            <table className="admin-course-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Hình ảnh</th>
                  <th>Mã khóa học</th>
                  <th>Tên khóa học</th>
                  <th>Danh mục</th>
                  <th>Nhóm</th>
                  <th>Lượt xem</th>
                  <th>Ngày tạo</th>
                  <th>Người tạo</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {isLoading || isLoadingCategoryCourses ? (
                  <tr><td className="admin-course-empty" colSpan="10">Đang tải khóa học...</td></tr>
                ) : loadError || filterError ? (
                  <tr><td className="admin-course-empty" colSpan="10">Không thể tải danh sách.</td></tr>
                ) : visibleCourses.length > 0 ? visibleCourses.map((course, index) => (
                  <tr key={course.maKhoaHoc}>
                    <td>{(currentPage - 1) * pageSize + index + 1}</td>
                    <td><img className="admin-course-thumb" src={course.hinhAnh} alt="" /></td>
                    <td>{course.maKhoaHoc}</td>
                    <td>{course.tenKhoaHoc}</td>
                    <td>{categoryName(course.maDanhMucKhoaHoc)}</td>
                    <td>{course.maNhom}</td>
                    <td>{course.luotXem.toLocaleString('vi-VN')}</td>
                    <td>{course.ngayTao}</td>
                    <td>
                      {course.taiKhoanNguoiTao ||
                        'Chưa cập nhật'}
                    </td>
                    <td>
                      <div className="admin-course-actions">
                        <button
                          className="btn btn-line btn-row"
                          type="button"
                          onClick={() => handleCourseAction('edit', course)}
                        >
                          Sửa
                        </button>
                        <button
                          className="btn btn-line btn-row"
                          type="button"
                          onClick={() => handleCourseAction('delete', course)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td className="admin-course-empty" colSpan="10">
                      Không có khóa học phù hợp. Thử đổi từ khóa hoặc bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-end align-items-center flex-wrap gap-2 mb-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              ariaLabel="Phân trang khóa học"
              className="admin-course-pagination"
            />
            <select
              name="pageSize"
              className="form-select admin-course-page-size"
              aria-label="Số dòng mỗi trang"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPage(1)
              }}
            >
              {[5, 10, 15].map((size) => (
                <option key={size} value={size}>{size} / trang</option>
              ))}
            </select>
          </div>
            </>
          )}
      </div>

      {toastMessage && (
        <div className="admin-course-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  )
}

export default CourseManagement
