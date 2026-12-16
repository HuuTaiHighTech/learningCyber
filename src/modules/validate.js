import { PASSWORD_RULES } from '../util/passwordRules'

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export class Validate {
  userManagement(values, isEditing = false) {
    const errors = {}
    const account = String(values.taiKhoan ?? '').trim()
    const password = String(values.matKhau ?? '')
    const fullName = String(values.hoTen ?? '').trim()
    const phone = String(values.soDT ?? '').trim()
    const email = String(values.email ?? '').trim()

    if (!account) {
      errors.taiKhoan = 'Vui lòng nhập tài khoản.'
    }

    if (!isEditing && !password) {
      errors.matKhau = 'Vui lòng nhập mật khẩu.'
    } else if (password && password.length < 6) {
      errors.matKhau = 'Mật khẩu phải có ít nhất 6 ký tự.'
    }

    if (!fullName) {
      errors.hoTen = 'Vui lòng nhập họ và tên.'
    }

    if (!isValidEmail(email)) {
      errors.email = 'Vui lòng nhập email hợp lệ.'
    }

    if (!/^\d{10}$/.test(phone)) {
      errors.soDT = 'Số điện thoại phải gồm đúng 10 chữ số.'
    }

    if (!values.maLoaiNguoiDung) {
      errors.maLoaiNguoiDung = 'Vui lòng chọn loại người dùng.'
    }

    return errors
  }

  course(values) {
    const errors = {}
    const courseCode = String(values.maKhoaHoc ?? '').trim()
    const courseName = String(values.tenKhoaHoc ?? '').trim()
    const category = String(values.maDanhMucKhoaHoc ?? '').trim()
    const createdAt = String(values.ngayTao ?? '').trim()
    const views = String(values.luotXem ?? '').trim()

    if (!courseCode) {
      errors.maKhoaHoc = 'Nhập mã khóa học.'
    }

    if (!courseName) {
      errors.tenKhoaHoc = 'Nhập tên khóa học.'
    }

    if (!category) {
      errors.maDanhMucKhoaHoc = 'Chọn danh mục.'
    }

    if (!createdAt || !/^\d{4}-\d{2}-\d{2}$/.test(createdAt)) {
      errors.ngayTao = 'Vui lòng chọn ngày tạo hợp lệ.'
    } else {
      const [year, month, day] = createdAt.split('-').map(Number)
      const date = new Date(year, month - 1, day)
      if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
      ) {
        errors.ngayTao = 'Vui lòng chọn ngày tạo hợp lệ.'
      }
    }

    if (views && (!Number.isInteger(Number(views)) || Number(views) < 0)) {
      errors.luotXem = 'Lượt xem phải là số nguyên không âm.'
    }

    return errors
  }

  profile(values) {
    const errors = {}
    const fullName = values.hoTen.trim()
    const phone = values.soDT.trim()
    const email = values.email.trim()

    if (!fullName) {
      errors.hoTen = 'Vui lòng nhập họ và tên.'
    }

    if (!/^\d{10}$/.test(phone)) {
      errors.soDT = 'Số điện thoại phải gồm đúng 10 chữ số.'
    }

    if (!isValidEmail(email)) {
      errors.email = 'Vui lòng nhập email hợp lệ.'
    }

    if (values.matKhau && values.matKhau.length < 6) {
      errors.matKhau = 'Mật khẩu phải có ít nhất 6 ký tự.'
    }

    return errors
  }

  signinAndSignup(values, isRegister) {
    const errors = {}

    if (isRegister && !values.fullname.trim()) {
      errors.fullname = 'Vui lòng nhập họ và tên'
    }

    if (isRegister && !values.phone.trim()) {
      errors.phone = 'Vui lòng nhập số điện thoại'
    }

    if (isRegister && !values.email.trim()) {
      errors.email = 'Vui lòng nhập email'
    } else if (isRegister && !isValidEmail(values.email.trim())) {
      errors.email = 'Email không hợp lệ'
    }

    if (!values.account.trim()) {
      errors.account = 'Vui lòng nhập tài khoản'
    }

    if (!values.password) {
      errors.password = 'Vui lòng nhập mật khẩu'
    } else if (
      isRegister &&
      !PASSWORD_RULES.every((rule) => rule.re.test(values.password))
    ) {
      errors.password = 'Mật khẩu chưa đủ điều kiện'
    }

    return errors
  }
}
