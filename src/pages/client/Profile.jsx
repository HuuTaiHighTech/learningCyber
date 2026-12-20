import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAuthToken, getAuthToken } from '../../middleware/interceptors'
import CourseApi from '../../modules/CourseApi'
import UsersApi from '../../modules/UsersApi'
import { Validate } from '../../modules/validate'
import { getApiErrorMessage } from '../../util/courseManagementUtils'
import '../../css/UI/Profile.css'

const getProfilePermissions = (isLoggedIn, role) => {
  switch (isLoggedIn) {
    case false:
      return {
        roleLabel: 'Khách',
        canUpdateProfile: false,
        canManageCourses: false,
        canViewCourses: false,
        canCancelEnrollment: false,
        canLogout: false,
      }
    case true:
      switch (role) {
        case 'GV':
          return {
            roleLabel: 'Giáo viên',
            canUpdateProfile: true,
            canManageCourses: true,
            canViewCourses: true,
            canCancelEnrollment: false,
            canLogout: true,
          }
        case 'HV':
          return {
            roleLabel: 'Học viên',
            canUpdateProfile: true,
            canManageCourses: false,
            canViewCourses: true,
            canCancelEnrollment: true,
            canLogout: true,
          }
        default:
          return {
            roleLabel: 'Không xác định',
            canUpdateProfile: false,
            canManageCourses: false,
            canViewCourses: false,
            canCancelEnrollment: false,
            canLogout: true,
          }
      }
    default:
      return {
        roleLabel: 'Khách',
        canUpdateProfile: false,
        canManageCourses: false,
        canViewCourses: false,
        canCancelEnrollment: false,
        canLogout: false,
      }
  }
}

const courseApi = new CourseApi()
const usersApi = new UsersApi()
const validate = new Validate()

const renderCourses = (courses, onCancelEnrollment, cancelingCourseId, canCancelEnrollment) => (
  courses.length === 0
    ? <p className='text-secondary'>Bạn chưa ghi danh khóa học nào.</p>
    : (
      <div className='row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4'>
        {courses.map((course) => (
          <div className='col' key={course.maKhoaHoc}>
            <article className='card profile-course-card h-100'>
              <img
                className='card-img-top'
                src={course.hinhAnh}
                alt={course.tenKhoaHoc}
                loading='lazy'
              />
              <div className='card-body d-flex flex-column'>
                <h3 className='h6 card-title'>{course.tenKhoaHoc}</h3>
                {canCancelEnrollment && (
                  <button
                    className='btn btn-outline-danger btn-sm mt-auto align-self-start'
                    type='button'
                    disabled={cancelingCourseId === course.maKhoaHoc}
                    onClick={() => onCancelEnrollment(course.maKhoaHoc)}
                  >
                    {cancelingCourseId === course.maKhoaHoc ? 'Đang hủy...' : 'Hủy ghi danh'}
                  </button>
                )}
              </div>
            </article>
          </div>
        ))}
      </div>
    )
)

