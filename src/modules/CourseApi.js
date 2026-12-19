import { getAuthGroup, http } from '../middleware/interceptors'
import Course from './Course'

const normalizeCourseList = (responseData) => {
  let courses = responseData
  if (!Array.isArray(courses)) {
    courses = responseData?.items
  }

  if (!Array.isArray(courses)) {
    throw new Error('API không trả về danh sách khóa học hợp lệ.')
  }

  return courses.map((course) => new Course(course))
}

const normalizeStudentList = (responseData, label) => {
  const students = responseData?.content ?? responseData

  if (!Array.isArray(students)) {
    throw new Error(`API không trả về danh sách ${label} hợp lệ.`)
  }

  return students
}

const formatUploadDate = (value) => {
  const isoDate = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!isoDate) return String(value)

  return `${isoDate[3]}/${isoDate[2]}/${isoDate[1]}`
}

const createCourseFormData = (payload, file) => {
  const formData = new FormData()
  Object.entries(payload).forEach(([key, value]) => {
    if (key !== 'hinhAnh' && value !== undefined && value !== null) {
      formData.append(
        key,
        key === 'ngayTao' ? formatUploadDate(value) : String(value),
      )
    }
  })
  formData.append('file', file)

  return formData
}

export default class CourseApi {
  async getCategories(signal) {
    const response = await http({
      method: 'get',
      url: '/api/QuanLyKhoaHoc/LayDanhMucKhoaHoc',
      signal,
    })

    if (!Array.isArray(response.data)) {
      throw new Error('API không trả về danh sách danh mục khóa học hợp lệ.')
    }

    return response.data.map((category) => ({
      id: category.maDanhMuc,
      name: category.tenDanhMuc,
    }))
  }

  async getAll(maNhom = getAuthGroup(), signal) {
    const response = await http({
      method: 'get',
      url: '/api/QuanLyKhoaHoc/LayDanhSachKhoaHoc',
      params: { MaNhom: maNhom },
      signal,
    })
    return normalizeCourseList(response.data)
  }

  async getPendingStudents(maKhoaHoc, signal) {
    const response = await http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/LayDanhSachHocVienChoXetDuyet',
      data: { maKhoaHoc },
      signal,
    })
    return normalizeStudentList(response.data, 'học viên chờ xét duyệt')
  }

  async getEnrolledStudents(maKhoaHoc, signal) {
    const response = await http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/LayDanhSachHocVienKhoaHoc',
      data: { maKhoaHoc },
      signal,
    })
    return normalizeStudentList(response.data, 'học viên đã ghi danh')
  }

  async getByCategory(maDanhMuc, maNhom = getAuthGroup(), signal) {
    const response = await http({
      method: 'get',
      url: '/api/QuanLyKhoaHoc/LayKhoaHocTheoDanhMuc',
      params: { maDanhMuc, MaNhom: maNhom },
      signal,
    })

    return normalizeCourseList(response.data)
  }

  async create(payload) {
    return http.post('/api/QuanLyKhoaHoc/ThemKhoaHoc', payload)
  }

  async createWithImage(payload, file) {
    return http.post(
      '/api/QuanLyKhoaHoc/ThemKhoaHocUploadHinh',
      createCourseFormData(payload, file),
    )
  }

  async update(payload) {
    return http.put('/api/QuanLyKhoaHoc/CapNhatKhoaHoc', payload)
  }

  async cancelEnrollment(maKhoaHoc, taiKhoan) {
    return http.post('/api/QuanLyKhoaHoc/HuyGhiDanh', {
      maKhoaHoc,
      taiKhoan,
    })
  }

  async updateWithImage(payload, file) {
    return http.post(
      '/api/QuanLyKhoaHoc/CapNhatKhoaHocUpload',
      createCourseFormData(payload, file),
    )
  }

  async delete(maKhoaHoc) {
    return http.delete('/api/QuanLyKhoaHoc/XoaKhoaHoc', {
      params: { MaKhoaHoc: maKhoaHoc },
    })
  }

}
