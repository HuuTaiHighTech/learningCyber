import { useState } from 'react'
import {
  createAlias,
  createPlaceholder,
  getApiErrorMessage,
} from '../../../util/courseManagementUtils'
import { getAuthUser } from '../../../middleware/interceptors'
import { formatCourseDate } from '../../../modules/Course'
import CourseApi from '../../../modules/CourseApi'
import { Validate } from '../../../modules/validate'

const courseApi = new CourseApi()
const validate = new Validate()

const getTodayInputDate = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getDateInputValue = (value) => {
  const formattedDate = formatCourseDate(value)
  const dateMatch = formattedDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)

  if (dateMatch) {
    return `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`
  }

  return getTodayInputDate()
}

const createInitialValues = (course, currentUser, group) => {
  const values = {
    maKhoaHoc: '',
    biDanh: '',
    tenKhoaHoc: '',
    moTa: '',
    luotXem: '0',
    hinhAnh: '/img/DA.png',
    maNhom: group,
    ngayTao: getDateInputValue(course?.ngayTao),
    maDanhMucKhoaHoc: '',
    taiKhoanNguoiTao: currentUser?.taiKhoan ?? '',
  }

  if (!course) return values

  values.maKhoaHoc = course.maKhoaHoc ?? ''
  values.biDanh = course.biDanh ?? ''
  values.tenKhoaHoc = course.tenKhoaHoc ?? ''
  values.moTa = course.moTa ?? ''
  values.luotXem = String(course.luotXem ?? 0)
  values.hinhAnh = course.hinhAnh ?? '/img/DA.png'
  values.maNhom = course.maNhom ?? group
  values.maDanhMucKhoaHoc = course.maDanhMucKhoaHoc ?? ''
  values.taiKhoanNguoiTao = course.taiKhoanNguoiTao ?? currentUser?.taiKhoan ?? ''

  return values
}

