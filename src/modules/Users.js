export default class Users {
  constructor({
    taiKhoan = '',
    matKhau = '',
    hoTen = '',
    soDt = '',
    soDT,
    maLoaiNguoiDung = '',
    maNhom = '',
    email = '',
  } = {}) {
    this.taiKhoan = taiKhoan
    this.matKhau = matKhau
    this.hoTen = hoTen
    this.soDT = soDT ?? soDt
    this.maLoaiNguoiDung = maLoaiNguoiDung
    this.maNhom = maNhom
    this.email = email
  }
}