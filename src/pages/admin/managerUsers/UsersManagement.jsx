import { useEffect, useMemo, useState } from 'react'
import Pagination from '../../../components/Pagination'
import { getAuthGroup } from '../../../middleware/interceptors'
import UsersApi from '../../../modules/UsersApi'
import { getApiErrorMessage } from '../../../util/courseManagementUtils'
import CreateAndUpdate from './CreateAndUpdate'
import '../../../css/UI/CourseManagement.css'
import '../../../css/UI/UsersManagement.css'

const usersApi = new UsersApi()

const UsersManagement = () => {
  const group = getAuthGroup()
  const [users, setUsers] = useState([])
  const [userTypes, setUserTypes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [searchInput, setSearchInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [userType, setUserType] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [status, setStatus] = useState('')
  const [actionError, setActionError] = useState('')
  const [deletingAccount, setDeletingAccount] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const loadUsers = async () => {
      setIsLoading(true)
      setLoadError('')

      try {
        const [loadedUsers, loadedTypes] = await Promise.all([
          usersApi.getAll(group, controller.signal),
          usersApi.getTypes(controller.signal),
        ])
        setUsers(loadedUsers)
        setUserTypes(loadedTypes)
      } catch (error) {
        if (controller.signal.aborted) return
        setLoadError(getApiErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadUsers()
    return () => controller.abort()
  }, [group, refreshKey])

  const filteredUsers = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase()
    return users
      .filter((user) => (
        (!userType || user.maLoaiNguoiDung === userType) &&
        (!normalizedKeyword ||
          user.taiKhoan.toLowerCase().includes(normalizedKeyword) ||
          user.hoTen.toLowerCase().includes(normalizedKeyword))
      ))
      .sort((first, second) =>
        first.taiKhoan.localeCompare(
          second.taiKhoan,
          'vi',
          { numeric: true, sensitivity: 'base' },
        ),
      )
  }, [keyword, userType, users])

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const visibleUsers = filteredUsers.slice(startIndex, startIndex + pageSize)

  const closeForm = () => {
    setIsModalOpen(false)
    setEditingUser(null)
  }

  const openForm = (user = null) => {
    setEditingUser(user)
    setIsModalOpen(true)
  }

  const handleSearch = (event) => {
    event.preventDefault()
    setKeyword(searchInput)
    setPage(1)
    setStatus('')
  }

  const handleSaveUser = (savedUser, originalAccount) => {
    if (originalAccount) {
      setUsers((currentUsers) => currentUsers.map(
        (user) => user.taiKhoan === originalAccount ? savedUser : user,
      ))
      setStatus('Đã cập nhật người dùng.')
    } else {
      setUsers((currentUsers) => [
        savedUser,
        ...currentUsers.filter((user) => user.taiKhoan !== savedUser.taiKhoan),
      ])
      setKeyword('')
      setSearchInput('')
      setUserType('')
      setStatus('Đã thêm người dùng.')
    }

    closeForm()
    setPage(1)
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Xóa người dùng "${user.taiKhoan}"?`)) return

    setDeletingAccount(user.taiKhoan)
    setActionError('')
    try {
      await usersApi.delete(user.taiKhoan)
      setUsers((currentUsers) => currentUsers.filter(
        (item) => item.taiKhoan !== user.taiKhoan,
      ))
      setStatus(`Đã xóa người dùng ${user.taiKhoan}.`)
    } catch (error) {
      setActionError(getApiErrorMessage(error))
    } finally {
      setDeletingAccount('')
    }
  }

  return (
    <div className="admin-course-management admin-users-management">
      <main className="admin-course-main">
        <header className="admin-course-page-head">
          <h1>Quản lý người dùng</h1>
        </header>

        {status && <p className="alert alert-success" role="status">{status}</p>}
        {actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}
        {loadError && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
            <span>{loadError}</span>
            <button
              className="btn btn-line btn-row"
              type="button"
              onClick={() => setRefreshKey((current) => current + 1)}
            >
              Thử lại
            </button>
          </div>
        )}

        <section className="admin-course-panel">
          <form className="row g-3 align-items-end" onSubmit={handleSearch}>
            <div className="col-lg-4 col-md-6">
              <label className="form-label" htmlFor="userKeyword">
                Tìm theo từ khóa (tài khoản, họ tên)
              </label>
              <input
                id="userKeyword"
                className="form-control"
                placeholder="Nhập từ khóa..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
            <div className="col-lg-2 col-md-3 col-6">
              <label className="form-label" htmlFor="userGroup">Nhóm</label>
              <input id="userGroup" className="form-control" value={group} disabled />
            </div>
            <div className="col-lg-2 col-md-3 col-6">
              <label className="form-label" htmlFor="userType">Loại người dùng</label>
              <select
                id="userType"
                className="form-select"
                value={userType}
                onChange={(event) => {
                  setUserType(event.target.value)
                  setPage(1)
                }}
              >
                <option value="">Tất cả</option>
                {userTypes.map((type) => (
                  <option key={type.code} value={type.code}>{type.name}</option>
                ))}
              </select>
            </div>
            <div className="col-auto">
              <button className="btn btn-line btn-tool" type="submit">Tìm kiếm</button>
            </div>
            <div className="col-auto ms-lg-auto">
              <button
                className="btn btn-ink btn-tool"
                type="button"
                disabled={isLoading || Boolean(loadError) || userTypes.length === 0}
                onClick={() => openForm()}
              >
                + Thêm người dùng
              </button>
            </div>
          </form>
        </section>

        <div className="admin-course-table-wrap">
          <table className="admin-course-table admin-users-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Tài khoản</th>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Loại người dùng</th>
                <th>Nhóm</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td className="admin-course-empty" colSpan="8">Đang tải người dùng...</td></tr>
              ) : loadError ? (
                <tr><td className="admin-course-empty" colSpan="8">Không thể tải danh sách.</td></tr>
              ) : visibleUsers.length ? visibleUsers.map((user, index) => (
                <tr key={user.taiKhoan}>
                  <td>{startIndex + index + 1}</td>
                  <td>{user.taiKhoan}</td>
                  <td>{user.hoTen}</td>
                  <td>{user.email}</td>
                  <td>{user.soDT}</td>
                  <td>{user.maLoaiNguoiDung}</td>
                  <td>{user.maNhom || group}</td>
                  <td>
                    <div className="admin-course-actions">
                      <button
                        className="btn btn-line btn-row"
                        type="button"
                        onClick={() => openForm(user)}
                      >
                        Sửa
                      </button>
                      <button
                        className="btn btn-line btn-row"
                        type="button"
                        disabled={deletingAccount === user.taiKhoan}
                        onClick={() => handleDelete(user)}
                      >
                        Xóa
                      </button>
                      <button
                        className="btn btn-line btn-row"
                        type="button"
                        onClick={() => setStatus(`Ghi danh cho: ${user.hoTen}`)}
                      >
                        Ghi danh
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td className="admin-course-empty" colSpan="8">
                    Không tìm thấy người dùng phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="d-flex justify-content-end align-items-center flex-wrap gap-2 mb-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Phân trang người dùng"
            className="admin-course-pagination"
          />
          <select
            name="pageSize"
            className="form-select admin-course-page-size"
            aria-label="Số dòng mỗi trang"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value))
              setPage(1)
            }}
          >
            {[5, 10, 15].map((size) => (
              <option key={size} value={size}>{size} / trang</option>
            ))}
          </select>
        </div>
      </main>

      {isModalOpen && (
        <CreateAndUpdate
          key={editingUser?.taiKhoan ?? 'new'}
          user={editingUser}
          existingUsers={users}
          userTypes={userTypes}
          group={group}
          onSave={handleSaveUser}
          onCancel={closeForm}
        />
      )}
    </div>
  )
}

export default UsersManagement
