import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Validate } from '../../modules/validate'
import {
  clearAuthToken,
  getAuthUser,
  http,
  saveAuthUser,
} from '../../middleware/interceptors'
import './Profile.css'

const validate = new Validate()

const getCourseDetails = (course, index) => ({
  id: course.maKhoaHoc || course.id || `course-${index}`,
  title: course.tenKhoaHoc || course.title || 'Khóa học',
  description:
    course.moTa || course.description || 'Chưa có mô tả cho khóa học này.',
  image: course.hinhAnh || course.image || '/img/DA.png',
  rating: Number(course.danhGia) || 1,
})

const EMPTY_PROFILE = {
  chiTietKhoaHocGhiDanh: [],
  taiKhoan: '',
  hoTen: '',
  soDT: '',
  maLoaiNguoiDung: '',
  maNhom: '',
  email: '',
}

const Profile = () => {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(() => ({
    ...EMPTY_PROFILE,
    ...(getAuthUser() ?? {}),
  }))
  const [formValues, setFormValues] = useState(profile)
  const [courses, setCourses] = useState(
    () => Array.isArray(profile.chiTietKhoaHocGhiDanh)
      ? profile.chiTietKhoaHocGhiDanh
      : [],
  )
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [statusIsError, setStatusIsError] = useState(false)
  const [unenrollingCourseId, setUnenrollingCourseId] = useState('')
  const [passwordEnabled, setPasswordEnabled] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/ThongTinNguoiDung',
      data: {},
      signal: controller.signal,
    })
      .then((response) => {
        const userProfile = response.data?.content ?? response.data
        if (!userProfile || typeof userProfile !== 'object' || Array.isArray(userProfile)) {
          throw new Error('API không trả về thông tin người dùng hợp lệ.')
        }

        const nextProfile = {
          ...EMPTY_PROFILE,
          ...userProfile,
          chiTietKhoaHocGhiDanh: Array.isArray(userProfile.chiTietKhoaHocGhiDanh)
            ? userProfile.chiTietKhoaHocGhiDanh
            : [],
        }

        saveAuthUser(nextProfile)
        setProfile(nextProfile)
        setFormValues(nextProfile)
        setCourses(nextProfile.chiTietKhoaHocGhiDanh)
      })
      .catch((error) => {
        if (controller.signal.aborted) return

        const responseData = error.response?.data
        setStatus(
          (typeof responseData === 'string' ? responseData : null) ??
            responseData?.content ??
            responseData?.message ??
            error.message ??
            'Không thể tải thông tin người dùng.',
        )
        setStatusIsError(true)
      })

    return () => controller.abort()
  }, [])

  const visibleCourses = useMemo(
    () => {
      const query = search.trim().toLowerCase()
      return courses
        .map((course, index) => getCourseDetails(course, index))
        .filter((course) =>
          `${course.title} ${course.description}`.toLowerCase().includes(query),
        )
    },
    [courses, search],
  )

  const updateField = (event) => {
    const { name, value } = event.target
    setFormValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setStatus('')
  }

  const handleCancel = () => {
    setFormValues(profile)
    setErrors({})
    setPassword('')
    setPasswordEnabled(false)
    setShowPassword(false)
    setStatus('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate.profile({ ...formValues, matKhau: password })
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setStatus('Vui lòng kiểm tra lại thông tin đã nhập.')
      setStatusIsError(true)
      return
    }

    try {
      const updatedProfile = { ...profile, ...formValues }
      saveAuthUser(updatedProfile)
      setProfile(updatedProfile)
      setFormValues(updatedProfile)
      setStatus(
        password
          ? 'Thông tin đã được lưu trên trình duyệt. Mật khẩu chưa đổi vì chưa kết nối API.'
          : 'Thông tin đã được lưu trên trình duyệt.',
      )
      setStatusIsError(false)
      setPassword('')
      setPasswordEnabled(false)
      setShowPassword(false)
    } catch (error) {
      setStatus(error.message)
      setStatusIsError(true)
    }
  }

  const handleUnenroll = async (courseId) => {
    if (!profile.taiKhoan) {
      setStatus('Không tìm thấy tài khoản người dùng.')
      setStatusIsError(true)
      return
    }

    setUnenrollingCourseId(String(courseId))
    setStatus('')
    try {
      await http({
        method: 'post',
        url: '/api/QuanLyKhoaHoc/HuyGhiDanh',
        data: {
          maKhoaHoc: courseId,
          taiKhoan: profile.taiKhoan,
        },
      })

      const nextCourses = courses.filter(
        (course, index) =>
          String(getCourseDetails(course, index).id) !== String(courseId),
      )
      const updatedProfile = {
        ...profile,
        ...formValues,
        chiTietKhoaHocGhiDanh: nextCourses,
      }
      saveAuthUser(updatedProfile)
      setProfile(updatedProfile)
      setCourses(nextCourses)
      setStatus('Đã hủy ghi danh khóa học.')
      setStatusIsError(false)
    } catch (error) {
      setStatus(error.message)
      setStatusIsError(true)
    } finally {
      setUnenrollingCourseId('')
    }
  }

  const handleRateCourse = (courseId, rating) => {
    const nextCourses = courses.map((course, index) =>
      String(getCourseDetails(course, index).id) === String(courseId)
        ? { ...course, danhGia: Number(rating) }
        : course,
    )

    try {
      const updatedProfile = {
        ...profile,
        ...formValues,
        chiTietKhoaHocGhiDanh: nextCourses,
      }
      saveAuthUser(updatedProfile)
      setProfile(updatedProfile)
      setCourses(nextCourses)
      setStatus('Đã cập nhật đánh giá khóa học.')
      setStatusIsError(false)
    } catch (error) {
      setStatus(error.message)
      setStatusIsError(true)
    }
  }

  const initials = profile.hoTen
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase() || 'HV'

  return (
    <>
      <main className='profile-page py-4 py-lg-5'>
        <div className='container-xl'>
          <div className='row g-3 g-lg-4'>
            {/* Bootstrap grid: sidebar stacks on mobile, then uses 4/8 and 3/9 columns. */}
            <aside className='col-12 col-md-4 col-lg-3'>
              <div className='profile-sidebar'>
                <section className='card profile-summary text-center h-100'>
                  <div className='card-body p-4'>
                    <div className='profile-avatar mx-auto mb-3' aria-hidden='true'>
                      {initials}
                    </div>
                    <h1 className='h5 mb-1'>{profile.hoTen || 'Học viên'}</h1>
                    <p className='text-secondary mb-3'>@{profile.taiKhoan}</p>
                    <div className='d-flex justify-content-center flex-wrap gap-2 mb-4'>
                      <span className='badge rounded-pill text-bg-primary'>
                        Học viên ({profile.maLoaiNguoiDung})
                      </span>
                      <span className='badge rounded-pill text-bg-light border text-dark'>
                        Nhóm {profile.maNhom}
                      </span>
                    </div>
                    {profile.maLoaiNguoiDung === 'GV' && (
                      <button
                        type='button'
                        className='btn btn-dark w-100 mb-2'
                        onClick={() => navigate('/admin/courses')}
                      >
                        Quản lý
                      </button>
                    )}
                    <button
                      type='button'
                      className='btn btn-outline-danger w-100'
                      onClick={() => {
                        clearAuthToken()
                        navigate('/', { replace: true })
                      }}
                    >
                      <i className='fa-solid fa-arrow-right-from-bracket me-2' aria-hidden='true'></i>
                      Đăng xuất
                    </button>
                  </div>
                </section>
              </div>
            </aside>

            {/* Bootstrap grid: main content fills the remaining 8/9 columns. */}
            <section className='col-12 col-md-8 col-lg-9' aria-label='Nội dung trang cá nhân'>
              <div className='card profile-content-card'>
                <div className='card-body p-3 p-md-4'>
                  <h2 className='h4 mb-1'>Trang cá nhân</h2>
                  <p className='text-secondary mb-4'>Quản lý thông tin và khóa học của bạn.</p>

                  <ul className='nav nav-tabs profile-tabs' id='profileTabs' role='tablist'>
                    <li className='nav-item' role='presentation'>
                      <button
                        className='nav-link active'
                        id='details-tab'
                        data-bs-toggle='tab'
                        data-bs-target='#details-panel'
                        type='button'
                        role='tab'
                        aria-controls='details-panel'
                        aria-selected='true'
                      >
                        Thông tin cá nhân
                      </button>
                    </li>
                    <li className='nav-item' role='presentation'>
                      <button
                        className='nav-link'
                        id='courses-tab'
                        data-bs-toggle='tab'
                        data-bs-target='#courses-panel'
                        type='button'
                        role='tab'
                        aria-controls='courses-panel'
                        aria-selected='false'
                      >
                        Khóa học của tôi
                        <span className='badge rounded-pill text-bg-light ms-2'>
                          {courses.length}
                        </span>
                      </button>
                    </li>
                  </ul>

                  <div className='tab-content pt-4'>
                    <div
                      className='tab-pane fade show active'
                      id='details-panel'
                      role='tabpanel'
                      aria-labelledby='details-tab'
                      tabIndex='0'
                    >
                      <form noValidate onSubmit={handleSubmit}>
                        {/* Nested Bootstrap grid: fields use 12/6 columns as the viewport grows. */}
                        <div className='row g-3'>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-account'>Tài khoản</label>
                            <input
                              className='form-control'
                              id='profile-account'
                              name='taiKhoan'
                              value={formValues.taiKhoan}
                              disabled
                              autoComplete='username'
                            />
                          </div>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-name'>Họ và tên</label>
                            <input
                              className={`form-control${errors.hoTen ? ' is-invalid' : ''}`}
                              id='profile-name'
                              name='hoTen'
                              value={formValues.hoTen}
                              onChange={updateField}
                              autoComplete='name'
                              aria-invalid={Boolean(errors.hoTen)}
                              aria-describedby={errors.hoTen ? 'profile-name-error' : undefined}
                            />
                            {errors.hoTen && <div className='invalid-feedback' id='profile-name-error'>{errors.hoTen}</div>}
                          </div>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-email'>Email</label>
                            <input
                              className={`form-control${errors.email ? ' is-invalid' : ''}`}
                              id='profile-email'
                              name='email'
                              type='email'
                              value={formValues.email}
                              onChange={updateField}
                              autoComplete='email'
                              aria-invalid={Boolean(errors.email)}
                              aria-describedby={errors.email ? 'profile-email-error' : undefined}
                            />
                            {errors.email && <div className='invalid-feedback' id='profile-email-error'>{errors.email}</div>}
                          </div>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-phone'>Số điện thoại</label>
                            <input
                              className={`form-control${errors.soDT ? ' is-invalid' : ''}`}
                              id='profile-phone'
                              name='soDT'
                              type='tel'
                              value={formValues.soDT}
                              onChange={updateField}
                              autoComplete='tel'
                              inputMode='numeric'
                              aria-invalid={Boolean(errors.soDT)}
                              aria-describedby={errors.soDT ? 'profile-phone-error' : undefined}
                            />
                            {errors.soDT && <div className='invalid-feedback' id='profile-phone-error'>{errors.soDT}</div>}
                          </div>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-password'>Mật khẩu</label>
                            <div className='input-group'>
                              <input
                                className={`form-control${errors.matKhau ? ' is-invalid' : ''}`}
                                id='profile-password'
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(event) => {
                                  setPassword(event.target.value)
                                  setErrors((current) => ({ ...current, matKhau: '' }))
                                }}
                                placeholder={passwordEnabled ? 'Nhập mật khẩu mới' : 'Không hiển thị mật khẩu'}
                                autoComplete='new-password'
                                disabled={!passwordEnabled}
                                aria-label='Mật khẩu mới'
                                aria-invalid={Boolean(errors.matKhau)}
                                aria-describedby={errors.matKhau ? 'profile-password-error' : undefined}
                              />
                              <button
                                className='btn btn-outline-secondary'
                                type='button'
                                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                disabled={!passwordEnabled}
                                onClick={() => setShowPassword((current) => !current)}
                              >
                                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden='true'></i>
                              </button>
                              <button
                                className='btn btn-outline-primary'
                                type='button'
                                onClick={() => {
                                  setPasswordEnabled((current) => !current)
                                  setPassword('')
                                  setErrors((current) => ({ ...current, matKhau: '' }))
                                }}
                              >
                                {passwordEnabled ? 'Hủy đổi' : 'Đổi'}
                              </button>
                            </div>
                            {errors.matKhau && <div className='invalid-feedback d-block' id='profile-password-error'>{errors.matKhau}</div>}
                          </div>
                          <div className='col-6 col-md-3'>
                            <label className='form-label' htmlFor='profile-group'>Mã nhóm</label>
                            <input
                              className='form-control'
                              id='profile-group'
                              value={formValues.maNhom}
                              disabled
                            />
                          </div>
                          <div className='col-6 col-md-3'>
                            <label className='form-label' htmlFor='profile-user-type'>Loại người dùng</label>
                            <input
                              className='form-control'
                              id='profile-user-type'
                              value={formValues.maLoaiNguoiDung}
                              disabled
                            />
                          </div>
                          <div className='profile-form-actions col-12 d-flex flex-column flex-md-row justify-content-end gap-2'>
                            <button className='btn btn-light border' type='button' onClick={handleCancel}>
                              Hủy
                            </button>
                            <button className='btn btn-primary' type='submit'>
                              <i className='fa-solid fa-floppy-disk me-2' aria-hidden='true'></i>
                              Cập nhật
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>

                    <div
                      className='tab-pane fade'
                      id='courses-panel'
                      role='tabpanel'
                      aria-labelledby='courses-tab'
                      tabIndex='0'
                    >
                      <div className='row g-3 mb-4'>
                        <div className='col-12 col-md-6 col-lg-4'>
                          <label className='visually-hidden' htmlFor='course-search'>Tìm kiếm khóa học</label>
                          <div className='input-group'>
                            <span className='input-group-text' aria-hidden='true'>
                              <i className='fa-solid fa-magnifying-glass'></i>
                            </span>
                            <input
                              className='form-control'
                              id='course-search'
                              type='search'
                              placeholder='Tìm khóa học...'
                              value={search}
                              onChange={(event) => setSearch(event.target.value)}
                              aria-label='Tìm kiếm khóa học'
                            />
                          </div>
                        </div>
                      </div>

                      {courses.length === 0 ? (
                        <div className='profile-empty-state d-flex flex-column align-items-center text-center py-5 px-3'>
                          <div className='profile-empty-icon mb-3' aria-hidden='true'>
                            <i className='fa-solid fa-book-open'></i>
                          </div>
                          <h3 className='h5'>Bạn chưa ghi danh khóa học nào</h3>
                          <p className='text-secondary mb-4'>Khám phá các khóa học để bắt đầu hành trình học tập của bạn.</p>
                          <button
                            className='btn btn-primary'
                            type='button'
                            onClick={() => navigate('/course')}
                          >
                            Khám phá khóa học
                          </button>
                        </div>
                      ) : visibleCourses.length === 0 ? (
                        <p className='text-secondary py-4' role='status'>Không tìm thấy khóa học phù hợp.</p>
                      ) : (
                        /* Bootstrap grid: course cards expand from one to two and three columns. */
                        <div className='row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4'>
                          {visibleCourses.map((details) => {
                            return (
                              <div className='col' key={details.id}>
                                <article className='card profile-course-card h-100'>
                                  <img
                                    className='card-img-top'
                                    src={details.image}
                                    alt=''
                                    loading='lazy'
                                  />
                                  <div className='card-body d-flex flex-column'>
                                    <h3 className='h6 card-title'>{details.title}</h3>
                                    <p className='card-text text-secondary profile-course-description'>
                                      {details.description}
                                    </p>
                                    <label
                                      className='form-label mt-2'
                                      htmlFor={`course-rating-${details.id}`}
                                    >
                                      Đánh giá
                                    </label>
                                    <select
                                      className='form-select mb-3'
                                      id={`course-rating-${details.id}`}
                                      value={details.rating}
                                      onChange={(event) =>
                                        handleRateCourse(details.id, event.target.value)
                                      }
                                    >
                                      {[1, 2, 3, 4, 5].map((rating) => (
                                        <option key={rating} value={rating}>
                                          {'★'.repeat(rating)} {rating} sao
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      className='btn btn-outline-danger btn-sm mt-auto align-self-start'
                                      type='button'
                                      onClick={() => handleUnenroll(details.id)}
                                      disabled={unenrollingCourseId === String(details.id)}
                                    >
                                      {unenrollingCourseId === String(details.id)
                                        ? 'Đang hủy...'
                                        : 'Hủy ghi danh'}
                                    </button>
                                  </div>
                                </article>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                  {status && (
                    <div className={`alert ${statusIsError ? 'alert-danger' : 'alert-success'} mt-4 mb-0`} role='status' aria-live='polite'>
                      {status}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  )
}

export default Profile
