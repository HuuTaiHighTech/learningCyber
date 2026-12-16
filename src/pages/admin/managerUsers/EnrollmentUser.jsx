import { useEffect, useRef, useState } from 'react'
import UsersApi from '../../../modules/UsersApi'
import { getApiErrorMessage } from '../../../util/courseManagementUtils'
import '../../../css/UI/EnrollmentUser.css'

const usersApi = new UsersApi()

const USERS = [
  { taiKhoan: 'hv001', hoTen: 'Nguyễn Văn An' },
  { taiKhoan: 'hv002', hoTen: 'Trần Thị Bình' },
  { taiKhoan: 'hv003', hoTen: 'Lê Minh Châu' },
  { taiKhoan: 'hv004', hoTen: 'Phạm Quốc Dũng' },
  { taiKhoan: 'hv005', hoTen: 'Hoàng Thị Em' },
  { taiKhoan: 'hv006', hoTen: 'Võ Thanh Phong' },
  { taiKhoan: 'hv007', hoTen: 'Đặng Ngọc Giang' },
  { taiKhoan: 'hv008', hoTen: 'Bùi Anh Khoa' },
]

const COURSES = [
  'Lập trình Web cơ bản',
  'HTML & CSS từ đầu',
  'JavaScript nâng cao',
  'ReactJS từ A đến Z',
  'Node.js & Express',
  'Thiết kế UI/UX',
  'Cơ sở dữ liệu SQL',
  'Python cho người mới',
  'Phân tích dữ liệu với Excel',
  'Git & GitHub thực chiến',
  'Tiếng Anh cho lập trình viên',
  'Kiểm thử phần mềm',
]

const SEED = {
  hv001: { wait: [0, 1], ok: [2, 3, 9] },
  hv002: { wait: [5], ok: [0, 7] },
  hv003: { wait: [3, 4, 6], ok: [1] },
  hv004: { wait: [], ok: [] },
  hv005: { wait: [7, 8], ok: [0, 1, 2, 10] },
  hv006: { wait: [11], ok: [6, 9] },
  hv007: { wait: [2], ok: [3, 4, 5] },
  hv008: { wait: [0, 9], ok: [] },
}

const createInitialEnrollments = () =>
  Object.fromEntries(
    USERS.map(({ taiKhoan }) => {
      const { wait, ok } = SEED[taiKhoan]
      return [
        taiKhoan,
        {
          wait: wait.map((index) => COURSES[index]),
          ok: ok.map((index) => COURSES[index]),
          new: COURSES.filter(
            (_, index) => !wait.includes(index) && !ok.includes(index),
          ),
        },
      ]
    }),
  )

const formatUser = (user) => `${user.hoTen} (${user.taiKhoan})`
const EMPTY_ENROLLMENTS = { new: [], wait: [], ok: [] }
const getCourseName = (course) => {
  if (typeof course === 'string') return course
  if (typeof course?.tenKhoaHoc === 'string' && course.tenKhoaHoc) {
    return course.tenKhoaHoc
  }
  throw new Error('API không trả về tên khóa học hợp lệ.')
}