const toApiDate = (value) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T00:00:00`
  }

  return value
}

const normalizeCourseValues = (values) => ({
  maKhoaHoc: String(values.maKhoaHoc ?? '').trim(),
  biDanh: String(values.biDanh ?? '').trim(),
  tenKhoaHoc: String(values.tenKhoaHoc ?? '').trim(),
  moTa: String(values.moTa ?? '').trim(),
  luotXem: Number(values.luotXem) || 0,
  maNhom: String(values.maNhom ?? '').trim(),
  ngayTao: formatCourseDate(values.ngayTao),
  maDanhMucKhoaHoc: String(values.maDanhMucKhoaHoc ?? ''),
  taiKhoanNguoiTao: String(values.taiKhoanNguoiTao ?? '').trim(),
})

const hasCourseChanges = (values, initialValues) => {
  const current = normalizeCourseValues(values)
  const initial = normalizeCourseValues(initialValues)

  return Object.keys(current).some((key) => current[key] !== initial[key])
}

const CreateAndUpdate = ({
  course,
  existingCourses,
  categories,
  group,
  isLoading = false,
  notFound = false,
  onSave,
  onCancel,
}) => {
  const [initialValues] = useState(
    () => createInitialValues(course, getAuthUser(), group),
  )
  const [formValues, setFormValues] = useState(initialValues)
  const [formImage, setFormImage] = useState(
    () => course?.hinhAnh ?? createPlaceholder('', '#d4d4d4'),
  )
  const [imageFile, setImageFile] = useState(null)
  const [formError, setFormError] = useState('')
  const [validationErrors, setValidationErrors] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const updateFormField = (event) => {
    const { name, value } = event.target
    setFormValues((current) => {
      const nextValues = { ...current, [name]: value }
      if (name === 'tenKhoaHoc' && !course) {
        nextValues.biDanh = createAlias(value)
      }
      return nextValues
    })
    setValidationErrors((currentErrors) => ({ ...currentErrors, [name]: '' }))
    setFormError('')
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setImageFile(file)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormImage(reader.result)
        setFormError('')
      } else {
        setFormError('Không thể đọc nội dung ảnh đã chọn.')
      }
    }
    reader.onerror = () => setFormError('Không thể đọc ảnh đã chọn.')
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setHasSubmitted(true)

    const errors = validate.course(formValues)
    setValidationErrors(errors)
    if (Object.keys(errors).length > 0) return

    const maKhoaHoc = formValues.maKhoaHoc.trim()
    const duplicate = !course && existingCourses.some(
      (item) => item.maKhoaHoc.toLowerCase() === maKhoaHoc.toLowerCase(),
    )

    if (duplicate) {
      setValidationErrors((currentErrors) => ({
        ...currentErrors,
        maKhoaHoc: 'Mã khóa học đã tồn tại.',
      }))
      return
    }

    setIsSaving(true)
    setFormError('')
    setValidationErrors({})
    try {
      const hinhAnh = course?.hinhAnh ?? '/img/DA.png'

      const payload = {
        ...formValues,
        maKhoaHoc,
        biDanh: formValues.biDanh.trim(),
        tenKhoaHoc: formValues.tenKhoaHoc.trim(),
        moTa: formValues.moTa.trim(),
        luotXem: Number(formValues.luotXem) || 0,
        hinhAnh,
        maNhom: formValues.maNhom,
        ngayTao: toApiDate(formValues.ngayTao.trim()),
        maDanhMucKhoaHoc: formValues.maDanhMucKhoaHoc,
        taiKhoanNguoiTao: formValues.taiKhoanNguoiTao.trim(),
      }

      let action
      if (course) {
        if (imageFile) {
          action = 'updateWithImage'
        } else if (hasCourseChanges(payload, initialValues)) {
          action = 'update'
        } else {
          action = 'unchanged'
        }
      } else if (imageFile) {
        action = 'createWithImage'
      } else {
        action = 'create'
      }

      switch (action) {
        case 'unchanged':
          onCancel()
          return
        case 'updateWithImage':
          await courseApi.updateWithImage(payload, imageFile)
          break
        case 'update':
          await courseApi.update(payload)
          break
        case 'createWithImage':
          await courseApi.createWithImage(payload, imageFile)
          break
        case 'create':
          await courseApi.create(payload)
          break
        default:
          throw new Error('Hành động khóa học không hợp lệ.')
      }

      onSave(payload)
    } catch (error) {
      setFormError(getApiErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <p className="admin-course-editor" role="status">Đang tải thông tin khóa học...</p>
  }

  if (notFound) {
    return (
      <section className="admin-course-editor">
        <p className="alert alert-danger" role="alert">Không tìm thấy khóa học cần sửa.</p>
        <button className="btn btn-line btn-tool" type="button" onClick={onCancel}>
          Quay lại danh sách
        </button>
      </section>
    )
  }

  return (
    <section className="admin-course-editor">
      <form
        className={['admin-course-form', hasSubmitted && 'was-validated'].filter(Boolean).join(' ')}
        onSubmit={handleSubmit}
        noValidate
      >
        {formError && <p className="alert alert-danger" role="alert">{formError}</p>}
        <div className="row g-3">
          <div className="col-md-5">
            <label className="form-label" htmlFor="fMa">Mã khóa học</label>
            <input
              id="fMa"
              name="maKhoaHoc"
              type="text"
              className={`form-control${validationErrors.maKhoaHoc ? ' is-invalid' : ''}`}
              value={formValues.maKhoaHoc}
              onChange={updateFormField}
              required
              readOnly={Boolean(course)}
              aria-invalid={Boolean(validationErrors.maKhoaHoc)}
              aria-describedby={validationErrors.maKhoaHoc ? 'fMaFeedback' : undefined}
            />
            {validationErrors.maKhoaHoc && (
              <div id="fMaFeedback" className="invalid-feedback">
                {validationErrors.maKhoaHoc}
              </div>
            )}
          </div>
          <div className="col-md-7">
            <label className="form-label" htmlFor="fTen">Tên khóa học</label>
            <input
              id="fTen"
              name="tenKhoaHoc"
              type="text"
              className={`form-control${validationErrors.tenKhoaHoc ? ' is-invalid' : ''}`}
              value={formValues.tenKhoaHoc}
              onChange={updateFormField}
              required
              aria-invalid={Boolean(validationErrors.tenKhoaHoc)}
              aria-describedby={validationErrors.tenKhoaHoc ? 'fTenFeedback' : undefined}
            />
            {validationErrors.tenKhoaHoc && (
              <div id="fTenFeedback" className="invalid-feedback">
                {validationErrors.tenKhoaHoc}
              </div>
            )}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="fBiDanh">Bí danh</label>
            <input
              id="fBiDanh"
              name="biDanh"
              type="text"
              className="form-control"
              value={formValues.biDanh}
              onChange={updateFormField}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="fDanhMuc">Danh mục</label>
            <select
              id="fDanhMuc"
              name="maDanhMucKhoaHoc"
              className={`form-select${validationErrors.maDanhMucKhoaHoc ? ' is-invalid' : ''}`}
              value={formValues.maDanhMucKhoaHoc}
              onChange={updateFormField}
              required
              aria-invalid={Boolean(validationErrors.maDanhMucKhoaHoc)}
              aria-describedby={
                validationErrors.maDanhMucKhoaHoc ? 'fDanhMucFeedback' : undefined
              }
            >
              <option value="">Chọn danh mục</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
            {validationErrors.maDanhMucKhoaHoc && (
              <div id="fDanhMucFeedback" className="invalid-feedback">
                {validationErrors.maDanhMucKhoaHoc}
              </div>
            )}
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="fNhom">Nhóm</label>
            <input
              id="fNhom"
              name="maNhom"
              className="form-control"
              type="text"
              value={formValues.maNhom}
              disabled
              aria-label="Mã nhóm khóa học"
            />
          </div>

          <div className="col-md-3">
            <label className="form-label" htmlFor="fLuotXem">Lượt xem</label>
            <input
              id="fLuotXem"
              name="luotXem"
              type="number"
              min="0"
              step="1"
              className={`form-control${validationErrors.luotXem ? ' is-invalid' : ''}`}
              value={formValues.luotXem}
              onChange={updateFormField}
              aria-invalid={Boolean(validationErrors.luotXem)}
              aria-describedby={validationErrors.luotXem ? 'fLuotXemFeedback' : undefined}
            />
            {validationErrors.luotXem && (
              <div id="fLuotXemFeedback" className="invalid-feedback">
                {validationErrors.luotXem}
              </div>
            )}
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="fNgayTao">Ngày tạo</label>
            <input
              id="fNgayTao"
              name="ngayTao"
              className={`form-control${validationErrors.ngayTao ? ' is-invalid' : ''}`}
              type="date"
              value={formValues.ngayTao}
              onChange={updateFormField}
              required
              aria-invalid={Boolean(validationErrors.ngayTao)}
              aria-describedby={validationErrors.ngayTao ? 'fNgayTaoFeedback' : undefined}
            />
            {validationErrors.ngayTao && (
              <div id="fNgayTaoFeedback" className="invalid-feedback">
                {validationErrors.ngayTao}
              </div>
            )}
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="fNguoiTao">Người tạo</label>
            <input
              id="fNguoiTao"
              name="taiKhoanNguoiTao"
              type="text"
              className="form-control"
              placeholder="taiKhoanNguoiTao"
              value={formValues.taiKhoanNguoiTao}
              disabled
            />
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="fHinh">Hình ảnh</label>
            <div className="d-flex gap-3 align-items-start">
              <img className="admin-course-preview" src={formImage} alt="Xem trước hình ảnh" />
              <input
                id="fHinh"
                className="form-control"
                type="file"
                accept="image/*"
                aria-describedby="fHinhHelp"
                onChange={handleImageChange}
              />
              <div id="fHinhHelp" className="form-text">Chọn tệp hình ảnh khóa học.</div>
            </div>
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="fMoTa">Mô tả</label>
            <textarea
              id="fMoTa"
              name="moTa"
              className="form-control"
              rows="4"
              value={formValues.moTa}
              onChange={updateFormField}
            />
          </div>
        </div>

        <div className="admin-course-editor-actions">
          <button className="btn btn-line btn-tool" type="button" onClick={onCancel}>
            Hủy
          </button>
          <button
            className="btn btn-ink btn-tool"
            type="submit"
            disabled={isSaving}
          >
            {isSaving && (
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            )}
            Lưu
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreateAndUpdate
