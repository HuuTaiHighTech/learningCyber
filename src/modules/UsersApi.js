import { getAuthGroup, http } from '../middleware/interceptors'
import Users from './Users'

const getResponseContent = (response) => response.data?.content ?? response.data

export default class UsersApi {
  async getAll(maNhom, signal) {
    const response = await http({
      method: 'get',
      url: '/api/QuanLyNguoiDung/LayDanhSachNguoiDung',
      params: { MaNhom: maNhom },
      signal,
    })
    const users = getResponseContent(response)

    if (!Array.isArray(users)) {
      throw new Error('API không trả về danh sách người dùng hợp lệ.')
    }

    return users.map((user) => new Users(user))
  }

  async getAccountInfo(signal) {
    const response = await http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/ThongTinTaiKhoan',
      data: {},
      signal,
    })

    return getResponseContent(response)
  }

  async search(tuKhoa, maNhom = getAuthGroup(), signal) {
    const response = await http({
      method: 'get',
      url: '/api/QuanLyNguoiDung/TimKiemNguoiDung',
      params: { MaNhom: maNhom, tuKhoa },
      signal,
    })
    const users = getResponseContent(response)

    if (!Array.isArray(users)) {
      throw new Error('API không trả về danh sách kết quả tìm người dùng hợp lệ.')
    }

    return users.map((user) => new Users(user))
  }

  async getUnenrolledCourses(userSearchParam, signal) {
    const response = await http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/LayDanhSachKhoaHocChuaGhiDanh',
      data: { TaiKhoan: userSearchParam },
      signal,
    })
    const courses = getResponseContent(response)

    if (!Array.isArray(courses)) {
      throw new Error('API không trả về danh sách khóa học chưa ghi danh hợp lệ.')
    }

    return courses
  }

  async getCoursesPendingReview(userSearchParam, signal) {
    const response = await http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/LayDanhSachKhoaHocChoXetDuyet',
      data: { taiKhoan: userSearchParam },
      signal,
    })
    const courses = getResponseContent(response)

    if (!Array.isArray(courses)) {
      throw new Error('API không trả về danh sách khóa học chờ xét duyệt hợp lệ.')
    }

    return courses
  }

  async getApprovedCourses(userSearchParam, signal) {
    const response = await http({
      method: 'post',
      url: '/api/QuanLyNguoiDung/LayDanhSachKhoaHocDaXetDuyet',
      data: { taiKhoan: userSearchParam },
      signal,
    })
    const courses = getResponseContent(response)

    if (!Array.isArray(courses)) {
      throw new Error('API không trả về danh sách khóa học đã xét duyệt hợp lệ.')
    }

    return courses
  }

  async getTypes(signal) {
    const response = await http({
      method: 'get',
      url: '/api/QuanLyNguoiDung/LayDanhSachLoaiNguoiDung',
      signal,
    })
    const types = getResponseContent(response)

    if (!Array.isArray(types)) {
      throw new Error('API không trả về danh sách loại người dùng hợp lệ.')
    }

    return types.map((type) => ({
      code: type.maLoaiNguoiDung,
      name: type.tenLoai ?? type.tenLoaiNguoiDung,
    }))
  }

  async create(payload) {
    return http.post('/api/QuanLyNguoiDung/ThemNguoiDung', payload)
  }

  async update(payload) {
    return http.put('/api/QuanLyNguoiDung/CapNhatThongTinNguoiDung', payload)
  }

  async delete(taiKhoan) {
    return http.delete('/api/QuanLyNguoiDung/XoaNguoiDung', {
      params: { TaiKhoan: taiKhoan },
    })
  }
}
