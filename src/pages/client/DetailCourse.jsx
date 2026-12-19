import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getAuthUser, http } from '../../middleware/interceptors'

const DetailCourse = () => {
  const [searchParams] = useSearchParams()
  const courseId = searchParams.get('maKhoaHoc')?.trim()
  const [course, setCourse] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)
  const [registrationMessage, setRegistrationMessage] = useState('')
  const [registrationHasError, setRegistrationHasError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const loadCourse = async () => {
      setIsLoading(true)
      setError('')

      if (!courseId) {
        setError('Không tìm thấy mã khóa học trong URL.')
        setIsLoading(false)
        return
      }

      try {
        const response = await http({
          method: 'get',
          url: '/api/QuanLyKhoaHoc/LayDanhSachKhoaHoc',
          params: { MaNhom: getAuthUser()?.maNhom },
          signal: controller.signal,
        })

        const courses = response.data
        const selectedCourse = courses.find(
          (item) => String(item.maKhoaHoc ?? '') === courseId,
        )

        if (!selectedCourse) {
          throw new Error('Không tìm thấy khóa học.')
        }

        setCourse(selectedCourse)
      } catch (requestError) {
        if (controller.signal.aborted) return

        const responseData = requestError.response?.data
        setError(
          (typeof responseData === 'string' ? responseData : null) ??
          responseData?.content ??
          responseData?.message ??
          requestError.message ??
          'Không thể tải thông tin khóa học.',
        )
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadCourse()
    return () => controller.abort()
  }, [courseId])

  const showRegistrationSuccess = () => {
    setRegistrationMessage('Đăng ký khóa học thành công.')
    setRegistrationHasError(false)
  }

  const showRegistrationFailure = () => {
    setRegistrationMessage('Không thể kiểm tra hoặc đăng ký khóa học.')
    setRegistrationHasError(true)
  }

  const isCourseEnrolled = async (courseId) => {
    const response = await http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/ThongTinNguoiDung',
      data: {},
    })
    const userProfile = response.data?.content ?? response.data
    const enrolledCourses = userProfile?.chiTietKhoaHocGhiDanh

    if (!Array.isArray(enrolledCourses)) {
      throw new Error('Không thể kiểm tra danh sách khóa học của bạn.')
    }

    return enrolledCourses.some(
      (enrolledCourse) =>
        String(enrolledCourse.maKhoaHoc ?? '') === String(courseId),
    )
  }

  const handleRegister = async () => {
    const taiKhoan = getAuthUser()?.taiKhoan

    if (!course.maKhoaHoc || !taiKhoan) {
      setRegistrationMessage('Thiếu mã khóa học hoặc thông tin tài khoản.')
      setRegistrationHasError(true)
      return
    }

    setIsRegistering(true)
    setRegistrationMessage('')

    try {
      if (await isCourseEnrolled(course.maKhoaHoc)) {
        setRegistrationMessage('Bạn đã có khóa học này rồi.')
        setRegistrationHasError(true)
        return
      } else {
        await http({
          method: 'post',
          url: '/api/QuanLyKhoaHoc/DangKyKhoaHoc',
          data: {
            maKhoaHoc: course.maKhoaHoc,
            taiKhoan,
          },
        })
        setRegistrationMessage('Đăng ký khóa học thành công.')
        setRegistrationHasError(false)
      }
    } catch {
      setRegistrationMessage('Không thể kiểm tra hoặc đăng ký khóa học.')
      setRegistrationHasError(true)
    } finally {
      setIsRegistering(false)
    }
  }

  if (isLoading) {
    return <main className='py-4' role='status'>Đang tải khóa học...</main>
  }

  if (error) {
    return (
      <main className='py-4'>
        <p className='alert alert-danger' role='alert'>{error}</p>
      </main>
    )
  }

  const createdAt = course.ngayTao ? new Date(course.ngayTao) : null
  const createdAtText =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? createdAt.toLocaleDateString('vi-VN')
      : 'Chưa cập nhật'

  return (
    <main>
      <div>
        <div className='row'>
          <div className='col-6'>
            <div
              className='course-image'
              style={{
                width: '100%',
                aspectRatio: '1 / 1',
                backgroundColor: '#ddd',
                borderRadius: '8px',
              }}
            >
              <img
                src={course.hinhAnh || '/img/DA.png'}
                alt={course.tenKhoaHoc || 'Khóa học'}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: '8px',
                }}
              />
            </div>

            <div className='d-flex mt-4' style={{ gap: '12px' }}>
              <div className='card' style={{ flex: '1 1 0', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <i className='fa-regular fa-eye'></i>
                  <div>
                    <span>Lượt xem</span>
                    <p>{course.luotXem ?? 0}</p>
                  </div>
                </div>
              </div>

              <div className='card' style={{ flex: '1 1 0', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <i className='fa-solid fa-users'></i>
                  <div>
                    <span>Học viên</span>
                    <p>{course.soLuongHocVien ?? 0}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className='col-6 p-3 d-flex flex-column'>
            <div style={{ minHeight: '200px' }}>
              <h5 className='fw-bold'>{course.tenKhoaHoc || 'Khóa học'}</h5>
              <p className='mt-4'>
                <strong>Mã khóa học:</strong> {course.maKhoaHoc || 'Chưa cập nhật'}
              </p>
              <p className='mt-4'>{course.moTa || 'Chưa có mô tả.'}</p>
            </div>

            <hr />

            <div className='d-flex align-items-center justify-content-between gap-2'>
              <div className='d-flex align-items-center gap-2'>
                <div
                  style={{
                    width: '45px',
                    height: '45px',
                    borderRadius: '50%',
                    backgroundColor: '#ddd',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <i className='fa-regular fa-user fs-4'></i>
                </div>

                <div>
                  <strong>{course.nguoiTao?.hoTen || 'Chưa cập nhật'}</strong>
                  <p className='mb-0'>
                    {course.nguoiTao?.maLoaiNguoiDung || 'Giáo vụ'}
                  </p>
                </div>
              </div>

              <div className='d-flex align-items-center gap-2'>
                <i className='fa-regular fa-calendar-check'></i>
                <small>{createdAtText}</small>
              </div>
            </div>

            <div className='mt-4'>
              <button
                type='button'
                className='feature-contact'
                onClick={handleRegister}
                disabled={isRegistering}
              >
                {isRegistering ? 'Đang đăng ký...' : 'Đăng ký ngay'}
              </button>
              {registrationMessage && (
                <p
                  className={`mt-3 mb-0 ${registrationHasError ? 'text-danger' : 'text-success'}`}
                  role='status'
                  aria-live='polite'
                >
                  {registrationMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default DetailCourse
