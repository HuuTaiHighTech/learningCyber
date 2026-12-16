export const formatCourseDate = (value) => {
  if (!value) return ''

  const dateOnlyMatch = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (dateOnlyMatch) {
    return `${dateOnlyMatch[3]}/${dateOnlyMatch[2]}/${dateOnlyMatch[1]}`
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(String(value))) return String(value)

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default class Course {
  constructor({
    maKhoaHoc = '',
    biDanh = '',
    tenKhoaHoc = '',
    moTa = '',
    luotXem = 0,
    hinhAnh = '',
    maNhom = '',
    ngayTao = '',
    danhMucKhoaHoc,
    nguoiTao = null,
  } = {}) {
    this.maKhoaHoc = maKhoaHoc
    this.biDanh = biDanh
    this.tenKhoaHoc = tenKhoaHoc
    this.moTa = moTa
    this.luotXem = Number(luotXem)
    this.hinhAnh = hinhAnh
    this.maNhom = maNhom
    this.ngayTao = formatCourseDate(ngayTao)
    this.maDanhMucKhoaHoc = danhMucKhoaHoc?.maDanhMucKhoahoc
    this.taiKhoanNguoiTao = nguoiTao?.taiKhoan
  }
}