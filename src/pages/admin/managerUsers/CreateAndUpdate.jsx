import { useState } from 'react'
import Users from '../../../modules/Users'
import UsersApi from '../../../modules/UsersApi'
import { Validate } from '../../../modules/validate'
import { getApiErrorMessage } from '../../../util/courseManagementUtils'

const usersApi = new UsersApi()
const validate = new Validate()

const EMPTY_FORM = {
  taiKhoan: '',
  matKhau: '',
  hoTen: '',
  email: '',
  soDT: '',
  maLoaiNguoiDung: '',
}

const CreateAndUpdate = ({
  user,
  existingUsers,
  userTypes,
  group,
  onSave,
  onCancel,
}) => {
  const editingAccount = user?.taiKhoan ?? ''
  const [formValues, setFormValues] = useState(() => (
    user
      ? { ...EMPTY_FORM, ...user, matKhau: '' }
      : { ...EMPTY_FORM, maLoaiNguoiDung: userTypes[0]?.code ?? '' }
  ))
  const [formError, setFormError] = useState('')
  const [validationErrors, setValidationErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const updateFormField = (event) => {
    const { name, value } = event.target
    setFormValues((currentValues) => ({ ...currentValues, [name]: value }))
    setValidationErrors((currentErrors) => ({ ...currentErrors, [name]: '' }))
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const errors = validate.userManagement(formValues, Boolean(editingAccount))
    setValidationErrors(errors)
    if (Object.keys(errors).length > 0) return

    const account = formValues.taiKhoan.trim()
    const duplicate = existingUsers.some(
      (existingUser) =>
        existingUser.taiKhoan.toLowerCase() === account.toLowerCase() &&
        existingUser.taiKhoan !== editingAccount,
    )

    if (duplicate) {
      setValidationErrors((currentErrors) => ({
        ...currentErrors,
        taiKhoan: 'Tài khoản đã tồn tại.',
      }))
      return
    }

    const payload = {
      ...formValues,
      taiKhoan: account,
      matKhau: formValues.matKhau.trim(),
      hoTen: formValues.hoTen.trim(),
      email: formValues.email.trim(),
      soDT: formValues.soDT.trim(),
      maNhom: group,
    }

    if (editingAccount && !payload.matKhau) {
      delete payload.matKhau
    }

    setIsSaving(true)
    setFormError('')
    setValidationErrors({})
    try {
      if (editingAccount) {
        await usersApi.update(payload)
      } else {
        await usersApi.create(payload)
      }

      onSave(new Users(payload), editingAccount)
    } catch (error) {
      setFormError(getApiErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      className="admin-user-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onCancel()
      }}
    >
      <section
        className="admin-user-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="userModalTitle"
      >
        <form onSubmit={handleSubmit} noValidate>
          <header className="admin-user-modal-header">
            <h2 id="userModalTitle">
              {editingAccount ? 'Sửa người dùng' : 'Thêm người dùng'}
            </h2>
            <button
              className="admin-user-modal-close"
              type="button"
              aria-label="Đóng"
              disabled={isSaving}
              onClick={onCancel}
            >
              &times;
            </button>
          </header>
          <div className="admin-user-modal-body">
            {formError && <p className="alert alert-danger" role="alert">{formError}</p>}
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="formAccount">Tài khoản</label>
                <input
                  id="formAccount"
                  name="taiKhoan"
                  className={`form-control${validationErrors.taiKhoan ? ' is-invalid' : ''}`}
                  required
                  disabled={Boolean(editingAccount)}
                  value={formValues.taiKhoan}
                  onChange={updateFormField}
                  aria-invalid={Boolean(validationErrors.taiKhoan)}
                  aria-describedby={validationErrors.taiKhoan ? 'formAccountError' : undefined}
                />
                {validationErrors.taiKhoan && (
                  <div className="invalid-feedback" id="formAccountError">
                    {validationErrors.taiKhoan}
                  </div>
                )}
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="formPassword">Mật khẩu</label>
                <div className="input-group">
                  <input
                    id="formPassword"
                    name="matKhau"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control${validationErrors.matKhau ? ' is-invalid' : ''}`}
                    required={!editingAccount}
                    placeholder={editingAccount ? 'Để trống nếu không đổi mật khẩu' : ''}
                    autoComplete="new-password"
                    value={formValues.matKhau}
                    onChange={updateFormField}
                    aria-invalid={Boolean(validationErrors.matKhau)}
                    aria-describedby={validationErrors.matKhau ? 'formPasswordError' : undefined}
                  />
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
                {validationErrors.matKhau && (
                  <div className="invalid-feedback d-block" id="formPasswordError">
                    {validationErrors.matKhau}
                  </div>
                )}
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="formName">Họ tên</label>
                <input
                  id="formName"
                  name="hoTen"
                  className={`form-control${validationErrors.hoTen ? ' is-invalid' : ''}`}
                  required
                  value={formValues.hoTen}
                  onChange={updateFormField}
                  aria-invalid={Boolean(validationErrors.hoTen)}
                  aria-describedby={validationErrors.hoTen ? 'formNameError' : undefined}
                />
                {validationErrors.hoTen && (
                  <div className="invalid-feedback" id="formNameError">
                    {validationErrors.hoTen}
                  </div>
                )}
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="formEmail">Email</label>
                <input
                  id="formEmail"
                  name="email"
                  type="email"
                  className={`form-control${validationErrors.email ? ' is-invalid' : ''}`}
                  required
                  value={formValues.email}
                  onChange={updateFormField}
                  aria-invalid={Boolean(validationErrors.email)}
                  aria-describedby={validationErrors.email ? 'formEmailError' : undefined}
                />
                {validationErrors.email && (
                  <div className="invalid-feedback" id="formEmailError">
                    {validationErrors.email}
                  </div>
                )}
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="formPhone">Số điện thoại</label>
                <input
                  id="formPhone"
                  name="soDT"
                  type="tel"
                  className={`form-control${validationErrors.soDT ? ' is-invalid' : ''}`}
                  required
                  value={formValues.soDT}
                  onChange={updateFormField}
                  aria-invalid={Boolean(validationErrors.soDT)}
                  aria-describedby={validationErrors.soDT ? 'formPhoneError' : undefined}
                />
                {validationErrors.soDT && (
                  <div className="invalid-feedback" id="formPhoneError">
                    {validationErrors.soDT}
                  </div>
                )}
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="formUserType">Loại người dùng</label>
                <select
                  id="formUserType"
                  name="maLoaiNguoiDung"
                  className={`form-select${validationErrors.maLoaiNguoiDung ? ' is-invalid' : ''}`}
                  required
                  value={formValues.maLoaiNguoiDung}
                  onChange={updateFormField}
                  aria-invalid={Boolean(validationErrors.maLoaiNguoiDung)}
                  aria-describedby={validationErrors.maLoaiNguoiDung ? 'formUserTypeError' : undefined}
                >
                  {userTypes.map((type) => (
                    <option key={type.code} value={type.code}>{type.name}</option>
                  ))}
                </select>
                {validationErrors.maLoaiNguoiDung && (
                  <div className="invalid-feedback" id="formUserTypeError">
                    {validationErrors.maLoaiNguoiDung}
                  </div>
                )}
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="formGroup">Nhóm</label>
                <input id="formGroup" className="form-control" value={group} disabled />
              </div>
            </div>
          </div>
          <footer className="admin-user-modal-footer">
            <button
              className="btn btn-line btn-tool"
              type="button"
              disabled={isSaving}
              onClick={onCancel}
            >
              Hủy
            </button>
            <button className="btn btn-ink btn-tool" type="submit" disabled={isSaving}>
              {isSaving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default CreateAndUpdate
