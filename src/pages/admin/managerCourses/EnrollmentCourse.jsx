import { useEffect, useState } from 'react'
import { http } from '../../../middleware/interceptors'
import CourseApi from '../../../modules/CourseApi'
import { getApiErrorMessage } from '../../../util/courseManagementUtils'
import '../../../css/UI/EnrollmentCourse.css'

const courseApi = new CourseApi()

const getResponseContent = (response) =>
  response.data?.content ?? response.data

const getCourseDateOrder = (value) => {
  const dateValue = String(value ?? '').trim()
  const dayFirstMatch = dateValue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)

  if (dayFirstMatch) {
    const [, day, month, year] = dayFirstMatch
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    if (
      date.getFullYear() === Number(year) &&
      date.getMonth() === Number(month) - 1 &&
      date.getDate() === Number(day)
    ) {
      return date.getTime()
    }
    return Number.NEGATIVE_INFINITY
  }

  const timestamp = Date.parse(dateValue)
  return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp
}

const getArrayResponse = (response, label) => {
  const content = getResponseContent(response)
  if (!Array.isArray(content)) {
    throw new Error(`API không trả về danh sách ${label} hợp lệ.`)
  }
  return content
}

const normalizeSearch = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()

const EnrollmentCourse = () => {
  const [admin, setAdmin] = useState(null)
  const [courses, setCourses] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [courseSearchInput, setCourseSearchInput] = useState('')
  const [studentSearchInput, setStudentSearchInput] = useState('')
  const [studentKeyword, setStudentKeyword] = useState('')
  const [pending, setPending] = useState([])
  const [enrolled, setEnrolled] = useState([])
  const [availableStudents, setAvailableStudents] = useState([])
  const [selectedStudent, setSelectedStudent] = useState('')
  const [isLoadingCourses, setIsLoadingCourses] = useState(true)
  const [isLoadingPending, setIsLoadingPending] = useState(true)
  const [isLoadingLists, setIsLoadingLists] = useState(true)
  const [activeAction, setActiveAction] = useState('')
  const [adminError, setAdminError] = useState('')
  const [courseError, setCourseError] = useState('')
  const [listError, setListError] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const [courseRefreshKey, setCourseRefreshKey] = useState(0)
  const [listsRefreshKey, setListsRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/ThongTinTaiKhoan',
      data: {},
      signal: controller.signal,
    })
      .then((response) => {
        const account = getResponseContent(response)
        if (!account || typeof account !== 'object' || Array.isArray(account)) {
          throw new Error('API không trả về thông tin tài khoản hợp lệ.')
        }
        setAdmin(account)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setAdminError(getApiErrorMessage(error))
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    const loadCourses = async () => {
      try {
        const courseList = await courseApi.getAll(undefined, controller.signal)
        const sortedCourses = courseList.slice().sort((first, second) => {
            const firstDate = getCourseDateOrder(first.ngayTao)
            const secondDate = getCourseDateOrder(second.ngayTao)
            if (!Number.isFinite(firstDate) && !Number.isFinite(secondDate)) return 0
            return secondDate - firstDate
          })
        setCourses(sortedCourses)
        if (sortedCourses.length === 0) {
          setIsLoadingPending(false)
          setIsLoadingLists(false)
        }
        setSelectedCourse((currentCourse) =>
          sortedCourses.some((course) => course.maKhoaHoc === currentCourse)
            ? currentCourse
            : sortedCourses[0]?.maKhoaHoc ?? '',
        )
      } catch (error) {
        if (controller.signal.aborted) return
        setCourseError(getApiErrorMessage(error))
        setIsLoadingPending(false)
        setIsLoadingLists(false)
      } finally {
        if (!controller.signal.aborted) setIsLoadingCourses(false)
      }
    }

    loadCourses()

    return () => controller.abort()
  }, [courseRefreshKey])

  useEffect(() => {
    if (!selectedCourse) {
      return undefined
    }

    const controller = new AbortController()
    const payload = { maKhoaHoc: selectedCourse }

    courseApi.getPendingStudents(selectedCourse, controller.signal)
      .then((students) => {
        if (!controller.signal.aborted) setPending(students)
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setPending([])
        setListError(getApiErrorMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingPending(false)
      })

    Promise.all([
      courseApi.getEnrolledStudents(selectedCourse, controller.signal),
      http({
        method: 'post',
        url: '/api/QuanLyNguoiDung/LayDanhSachNguoiDungChuaGhiDanh',
        data: payload,
        signal: controller.signal,
      }).then((response) =>
        getArrayResponse(response, 'người dùng chưa ghi danh'),
      ),
    ])
      .then(([enrolledStudents, availableUsers]) => {
        setEnrolled(enrolledStudents)
        setAvailableStudents(availableUsers)
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setListError(getApiErrorMessage(error))
        setEnrolled([])
        setAvailableStudents([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingLists(false)
      })

    return () => controller.abort()
  }, [listsRefreshKey, selectedCourse])

  useEffect(() => {
    if (!toastMessage) return undefined

    const timeoutId = window.setTimeout(() => setToastMessage(''), 2200)
    return () => window.clearTimeout(timeoutId)
  }, [toastMessage])

  const showMessage = (message) => setToastMessage(message)

  const retryLoadingCourses = () => {
    setIsLoadingCourses(true)
    setCourseError('')
    setCourseRefreshKey((current) => current + 1)
  }

  const applyCourseSearch = () => {
    const keyword = normalizeSearch(courseSearchInput)
    if (!keyword) return

    const matchingCourses = courses.filter((course) =>
      normalizeSearch(course.tenKhoaHoc).includes(keyword),
    )
    if (matchingCourses.length !== 1) return

    const matchedCourseId = matchingCourses[0].maKhoaHoc
    setIsLoadingPending(true)
    setIsLoadingLists(true)
    setListError('')
    setSelectedStudent('')
    setStudentSearchInput('')
    setStudentKeyword('')

    if (matchedCourseId === selectedCourse) {
      setListsRefreshKey((current) => current + 1)
    } else {
      setSelectedCourse(matchedCourseId)
    }
  }

  const matchingCourses = courses.filter((course) =>
    normalizeSearch(course.tenKhoaHoc).includes(normalizeSearch(courseSearchInput)),
  )
  const filteredAvailableStudents = availableStudents.filter((user) =>
    String(user.taiKhoan ?? '')
      .toLowerCase()
      .includes(studentKeyword.trim().toLowerCase()),
  )
  const selectedCourseInfo = courses.find(
    (course) => course.maKhoaHoc === selectedCourse,
  )
  const visibleCourses = selectedCourseInfo &&
    !matchingCourses.some((course) => course.maKhoaHoc === selectedCourse)
    ? [selectedCourseInfo, ...matchingCourses]
    : matchingCourses

  const handleAction = async (action, account) => {
    if (action === 'unenroll' && !window.confirm(`Hủy ghi danh của ${account}?`)) {
      return
    }

    const actionId = `${action}-${account}`
    setActiveAction(actionId)
    setListError('')

    try {
      const isApproval = action === 'approve'
      await http({
        method: 'post',
        url: isApproval
          ? '/api/QuanLyKhoaHoc/GhiDanhKhoaHoc'
          : '/api/QuanLyKhoaHoc/HuyGhiDanh',
        data: {
          maKhoaHoc: selectedCourse,
          taiKhoan: account,
        },
      })

      showMessage(
        action === 'approve'
          ? `Đã xác thực ghi danh cho ${account}`
          : action === 'reject'
            ? `Đã hủy yêu cầu của ${account}`
            : `Đã hủy ghi danh của ${account}`,
      )
      setIsLoadingPending(true)
      setIsLoadingLists(true)
      setListsRefreshKey((current) => current + 1)
    } catch (error) {
      setListError(getApiErrorMessage(error))
    } finally {
      setActiveAction('')
    }
  }

  const handleEnrollStudent = async () => {
    if (!selectedStudent) {
      showMessage('Vui lòng chọn học viên cần ghi danh')
      return
    }

    const account = selectedStudent
    setActiveAction(`enroll-${account}`)
    setListError('')

    try {
      await http({
        method: 'post',
        url: '/api/QuanLyKhoaHoc/GhiDanhKhoaHoc',
        data: {
          maKhoaHoc: selectedCourse,
          taiKhoan: account,
        },
      })
      setSelectedStudent('')
      showMessage(`Đã ghi danh ${account} vào khóa học`)
      setIsLoadingPending(true)
      setIsLoadingLists(true)
      setListsRefreshKey((current) => current + 1)
    } catch (error) {
      setListError(getApiErrorMessage(error))
    } finally {
      setActiveAction('')
    }
  }

  const handleStudentSearch = (event) => {
    event.preventDefault()
    setStudentKeyword(studentSearchInput)
    setSelectedStudent('')
  }

  const renderRows = (students, type, isLoading) => {
    if (isLoading) {
      return (
        <tr>
          <td className="enrollment-empty" colSpan="4">Đang tải danh sách...</td>
        </tr>
      )
    }

    if (students.length === 0) {
      return (
        <tr>
          <td className="enrollment-empty" colSpan="4">Chưa có học viên nào</td>
        </tr>
      )
    }

    return students.map((user, index) => (
      <tr key={user.taiKhoan}>
        <td className="enrollment-number">{index + 1}</td>
        <td>{user.taiKhoan}</td>
        <td>{user.hoTen}</td>
        <td className="enrollment-actions">
          {type === 'pending' ? (
            <>
              <button
                className="enrollment-button enrollment-button-dark"
                type="button"
                disabled={Boolean(activeAction)}
                onClick={() => handleAction('approve', user.taiKhoan)}
              >
                Xác thực
              </button>
              <button
                className="enrollment-button enrollment-button-light"
                type="button"
                disabled={Boolean(activeAction)}
                onClick={() => handleAction('reject', user.taiKhoan)}
              >
                Hủy
              </button>
            </>
          ) : (
            <button
              className="enrollment-button enrollment-button-light"
              type="button"
              disabled={Boolean(activeAction)}
              onClick={() => handleAction('unenroll', user.taiKhoan)}
            >
              Hủy ghi danh
            </button>
          )}
        </td>
      </tr>
    ))
  }

  return (
    <div className="enrollment-course">
      <main className="enrollment-main">
        <header className="enrollment-page-head">
          <div>
            <h1>Ghi danh theo khóa học</h1>
            {admin && (
              <p className="enrollment-admin-info">
                {admin.hoTen || admin.taiKhoan || admin.name || 'Quản trị viên'}
                {admin.tenLoaiNguoiDung || admin.maLoaiNguoiDung || admin.role
                  ? ` · ${admin.tenLoaiNguoiDung || admin.maLoaiNguoiDung || admin.role}`
                  : ''}
              </p>
            )}
          </div>
        </header>

        {adminError && <p className="enrollment-error" role="alert">{adminError}</p>}
        {courseError && (
          <div className="enrollment-error enrollment-error-retry" role="alert">
            <span>{courseError}</span>
            <button
              className="enrollment-button enrollment-button-light"
              type="button"
              onClick={retryLoadingCourses}
            >
              Thử lại
            </button>
          </div>
        )}
        {listError && <p className="enrollment-error" role="alert">{listError}</p>}

        <section className="enrollment-panel enrollment-course-picker">
          <div className="enrollment-course-search">
            <label htmlFor="enrollment-course-search">Tìm theo tên khóa học</label>
            <div className="enrollment-course-search-controls">
              <input
                id="enrollment-course-search"
                className="enrollment-select"
                type="search"
                value={courseSearchInput}
                placeholder="Nhập tên khóa học..."
                autoComplete="off"
                onChange={(event) => setCourseSearchInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') applyCourseSearch()
                }}
              />
              <button
                className="enrollment-button enrollment-button-light enrollment-search-button"
                type="button"
                onClick={applyCourseSearch}
              >
                Tìm kiếm
              </button>
            </div>
            {courseSearchInput.trim() && !isLoadingCourses && (
              <p className="enrollment-search-empty" role="status">
                {matchingCourses.length === 1
                  ? 'Tìm thấy 1 khóa học. Chọn khóa học bên dưới.'
                  : matchingCourses.length > 1
                    ? `Tìm thấy ${matchingCourses.length} khóa học. Chọn khóa học bên dưới.`
                    : 'Không tìm thấy khóa học phù hợp.'}
              </p>
            )}
          </div>
          <div className="enrollment-course-select-wrap">
            <label htmlFor="enrollment-course-select">Chọn khóa học</label>
            <select
              id="enrollment-course-select"
              className="enrollment-select"
              value={selectedCourse}
              disabled={isLoadingCourses || courses.length === 0}
              onChange={(event) => {
                setIsLoadingPending(true)
                setIsLoadingLists(true)
                setListError('')
                setSelectedCourse(event.target.value)
                setSelectedStudent('')
                setStudentSearchInput('')
                setStudentKeyword('')
              }}
            >
              {isLoadingCourses && <option value="">Đang tải khóa học...</option>}
              {!isLoadingCourses && courses.length === 0 && (
                <option value="">Không có khóa học</option>
              )}
              {!isLoadingCourses && courses.length > 0 && visibleCourses.length === 0 && (
                <option value="">Không tìm thấy khóa học</option>
              )}
              {visibleCourses.map((course) => (
                <option key={course.maKhoaHoc} value={course.maKhoaHoc}>
                  {course.maKhoaHoc} / {course.tenKhoaHoc}
                </option>
              ))}
            </select>
          </div>
        </section>

        <div className="enrollment-tables">
          <section className="enrollment-panel">
            <h2 className="enrollment-panel-title">Học viên chờ xét duyệt</h2>
            <div className="enrollment-table-wrap">
              <table className="enrollment-table">
                <thead>
                  <tr>
                    <th className="enrollment-number">STT</th>
                    <th>Tài khoản</th>
                    <th>Họ tên</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>{renderRows(pending, 'pending', isLoadingPending)}</tbody>
              </table>
            </div>
          </section>

          <section className="enrollment-panel">
            <h2 className="enrollment-panel-title">Học viên đã ghi danh</h2>
            <div className="enrollment-table-wrap">
              <table className="enrollment-table">
                <thead>
                  <tr>
                    <th className="enrollment-number">STT</th>
                    <th>Tài khoản</th>
                    <th>Họ tên</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>{renderRows(enrolled, 'enrolled', isLoadingLists)}</tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="enrollment-panel">
          <h2 className="enrollment-panel-title">Thêm học viên vào khóa học</h2>
          <form
            className="enrollment-student-search"
            onSubmit={handleStudentSearch}
          >
            <div>
              <label htmlFor="enrollment-student-search">Tìm theo tài khoản</label>
              <input
                id="enrollment-student-search"
                className="enrollment-select"
                type="search"
                value={studentSearchInput}
                placeholder="Nhập tài khoản học viên..."
                autoComplete="off"
                disabled={isLoadingLists || !selectedCourse}
                onChange={(event) => setStudentSearchInput(event.target.value)}
              />
            </div>
            <button
              className="enrollment-button enrollment-button-light enrollment-student-search-button"
              type="submit"
              disabled={isLoadingLists || !selectedCourse}
            >
              Tìm kiếm
            </button>
          </form>
          <label htmlFor="enrollment-student-select">Học viên chưa ghi danh</label>
          <div className="enrollment-add-student">
            <select
              id="enrollment-student-select"
              className="enrollment-select"
              value={selectedStudent}
              disabled={isLoadingLists || availableStudents.length === 0}
              onChange={(event) => setSelectedStudent(event.target.value)}
            >
              <option value="">-- taiKhoan / hoTen --</option>
              {!isLoadingLists && availableStudents.length > 0 &&
                filteredAvailableStudents.length === 0 && (
                  <option value="">Không tìm thấy tài khoản phù hợp</option>
                )}
              {filteredAvailableStudents.map((user) => (
                <option key={user.taiKhoan} value={user.taiKhoan}>
                  {user.taiKhoan} / {user.hoTen}
                </option>
              ))}
            </select>
            <button
              className="enrollment-button enrollment-button-dark enrollment-add-button"
              type="button"
              disabled={Boolean(activeAction) || isLoadingLists || !selectedCourse}
              onClick={handleEnrollStudent}
            >
              Ghi danh
            </button>
          </div>
        </section>
      </main>

      {toastMessage && (
        <div className="enrollment-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  )
}

export default EnrollmentCourse