const Profile = () => {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [updateMessage, setUpdateMessage] = useState(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [validationErrors, setValidationErrors] = useState({})
  const [cancelingCourseId, setCancelingCourseId] = useState(null)
  const [courseActionMessage, setCourseActionMessage] = useState(null)
  const permissions = getProfilePermissions(
    Boolean(getAuthToken()?.trim()),
    profile?.maLoaiNguoiDung,
  )

  useEffect(() => {
    const controller = new AbortController()

    const loadProfile = async () => {
      try {
        const accountInfo = await usersApi.getAccountInfo(controller.signal)
        if (!accountInfo || typeof accountInfo !== 'object' || Array.isArray(accountInfo)) {
          throw new Error('API không trả về thông tin tài khoản hợp lệ.')
        }

        console.log('Thông tin hồ sơ tải thành công:', accountInfo)
        const enrolledCourses = accountInfo.chiTietKhoaHocGhiDanh ?? accountInfo.thongTinKhoaHoc
        setProfile({
          ...accountInfo,
          chiTietKhoaHocGhiDanh: Array.isArray(enrolledCourses)
            ? enrolledCourses
            : [],
        })
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Tải thông tin hồ sơ thất bại:', error)
          setLoadError(getApiErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadProfile()
    return () => controller.abort()
  }, [])

  const saveProfileUpdates = async (form) => {
    if (!permissions.canUpdateProfile) {
      setUpdateMessage({ type: 'danger', text: 'Bạn không có quyền cập nhật hồ sơ.' })
      return
    }

    setUpdateMessage(null)
    setIsUpdating(true)

    try {
      const inputs = form.querySelectorAll('.profile-edit-input')
      const updatedFields = {}

      for (let index = 0; index < inputs.length; index += 1) {
        const input = inputs[index]
        updatedFields[input.name] = input.value.trim()
      }

      const errors = validate.profile(updatedFields)
      setValidationErrors(errors)

      if (Object.keys(errors).length > 0) {
        setUpdateMessage({
          type: 'danger',
          text: 'Vui lòng kiểm tra lại thông tin đã nhập.',
        })
        return
      }

      const payload = {
        taiKhoan: profile.taiKhoan,
        hoTen: updatedFields.hoTen,
        email: updatedFields.email,
        soDT: updatedFields.soDT,
        maLoaiNguoiDung: profile.maLoaiNguoiDung,
        maNhom: profile.maNhom,
      }

      await usersApi.update(payload)
      setProfile((currentProfile) => ({
        ...currentProfile,
        ...updatedFields,
      }))
      setUpdateMessage({
        type: 'success',
        text: 'Cập nhật thông tin thành công.',
      })
      console.log('Cập nhật thông tin thành công:', payload)
    } catch (error) {
      console.error('Cập nhật thông tin thất bại:', error)
      setUpdateMessage({
        type: 'danger',
        text: getApiErrorMessage(error),
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleProfileUpdate = async (event) => {
    event.preventDefault()
    await saveProfileUpdates(event.currentTarget)
  }

  const handleCancelEnrollment = async (maKhoaHoc) => {
    if (!permissions.canCancelEnrollment) {
      setCourseActionMessage({ type: 'danger', text: 'Bạn không có quyền hủy ghi danh.' })
      return
    }

    const courseToCancel = profile.chiTietKhoaHocGhiDanh.find(
      (course) => course.maKhoaHoc === maKhoaHoc,
    )

    if (!courseToCancel) {
      setCourseActionMessage({
        type: 'danger',
        text: 'Không tìm thấy khóa học cần hủy ghi danh.',
      })
      return
    }

    if (!window.confirm(`Bạn có chắc muốn hủy ghi danh khóa học "${courseToCancel.tenKhoaHoc}"?`)) {
      return
    }

    setCancelingCourseId(maKhoaHoc)
    setCourseActionMessage(null)

    try {
      await courseApi.cancelEnrollment(courseToCancel.maKhoaHoc, profile.taiKhoan)
      setProfile((currentProfile) => ({
        ...currentProfile,
        chiTietKhoaHocGhiDanh: currentProfile.chiTietKhoaHocGhiDanh.filter(
          (course) => course.maKhoaHoc !== maKhoaHoc,
        ),
      }))
      setCourseActionMessage({
        type: 'success',
        text: 'Hủy ghi danh thành công.',
      })
    } catch (error) {
      console.error('Hủy ghi danh thất bại:', error)
      setCourseActionMessage({
        type: 'danger',
        text: getApiErrorMessage(error),
      })
    } finally {
      setCancelingCourseId(null)
    }
  }

  if (isLoading) {
    return (
      <main className='profile-page py-4 py-lg-5'>
        <p className='text-center' role='status'>Đang tải thông tin cá nhân...</p>
      </main>
    )
  }

  if (loadError) {
    return (
      <main className='profile-page py-4 py-lg-5'>
        <p className='alert alert-danger' role='alert'>{loadError}</p>
      </main>
    )
  }

  if (!profile) {
    return (
      <main className='profile-page py-4 py-lg-5'>
        <p className='alert alert-danger' role='alert'>
          Không tìm thấy thông tin tài khoản.
        </p>
      </main>
    )
  }

  const {
    chiTietKhoaHocGhiDanh,
    taiKhoan,
    hoTen,
    soDT,
    maLoaiNguoiDung,
    maNhom,
    email,
  } = profile
  const roleLabel = permissions.roleLabel

  return (
    <>
      <main className='profile-page py-4 py-lg-5'>
        <div>
          <div className='row g-3 g-lg-4'>
            {/* Bootstrap grid: sidebar stacks on mobile, then uses 4/8 and 3/9 columns. */}
            <aside className='col-12 col-md-4 col-lg-3'>
              <div className='profile-sidebar'>
                <section className='card profile-summary text-center h-100'>
                  <div className='card-body p-4'>
                    <div className='profile-avatar mx-auto mb-3' aria-hidden='true'>
                      {hoTen.charAt(0).toUpperCase()}
                    </div>
                    <h1 className='h5 mb-1'>{hoTen}</h1>
                    <p className='text-secondary mb-3'>{taiKhoan}</p>
                    <div className='d-flex justify-content-center flex-wrap gap-2 mb-4'>
                      <span className='badge rounded-pill text-bg-primary'>
                        {roleLabel} ({maLoaiNguoiDung})
                      </span>
                      <span className='badge rounded-pill text-bg-light border text-dark'>
                        Nhóm {maNhom}
                      </span>
                    </div>
                    {permissions.canManageCourses && (
                      <button
                        type='button'
                        className='btn btn-dark w-100 mb-2'
                        onClick={() => navigate('/admin/courses')}
                      >
                        Quản lý
                      </button>
                    )}
                    {permissions.canLogout && (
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
                    )}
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
                    {permissions.canViewCourses && (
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
                            {chiTietKhoaHocGhiDanh.length}
                          </span>
                        </button>
                      </li>
                    )}
                  </ul>

                  <div className='tab-content pt-4'>
                    <div
                      className='tab-pane fade show active'
                      id='details-panel'
                      role='tabpanel'
                      aria-labelledby='details-tab'
                      tabIndex='0'
                    >
                      <form onSubmit={handleProfileUpdate} noValidate>
                        {/* Nested Bootstrap grid: fields use 12/6 columns as the viewport grows. */}
                        <div className='row g-3'>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-account'>Tài khoản</label>
                            <input
                              className='form-control'
                              id='profile-account'
                              name='taiKhoan'
                              value={taiKhoan}
                              disabled
                              autoComplete='username'
                            />
                          </div>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-name'>Họ và tên</label>
                            <input
                              className={`form-control profile-edit-input${validationErrors.hoTen ? ' is-invalid' : ''}`}
                              id='profile-name'
                              name='hoTen'
                              defaultValue={hoTen}
                              autoComplete='name'
                              aria-invalid={Boolean(validationErrors.hoTen)}
                              aria-describedby={validationErrors.hoTen ? 'profile-name-error' : undefined}
                            />
                            {validationErrors.hoTen && (
                              <div className='invalid-feedback' id='profile-name-error'>
                                {validationErrors.hoTen}
                              </div>
                            )}
                          </div>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-email'>Email</label>
                            <input
                              className={`form-control profile-edit-input${validationErrors.email ? ' is-invalid' : ''}`}
                              id='profile-email'
                              name='email'
                              type='email'
                              defaultValue={email}
                              autoComplete='email'
                              aria-invalid={Boolean(validationErrors.email)}
                              aria-describedby={validationErrors.email ? 'profile-email-error' : undefined}
                            />
                            {validationErrors.email && (
                              <div className='invalid-feedback' id='profile-email-error'>
                                {validationErrors.email}
                              </div>
                            )}
                          </div>
                          <div className='col-12 col-md-6'>
                            <label className='form-label' htmlFor='profile-phone'>Số điện thoại</label>
                            <input
                              className={`form-control profile-edit-input${validationErrors.soDT ? ' is-invalid' : ''}`}
                              id='profile-phone'
                              name='soDT'
                              type='tel'
                              defaultValue={soDT}
                              autoComplete='tel'
                              inputMode='numeric'
                              aria-invalid={Boolean(validationErrors.soDT)}
                              aria-describedby={validationErrors.soDT ? 'profile-phone-error' : undefined}
                            />
                            {validationErrors.soDT && (
                              <div className='invalid-feedback' id='profile-phone-error'>
                                {validationErrors.soDT}
                              </div>
                            )}
                          </div>
                          <div className='col-6 col-md-3'>
                            <label className='form-label' htmlFor='profile-group'>Mã nhóm</label>
                            <input
                              className='form-control'
                              id='profile-group'
                              name='maNhom'
                              value={maNhom}
                              disabled
                            />
                          </div>
                          <div className='col-6 col-md-3'>
                            <label className='form-label' htmlFor='profile-user-type'>Loại người dùng</label>
                            <input
                              className='form-control'
                              id='profile-user-type'
                              name='maLoaiNguoiDung'
                              value={maLoaiNguoiDung}
                              disabled
                            />
                          </div>
                        </div>
                        {permissions.canUpdateProfile && (
                          <div className='profile-form-actions d-flex justify-content-end mt-4'>
                            <button className='btn btn-primary' type='submit' disabled={isUpdating}>
                              {isUpdating ? 'Đang cập nhật...' : 'Cập nhật thông tin'}
                            </button>
                          </div>
                        )}
                        {updateMessage && (
                          <div className={`alert alert-${updateMessage.type} mt-3 mb-0`} role='status'>
                            {updateMessage.text}
                          </div>
                        )}
                      </form>
                    </div>

                    {permissions.canViewCourses && (
                      <div
                        className='tab-pane fade'
                        id='courses-panel'
                        role='tabpanel'
                        aria-labelledby='courses-tab'
                        tabIndex='0'
                      >
                        {courseActionMessage && (
                          <div
                            className={`alert alert-${courseActionMessage.type}`}
                            role='status'
                          >
                            {courseActionMessage.text}
                          </div>
                        )}
                        {renderCourses(
                          chiTietKhoaHocGhiDanh,
                          handleCancelEnrollment,
                          cancelingCourseId,
                          permissions.canCancelEnrollment,
                        )}
                      </div>
                    )}
                  </div>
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
