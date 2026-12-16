import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Card from '../../components/Card'
import Breadcrumb from '../../components/Breadcrumb'
import Pagination from '../../components/Pagination'
import { TOKEN_CYBERSOFT } from '../../constants/appConstants'
import { getAuthUser, http } from '../../middleware/interceptors'
import CourseApi from '../../modules/CourseApi'

const PAGE_SIZE = 10
const courseApi = new CourseApi()

const listALL = async (maNhom, page, signal) => {
  const tokenCybersoft = TOKEN_CYBERSOFT?.trim()

  if (!tokenCybersoft) {
    throw new Error('Thiếu cấu hình VITE_TOKEN_CYBERSOFT trong môi trường.')
  }

  if (!maNhom) {
    throw new Error('Không tìm thấy mã nhóm của tài khoản đang đăng nhập.')
  }

  const response = await http({
    method: 'get',
    url: '/api/QuanLyKhoaHoc/LayDanhSachKhoaHoc_PhanTrang',
    params: { MaNhom: maNhom, page, pageSize: PAGE_SIZE },
    signal,
  })

  const result = response.data?.content ?? response.data
  const courses = Array.isArray(result) ? result : result?.items

  if (!Array.isArray(courses)) {
    throw new Error('API không trả về danh sách khóa học hợp lệ.')
  }

  const reportedTotalPages = Number(result?.totalPages)
  const totalCount = Number(result?.totalCount)
  const totalPages = Number.isInteger(reportedTotalPages) && reportedTotalPages >= 0
    ? reportedTotalPages
    : Number.isInteger(totalCount) && totalCount >= 0
      ? Math.ceil(totalCount / PAGE_SIZE)
      : Math.ceil(courses.length / PAGE_SIZE)

  return { courses, totalPages }
}

const listByCategory = async (maDanhMuc, maNhom, signal) => {
  if (!TOKEN_CYBERSOFT?.trim()) {
    throw new Error('Thiếu cấu hình VITE_TOKEN_CYBERSOFT trong môi trường.')
  }

  if (!maNhom) {
    throw new Error('Không tìm thấy mã nhóm của tài khoản đang đăng nhập.')
  }

  const response = await http({
    method: 'get',
    url: '/api/QuanLyKhoaHoc/LayKhoaHocTheoDanhMuc',
    params: { maDanhMuc, MaNhom: maNhom },
    signal,
  })

  const result = response.data?.content ?? response.data
  const courses = Array.isArray(result) ? result : result?.items

  if (!Array.isArray(courses)) {
    throw new Error('API không trả về danh sách khóa học hợp lệ.')
  }

  return courses
}