const EnrollmentUser = () => {
  const [selectedUser, setSelectedUser] = useState(USERS[0])
  const [searchInput, setSearchInput] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [isLoadingUnenrolled, setIsLoadingUnenrolled] = useState(false)
  const [unenrolledError, setUnenrolledError] = useState('')
  const [isLoadingPending, setIsLoadingPending] = useState(false)
  const [pendingError, setPendingError] = useState('')
  const [isLoadingApproved, setIsLoadingApproved] = useState(false)
  const [approvedError, setApprovedError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [enrollments, setEnrollments] = useState(createInitialEnrollments)
  const [toastMessage, setToastMessage] = useState('')
  const searchControllerRef = useRef(null)
  const selectedAccount = selectedUser?.taiKhoan

  useEffect(() => {
    if (!toastMessage) return undefined

    const timeoutId = window.setTimeout(() => setToastMessage(''), 2200)
    return () => window.clearTimeout(timeoutId)
  }, [toastMessage])

  useEffect(() => () => searchControllerRef.current?.abort(), [])

  useEffect(() => {
    if (!selectedAccount) return undefined

    const controller = new AbortController()
    const loadUnenrolledCourses = async () => {
      setIsLoadingUnenrolled(true)
      setUnenrolledError('')

      try {
        const courses = await usersApi.getUnenrolledCourses(
          selectedAccount,
          controller.signal,
        )
        if (controller.signal.aborted) return

        const courseNames = courses.map(getCourseName)
        setEnrollments((current) => ({
          ...current,
          [selectedAccount]: {
            ...(current[selectedAccount] ?? EMPTY_ENROLLMENTS),
            new: courseNames,
          },
        }))
      } catch (error) {
        if (controller.signal.aborted) return
        setUnenrolledError(getApiErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) setIsLoadingUnenrolled(false)
      }
    }

    loadUnenrolledCourses()
    return () => controller.abort()
  }, [selectedAccount])

  useEffect(() => {
    if (!selectedAccount) return undefined

    const controller = new AbortController()
    const loadPendingCourses = async () => {
      setIsLoadingPending(true)
      setPendingError('')

      try {
        const courses = await usersApi.getCoursesPendingReview(
          selectedAccount,
          controller.signal,
        )
        if (controller.signal.aborted) return

        const courseNames = courses.map(getCourseName)
        setEnrollments((current) => ({
          ...current,
          [selectedAccount]: {
            ...(current[selectedAccount] ?? EMPTY_ENROLLMENTS),
            wait: courseNames,
          },
        }))
      } catch (error) {
        if (controller.signal.aborted) return
        setPendingError(getApiErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) setIsLoadingPending(false)
      }
    }

    loadPendingCourses()
    return () => controller.abort()
  }, [selectedAccount])

  useEffect(() => {
    if (!selectedAccount) return undefined

    const controller = new AbortController()
    const loadApprovedCourses = async () => {
      setIsLoadingApproved(true)
      setApprovedError('')

      try {
        const courses = await usersApi.getApprovedCourses(
          selectedAccount,
          controller.signal,
        )
        if (controller.signal.aborted) return

        const courseNames = courses.map(getCourseName)
        setEnrollments((current) => ({
          ...current,
          [selectedAccount]: {
            ...(current[selectedAccount] ?? EMPTY_ENROLLMENTS),
            ok: courseNames,
          },
        }))
      } catch (error) {
        if (controller.signal.aborted) return
        setApprovedError(getApiErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) setIsLoadingApproved(false)
      }
    }

    loadApprovedCourses()
    return () => controller.abort()
  }, [selectedAccount])

  const selectUser = (user) => {
    searchControllerRef.current?.abort()
    setSelectedUser(user)
    setSearchInput(formatUser(user))
    setIsSearching(false)
    setSearchError('')
    setStatusMessage('')
    setSuggestions([])
  }

  const handleSearchInput = (event) => {
    searchControllerRef.current?.abort()
    const { value } = event.target
    setSearchInput(value)
    setIsSearching(false)
    setSearchError('')
    setStatusMessage('')
    setSuggestions([])
  }

  const handleSearch = async (event) => {
    event.preventDefault()
    const term = searchInput.trim()
    if (!term) {
      setStatusMessage('Nhập tài khoản hoặc họ tên người dùng.')
      setSuggestions([])
      return
    }

    searchControllerRef.current?.abort()
    const controller = new AbortController()
    searchControllerRef.current = controller
    setIsSearching(true)
    setSearchError('')
    setStatusMessage('')

    try {
      const users = await usersApi.search(term, undefined, controller.signal)
      if (controller.signal.aborted) return

      if (users.length === 1) {
        selectUser(users[0])
        return
      }

      setSuggestions(users)
      setStatusMessage(
        users.length
          ? `Tìm thấy ${users.length} người dùng. Chọn học viên bên dưới.`
          : 'Không tìm thấy học viên. Kiểm tra lại tài khoản hoặc họ tên.',
      )
    } catch (error) {
      if (controller.signal.aborted) return
      setSuggestions([])
      setSearchError(getApiErrorMessage(error))
    } finally {
      if (!controller.signal.aborted) setIsSearching(false)
    }
  }

  const moveCourse = (courseName, from, to, message) => {
    const account = selectedUser?.taiKhoan
    if (!account) return

    setEnrollments((current) => {
      const studentEnrollments = current[account] ?? EMPTY_ENROLLMENTS
      if (!studentEnrollments[from].includes(courseName)) return current

      return {
        ...current,
        [account]: {
          ...studentEnrollments,
          [from]: studentEnrollments[from].filter((course) => course !== courseName),
          ...(to
            ? {
                [to]: studentEnrollments[to].includes(courseName)
                  ? studentEnrollments[to]
                  : [...studentEnrollments[to], courseName],
              }
            : {}),
        },
      }
    })
    setToastMessage(`${message}: ${courseName}`)
  }

  const renderCourses = (list, type) => {
    if (list.length === 0) {
      return (
        <tr className="enrollment-user-empty">
          <td colSpan="2">Chưa có khóa học nào</td>
        </tr>
      )
    }

    return list.map((courseName) => (
      <tr key={courseName}>
        <td className="enrollment-user-name">{courseName}</td>
        <td className="enrollment-user-actions">
          <div className="enrollment-user-action-wrap">
            {type === 'new' && (
              <button
                className="enrollment-user-button enrollment-user-button-solid"
                type="button"
                onClick={() => moveCourse(courseName, 'new', 'wait', 'Đã ghi danh')}
              >
                Ghi danh
              </button>
            )}
            {type === 'wait' && (
              <>
                <button
                  className="enrollment-user-button enrollment-user-button-solid"
                  type="button"
                  onClick={() => moveCourse(courseName, 'wait', 'ok', 'Đã xác thực')}
                >
                  Xác thực
                </button>
                <button
                  className="enrollment-user-button"
                  type="button"
                  onClick={() => moveCourse(courseName, 'wait', 'new', 'Đã hủy')}
                >
                  Hủy
                </button>
              </>
            )}
            {type === 'ok' && (
              <button
                className="enrollment-user-button"
                type="button"
                onClick={() => moveCourse(courseName, 'ok', 'new', 'Đã hủy ghi danh')}
              >
                Hủy ghi danh
              </button>
            )}
          </div>
        </td>
      </tr>
    ))
  }

  const currentEnrollments = selectedUser
    ? enrollments[selectedUser.taiKhoan] ?? EMPTY_ENROLLMENTS
    : EMPTY_ENROLLMENTS

  return (
    <div className="enrollment-user">
      <div className="enrollment-user-main">
        <header className="enrollment-user-topbar">
          <h1>Ghi danh theo học viên</h1>
        </header>

        <form
          className="enrollment-user-box enrollment-user-search"
          aria-label="Tìm học viên"
          onSubmit={handleSearch}
        >
          <label htmlFor="enrollment-user-search-input">
            Tìm theo từ khóa (tài khoản, họ tên)
          </label>
          <div className="enrollment-user-search-row">
            <input
              id="enrollment-user-search-input"
              type="text"
              value={searchInput}
              placeholder="Nhập từ khóa..."
              autoComplete="off"
              onChange={handleSearchInput}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setSuggestions([])
              }}
            />
            <button
              className="enrollment-user-btn-main"
              type="submit"
              disabled={isSearching}
            >
              {isSearching ? 'Đang tìm...' : 'Tìm kiếm'}
            </button>
          </div>
          <p className="enrollment-user-search-status" role="status" aria-live="polite">
            {isSearching ? 'Đang tìm người dùng...' : statusMessage}
          </p>
          {searchError && (
            <p className="enrollment-user-search-error" role="alert">{searchError}</p>
          )}
          <ul
            className={`enrollment-user-suggestions${suggestions.length ? ' open' : ''}`}
            role="listbox"
            aria-label="Kết quả tìm học viên"
          >
            {suggestions.map((user) => (
              <li key={user.taiKhoan}>
                <button
                  type="button"
                  role="option"
                  aria-selected={user.taiKhoan === selectedUser?.taiKhoan}
                  onClick={() => selectUser(user)}
                >
                  {formatUser(user)}
                </button>
              </li>
            ))}
          </ul>
        </form>

        {selectedUser ? (
          <div className="enrollment-user-grid">
            <section className="enrollment-user-box enrollment-user-card">
              <h2>Khóa học chưa ghi danh</h2>
              <div className="enrollment-user-table-wrap">
                <table>
                  <thead>
                    <tr><th>Tên khóa học</th><th>Thao tác</th></tr>
                  </thead>
                  <tbody>
                    {isLoadingUnenrolled ? (
                      <tr className="enrollment-user-empty">
                        <td colSpan="2">Đang tải khóa học...</td>
                      </tr>
                    ) : unenrolledError ? (
                      <tr className="enrollment-user-empty">
                        <td colSpan="2" role="alert">{unenrolledError}</td>
                      </tr>
                    ) : (
                      renderCourses(currentEnrollments.new, 'new')
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="enrollment-user-box enrollment-user-card">
              <h2>Khóa học chờ xét duyệt</h2>
              <div className="enrollment-user-table-wrap">
                <table>
                  <thead>
                    <tr><th>Tên khóa học</th><th>Thao tác</th></tr>
                  </thead>
                  <tbody>
                    {isLoadingPending ? (
                      <tr className="enrollment-user-empty">
                        <td colSpan="2">Đang tải khóa học...</td>
                      </tr>
                    ) : pendingError ? (
                      <tr className="enrollment-user-empty">
                        <td colSpan="2" role="alert">{pendingError}</td>
                      </tr>
                    ) : (
                      renderCourses(currentEnrollments.wait, 'wait')
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="enrollment-user-box enrollment-user-card">
              <h2>Khóa học đã xét duyệt</h2>
              <div className="enrollment-user-table-wrap">
                <table>
                  <thead>
                    <tr><th>Tên khóa học</th><th>Thao tác</th></tr>
                  </thead>
                  <tbody>
                    {isLoadingApproved ? (
                      <tr className="enrollment-user-empty">
                        <td colSpan="2">Đang tải khóa học...</td>
                      </tr>
                    ) : approvedError ? (
                      <tr className="enrollment-user-empty">
                        <td colSpan="2" role="alert">{approvedError}</td>
                      </tr>
                    ) : (
                      renderCourses(currentEnrollments.ok, 'ok')
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : (
          <p className="enrollment-user-hint">
            Chọn một học viên để xem và quản lý ghi danh.
          </p>
        )}
      </div>

      {toastMessage && (
        <div className="enrollment-user-toast" role="status">
          {toastMessage}
        </div>
      )}
    </div>
  )
}

export default EnrollmentUser