const Course = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const searchParamsKey = searchParams.toString()
  const requestedPage = Number(searchParams.get('page'))
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1
  const selectedCategory = searchParams.get('maDanhMuc') ?? ''
  const authUser = getAuthUser()
  const maNhom = authUser?.maNhom
  const [courseGroups, setCourseGroups] = useState([])
  const [categories, setCategories] = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [categoryError, setCategoryError] = useState('')

  useEffect(() => {
    if (searchParams.get('page') === String(currentPage)) return

    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('page', String(currentPage))
    setSearchParams(nextParams, { replace: true })
  }, [currentPage, searchParams, searchParamsKey, setSearchParams])

  useEffect(() => {
    const controller = new AbortController()

    const loadCategories = async () => {
      setCategoryError('')

      try {
        setCategories(await courseApi.getCategories(controller.signal))
      } catch (requestError) {
        if (controller.signal.aborted) return

        console.error('Không thể tải danh mục khóa học:', requestError)
        setCategoryError(
          requestError instanceof Error
            ? requestError.message
            : 'Đã xảy ra lỗi khi tải danh mục khóa học.',
        )
      }
    }

    loadCategories()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    const loadCourses = async () => {
      setIsLoading(true)
      setError('')

      try {
        if (selectedCategory) {
          const courses = await listByCategory(
            selectedCategory,
            maNhom,
            controller.signal,
          )
          setCourseGroups(courses)
          setTotalPages(1)
        } else {
          const result = await listALL(maNhom, currentPage, controller.signal)
          setCourseGroups(result.courses)
          setTotalPages(result.totalPages)

          if (result.totalPages > 0 && currentPage > result.totalPages) {
            const nextParams = new URLSearchParams(searchParams)
            nextParams.set('page', String(result.totalPages))
            setSearchParams(nextParams, { replace: true })
          }
        }
      } catch (requestError) {
        if (controller.signal.aborted) return

        console.error('Không thể tải danh sách khóa học:', requestError)
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Đã xảy ra lỗi khi tải danh sách khóa học.',
        )
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadCourses()
    return () => controller.abort()
  }, [currentPage, maNhom, searchParamsKey, selectedCategory, setSearchParams])

  const filters = [
    { id: '', name: 'Tất cả' },
    ...categories,
  ]
  const displayedCategories = [
    ...new Map(
      courseGroups
        .filter((course) => course.danhMucKhoaHoc)
        .map((course) => [
          course.danhMucKhoaHoc.maDanhMucKhoahoc,
          course.danhMucKhoaHoc,
        ]),
    ).values(),
  ]

  return (
    <>
      <main className='course-section'>
        <div className='container'>
          <div className='row layout-course'>
            <div className='col-12'>
              <Breadcrumb items={[
                { label: 'Trang chủ', href: '/' },
                { label: 'Khóa học' }
              ]} />
            </div>

            <div className='col-12'>
              <div className='course-search'>
                <input
                  className='course-search-input content_desk'
                  type='search'
                  placeholder='Bạn đang tìm khóa học nào?'
                  aria-label='Tìm khóa học'
                />
                <button className='course-search-button' type='button' aria-label='Tìm kiếm'>
                  <i className='fa-solid fa-magnifying-glass'></i>
                </button>
              </div>
            </div>

            <div className='col-12'>
              {categoryError && <p role='alert'>{categoryError}</p>}
              <div className='course-filter'>
                {filters.map((filter) => (
                  <button
                    key={filter.id || 'all'}
                    type='button'
                    className={`course-filter-button kicker_desk ${selectedCategory === filter.id ? 'active' : ''}`}
                    aria-pressed={selectedCategory === filter.id}
                    onClick={() => {
                      const nextParams = new URLSearchParams(searchParams)
                      nextParams.set('page', '1')
                      if (filter.id) {
                        nextParams.set('maDanhMuc', filter.id)
                      } else {
                        nextParams.delete('maDanhMuc')
                      }
                      setSearchParams(nextParams)
                    }}
                  >
                    {filter.name}
                  </button>
                ))}
              </div>
            </div>

            <div className='row g-4 course-list'>
              {isLoading ? (
                <p>Đang tải danh sách khóa học...</p>
              ) : error ? (
                <p role='alert'>Không thể tải danh sách khóa học: {error}</p>
              ) : courseGroups.length === 0 ? (
                <p>Chưa có khóa học nào.</p>
              ) : displayedCategories.map((category) => (
                <section className='course-group col-12' key={category.maDanhMucKhoahoc}>
                  <div className='course-group-header'>
                    <h2 className='category_desk'>{category.tenDanhMucKhoaHoc}</h2>
                    <button type='button' className='course-view-all kicker_desk'>
                      Xem tất cả
                      <i className='fa-solid fa-arrow-right'></i>
                    </button>
                  </div>
                  <div className='row g-4'>
                    {courseGroups
                      .filter(
                        (course) =>
                          course.danhMucKhoaHoc?.maDanhMucKhoahoc ===
                          category.maDanhMucKhoahoc,
                      )
                      .map((course) => (
                        <article className='col-lg-4 col-md-6 col-12' key={course.maKhoaHoc}>
                          <Card course={course} />
                        </article>
                      ))}
                  </div>
                </section>
              ))}
            </div>
            <div className='col-12'>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  const nextParams = new URLSearchParams(searchParams)
                  nextParams.set('page', String(page))
                  setSearchParams(nextParams)
                }}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default Course
