# Báo cáo tổng quát công việc Frontend - Dự án Learning (TrendSol)

**Phạm vi báo cáo:** Source code thư mục `learningCyber`  
**Ngày lập báo cáo:** 17/12/2026  
**Vai trò hệ thống:** Học viên và Giáo vụ/Admin

## 1. Tổng quan dự án

Dự án là ứng dụng e-learning phía trình duyệt cho phép người dùng xem khóa học, đăng ký tài khoản, đăng nhập, ghi danh khóa học, quản lý thông tin cá nhân và cung cấp khu vực quản trị cho tài khoản loại `GV`.

Ứng dụng được xây dựng bằng React và Vite. React Router phân tách trải nghiệm khách hàng và quản trị; Axios thực hiện gọi API và tự động đính kèm access token, mã nhóm và token Cybersoft trong header; Formik và Yup/Validate nội bộ hỗ trợ kiểm tra dữ liệu biểu mẫu.

## 2. Công nghệ và hạ tầng FE

| Nhóm         | Công nghệ                        | Vai trò                                        |
| ------------ | -------------------------------- | ---------------------------------------------- |
| Framework/UI | React 19, JSX                    | Xây dựng component và trạng thái giao diện     |
| Routing      | React Router DOM 7               | Điều hướng trang, route lồng, bảo vệ route     |
| Build tool   | Vite 8                           | Chạy môi trường phát triển và build production |
| HTTP client  | Axios                            | Gọi REST API, timeout và interceptor           |
| Form         | Formik                           | Quản lý form đăng nhập/đăng ký                 |
| Validation   | Yup và lớp `Validate` nội bộ     | Kiểm tra dữ liệu người dùng                    |
| Lưu phiên    | `localStorage`, `sessionStorage` | Lưu token, mã nhóm và thông tin người dùng     |
| CSS          | Bootstrap/Custom CSS             | Grid, component, responsive và giao diện admin |

## 3. Kết quả thống kê khối lượng công việc FE

| Loại công việc                | Số lượng | Ghi chú                                                                           |
| ----------------------------- | -------: | --------------------------------------------------------------------------------- |
| Phân trang giao diện          |       11 | Bao gồm 7 trang/trạng thái client, 4 trang admin và 403                           |
| Trang dành cho khách/học viên |        7 | Home, giới thiệu, liên hệ, đăng nhập/đăng ký, danh sách khóa học, chi tiết, hồ sơ |
| Trang dành cho quản trị       |        4 | Khóa học, ghi danh theo khóa học, người dùng, ghi danh theo học viên              |
| Tính năng nghiệp vụ chính     |       15 | Xác thực, khóa học, ghi danh, quản lý tài khoản                                   |
| Chức năng CRUD                |   2 nhóm | Quản lý khóa học và quản lý người dùng                                            |
| Tác vụ ghi danh               |        6 | Ghi danh, hủy, xem chờ duyệt, xác thực và các luồng theo khóa học/học viên        |

## 4. Thống kê công việc theo trang

### 4.1. Khu vực khách hàng/học viên

| STT | Trang              | Route                           | Công việc FE đã thực hiện                                                                                     | Quy trình nghiệp vụ                                                                                             |
| --- | ------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1   | Trang chủ          | `/`                             | Header/submenu, banner, danh sách khóa học nổi bật, tầm nhìn/sứ mệnh, CTA, responsive                         | Người truy cập xem thông tin thương hiệu và nội dung đào tạo; có thể chuyển sang đăng ký hoặc khám phá khóa học |
| 2   | Giới thiệu         | `/introduce`                    | Trình bày banner nội dung giới thiệu TrendSol                                                                 | Người truy cập xem thông tin giới thiệu nền tảng                                                                |
| 3   | Liên hệ            | `/contact`                      | Thông tin liên hệ, form nhu cầu, quy trình đăng ký, bản đồ chi nhánh, đổi chi nhánh                           | Người dùng xem kênh hỗ trợ, chọn chi nhánh và nhập thông tin liên hệ                                            |
| 4   | Đăng nhập          | `/sign-in`                      | Form tài khoản/mật khẩu, validation, gọi API đăng nhập, lưu phiên                                             | Nhập thông tin → xác thực API → lưu token và hồ sơ → chuyển sang trang cá nhân                                  |
| 5   | Đăng ký            | `/sign-up`                      | Form họ tên, số điện thoại, email, tài khoản, mật khẩu; kiểm tra độ mạnh và chuyển chế độ                     | Nhập thông tin → validation → gọi API đăng ký → nhận trạng thái thành công/thất bại                             |
| 6   | Danh sách khóa học | `/course`                       | Phân trang, danh mục, breadcrumb, thẻ khóa học, loading/error                                                 | Tài khoản đăng nhập → tải khóa học theo mã nhóm → lọc danh mục/phân trang → chọn khóa học                       |
| 7   | Chi tiết khóa học  | `/course/detail?tenKhoaHoc=...` | Tải chi tiết theo tên khóa học, hiển thị mô tả/giảng viên/lượt xem/học viên, ghi danh                         | Chọn khóa học → xem chi tiết → xác nhận ghi danh bằng tài khoản hiện tại                                        |
| 8   | Trang cá nhân      | `/profile`                      | Tải hồ sơ, cập nhật form cục bộ, tìm khóa học đã ghi danh, hủy ghi danh, đăng xuất, truy cập khu vực quản trị | Tải hồ sơ → xem/sửa biểu mẫu → tìm/hủy khóa học → đăng xuất; tài khoản GV có nút quản lý                        |
| 9   | Không có quyền     | `/403`                          | Hiển thị thông báo truy cập bị từ chối                                                                        | Người dùng không có vai trò GV truy cập khu vực admin → chuyển về trang 403                                     |

### 4.2. Khu vực quản trị

| STT | Trang                  | Route                     | Công việc FE đã thực hiện                                                                                 | Quy trình nghiệp vụ                                                                          |
| --- | ---------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 1   | Quản lý khóa học       | `/admin/courses`          | Danh sách, tìm kiếm, lọc danh mục, phân trang, sắp xếp, thêm/sửa/xóa, upload ảnh                          | Giáo vụ tải danh sách → lọc/tìm → thêm/cập nhật hoặc xóa khóa học → làm mới dữ liệu          |
| 2   | Ghi danh theo khóa học | `/admin/enrollments`      | Chọn khóa học, tìm kiếm khóa học/học viên, xem chờ duyệt/đã ghi danh/chưa ghi danh, ghi danh/xác thực/hủy | Chọn khóa học → xem ba nhóm học viên → ghi danh trực tiếp hoặc duyệt/hủy yêu cầu             |
| 3   | Quản lý người dùng     | `/admin/users`            | Danh sách, tìm kiếm, lọc loại người dùng, phân trang, thêm/sửa/xóa bằng modal                             | Giáo vụ tải người dùng → tìm/lọc → tạo/cập nhật/xóa tài khoản                                |
| 4   | Ghi danh theo học viên | `/admin/enrollment-users` | Tìm/suggest người dùng, tải ba trạng thái khóa học                                                        | Chọn học viên → xem khóa học chưa ghi danh/chờ duyệt/đã duyệt → thực hiện thao tác tương ứng |

## 5. Thống kê công việc theo tính năng

### A. Hệ thống xác thực và phân quyền

1. **Đăng nhập**
   - Thu thập tài khoản/mật khẩu.
   - Kiểm tra dữ liệu bằng validation.
   - Gọi `/api/QuanLyNguoiDung/DangNhap`.
   - Lưu `accessToken`, thông tin người dùng và mã nhóm.
   - Chuyển người dùng sang trang cá nhân.

2. **Đăng ký**
   - Thu thập họ tên, số điện thoại, email, tài khoản và mật khẩu.
   - Gán mã nhóm mặc định `GP02`.
   - Gọi `/api/QuanLyNguoiDung/DangKy`.
   - Hiển thị thông báo kết quả.

3. **Bảo vệ route**
   - Kiểm tra access token trước khi vào route yêu cầu đăng nhập.
   - Chuyển về `/sign-in` nếu chưa đăng nhập.
   - Kiểm tra `maLoaiNguoiDung === "GV"` khi truy cập `/admin`.
   - Chuyển về `/403` nếu thiếu quyền.

4. **Đăng xuất**
   - Xóa token, mã nhóm và thông tin phiên.
   - Điều hướng về trang chủ.

### B. Quản lý khóa học phía học viên

1. **Hiển thị danh sách khóa học**
   - Tải danh sách theo mã nhóm.
   - Phân trang theo 10 khóa học/trang.
   - Đồng bộ số trang lên query string `?page=`.

2. **Lọc theo danh mục**
   - Tải danh mục khóa học.
   - Gọi danh sách khóa học theo `maDanhMuc`.
   - Cập nhật trạng thái nút danh mục đang chọn.

3. **Xem chi tiết khóa học**
   - Tìm khóa học theo tên trên URL.
   - Hiển thị ảnh, mô tả, lượt xem, số học viên, giảng viên và ngày tạo.

4. **Đăng ký khóa học**
   - Bước 1: Đọc mã khóa học đang xem.
   - Bước 2: Đọc tài khoản người đăng nhập.
   - Bước 3: Gọi API ghi danh.
   - Bước 4: Hiển thị kết quả thành công/thất bại.

### C. Quản lý trang cá nhân

1. Tải thông tin người dùng bằng `ThongTinNguoiDung`.
2. Lưu hồ sơ vào session storage để trang tiếp tục hoạt động.
3. Hiển thị các khóa học đã ghi danh.
4. Tìm khóa học trong danh sách cá nhân.
5. Hủy ghi danh bằng API `HuyGhiDanh`.
6. Hiển thị trạng thái lưu, lỗi và kết quả thao tác.
7. Cho phép tài khoản GV chuyển sang khu vực quản trị.

**Lưu ý:** Dữ liệu chỉnh sửa hồ sơ hiện được lưu trong session storage; phần đổi mật khẩu được giao diện nhận diện nhưng chưa truyền API cập nhật hồ sơ.

### D. Quản lý khóa học phía admin

1. **Danh sách**
   - Tải khóa học theo nhóm admin.
   - Hiển thị tải dữ liệu, lỗi tải và nút thử lại.

2. **Tìm kiếm**
   - Tìm theo tên khóa học và đặt lại trang về trang 1.

3. **Lọc danh mục**
   - Tải khóa học theo danh mục hoặc hiển thị toàn bộ.

4. **Sắp xếp và phân trang**
   - Sắp xếp khóa học theo ngày tạo giảm dần.
   - Chia danh sách theo kích thước trang người dùng chọn.

5. **Thêm khóa học**
   - Nhập mã khóa học, bí danh, tên, mô tả, danh mục, người tạo, nhóm, lượt xem, ngày tạo.
   - Kiểm tra trùng mã khóa học.
   - Hỗ trợ thêm có/không upload ảnh.

6. **Cập nhật khóa học**
   - Nạp dữ liệu khóa học đang sửa.
   - Cho phép thay đổi thông tin và ảnh.
   - Gọi API cập nhật upload hoặc không upload tùy tình huống.

7. **Xóa khóa học**
   - Hiện xác nhận.
   - Gọi API xóa.
   - Làm mới danh sách và thông báo trạng thái.

### E. Quản lý người dùng phía admin

1. Tải danh sách người dùng và danh sách loại người dùng.
2. Tìm theo tài khoản/họ tên.
3. Lọc theo loại người dùng.
4. Sắp xếp tài khoản theo thứ tự tự nhiên.
5. Thêm người dùng bằng modal.
6. Cập nhật người dùng; nếu không nhập mật khẩu thì không gửi trường mật khẩu.
7. Kiểm tra trùng tài khoản.
8. Xóa người dùng sau xác nhận.

### F. Ghi danh và xét duyệt

**Luồng theo khóa học:**

1. Giáo vụ chọn khóa học.
2. Hệ thống tải ba danh sách:
   - Học viên chờ xét duyệt.
   - Học viên đã ghi danh.
   - Học viên chưa ghi danh.
3. Giáo vụ có thể ghi danh học viên trực tiếp.
4. Với yêu cầu chờ duyệt:
   - Xác thực → gọi `GhiDanhKhoaHoc`.
   - Hủy → gọi `HuyGhiDanh`.
5. Với học viên đã ghi danh:
   - Chọn hủy ghi danh → xác nhận → gọi `HuyGhiDanh`.
6. Làm mới danh sách và hiển thị toast.

**Luồng theo học viên:**

1. Tìm người dùng theo tài khoản hoặc họ tên.
2. Chọn người dùng.
3. Tải khóa học chưa ghi danh, chờ xét duyệt và đã xét duyệt.
4. Hiển thị từng trạng thái để chuyển sang thao tác ghi danh/xác thực/hủy.

**Lưu ý:** Module ghi danh theo học viên hiện còn giữ dữ liệu mẫu seed và thực hiện chuyển trạng thái trên giao diện; chưa thấy luồng gọi API hoàn chỉnh cho mọi nút trong trang này.

## 6. Luồng nghiệp vụ tổng thể

```text
Người truy cập
  -> Trang chủ / Giới thiệu / Liên hệ
  -> Đăng ký tài khoản
  -> Đăng nhập
  -> Lưu accessToken + hồ sơ + mã nhóm
  -> Vào danh sách khóa học
  -> Lọc/tìm khóa học
  -> Xem chi tiết
  -> Gửi yêu cầu ghi danh
  -> Quản lý khóa học trong Trang cá nhân
  -> Hủy ghi danh hoặc đăng xuất
```

```text
Tài khoản GV
  -> Đăng nhập
  -> Vào /admin
  -> Quản lý khóa học
     -> Thêm / sửa / upload ảnh / xóa
  -> Quản lý người dùng
     -> Thêm / sửa / xóa
  -> Ghi danh theo khóa học
     -> Ghi danh / xác thực / hủy
  -> Ghi danh theo học viên
     -> Tìm học viên / xem trạng thái / thao tác
```

## 7. Danh sách endpoint REST đang sử dụng

| Nhóm                 | Endpoint                                                                                                                                                                                           |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Xác thực             | `POST /api/QuanLyNguoiDung/DangNhap`, `POST /api/QuanLyNguoiDung/DangKy`                                                                                                                           |
| Thông tin người dùng | `POST /api/QuanLyNguoiDung/ThongTinNguoiDung`, `POST /api/QuanLyNguoiDung/ThongTinTaiKhoan`                                                                                                        |
| Người dùng           | `LayDanhSachNguoiDung`, `TimKiemNguoiDung`, `LayDanhSachLoaiNguoiDung`, `ThemNguoiDung`, `CapNhatThongTinNguoiDung`, `XoaNguoiDung`                                                                |
| Khóa học             | `LayDanhSachKhoaHoc`, `LayDanhSachKhoaHoc_PhanTrang`, `LayDanhMucKhoaHoc`, `LayKhoaHocTheoDanhMuc`, `ThemKhoaHoc`, `ThemKhoaHocUploadHinh`, `CapNhatKhoaHoc`, `CapNhatKhoaHocUpload`, `XoaKhoaHoc` |
| Ghi danh             | `DangKyKhoaHoc`, `GhiDanhKhoaHoc`, `HuyGhiDanh`                                                                                                                                                    |
| Danh sách ghi danh   | `LayDanhSachHocVienChoXetDuyet`, `LayDanhSachHocVienKhoaHoc`, `LayDanhSachNguoiDungChuaGhiDanh`, `LayDanhSachKhoaHocChuaGhiDanh`, `LayDanhSachKhoaHocChoXetDuyet`, `LayDanhSachKhoaHocDaXetDuyet`  |

## 8. Các tính năng/xử lý nền đã có

- Axios interceptor tự động thêm `Authorization`, `tokenCybersoft` và `maNhom`.
- Timeout API 20 giây.
- Hủy request bằng `AbortController` khi component bị unmount hoặc thay đổi điều kiện.
- Loading state, success state, error state và toast.
- Xác nhận bằng dialog trước thao tác xóa/hủy ghi danh.
- Kiểm tra dữ liệu đầu vào phía FE.
- Hiển thị fallback ảnh khi khóa học chưa có ảnh.
- Responsive bằng Bootstrap và CSS riêng.
- Menu di động.
- Breadcrumb và pagination.

## 9. Khoảng trống và đề xuất hoàn thiện

| Phạm vi                        | Tình trạng quan sát                              | Đề xuất                                                         |
| ------------------------------ | ------------------------------------------------ | --------------------------------------------------------------- |
| Form liên hệ                   | Chưa có submit handler/API                       | Kết nối API hoặc dịch vụ gửi mail; thêm validation và thông báo |
| Thanh tìm kiếm khóa học client | Chưa bắt sự kiện tìm kiếm                        | Thêm state, gọi API tìm kiếm hoặc lọc trong danh sách           |
| Cập nhật hồ sơ                 | Chưa thấy API cập nhật; đang lưu session storage | Kết nối API `CapNhatThongTinNguoiDung`                          |
| Đổi mật khẩu                   | Nút/field có thể xuất hiện nhưng chưa lưu API    | Gộp vào luồng cập nhật hoặc API đổi mật khẩu                    |
| Ghi danh theo học viên         | Có dữ liệu seed và chuyển state nội bộ           | Chuyển toàn bộ sang API và làm mới ba danh sách sau thao tác    |
| Trang chủ                      | Một số khóa học/ảnh đang dùng dữ liệu giả        | Thay bằng dữ liệu API thật                                      |
| Route 403                      | Có trang thông báo                               | Cần test lại các trường hợp redirect/refresh                    |
| Truy cập admin                 | Phụ thuộc `maLoaiNguoiDung === "GV"`             | Cần thống nhất danh sách quyền/role với backend                 |
| Giới hạn lỗi API               | Một số trang chỉ hiển thị `error.message`        | Chuẩn hóa thông báo và retry theo cùng convention               |

## 10. Phân loại mức hoàn thiện

| Nhóm                         | Mức hiện tại    | Nhận xét                                                        |
| ---------------------------- | --------------- | --------------------------------------------------------------- |
| Khung ứng dụng và điều hướng | Cao             | Route, layout client/admin, route guard đã có                   |
| Đăng nhập/đăng ký            | Cao             | Kết nối API và lưu phiên                                        |
| Danh sách/chi tiết khóa học  | Cao             | Kết nối API, danh mục và phân trang                             |
| Ghi danh theo khóa học       | Cao             | API đầy đủ cho danh sách và thao tác                            |
| Quản lý khóa học admin       | Cao             | CRUD và upload ảnh                                              |
| Quản lý người dùng admin     | Cao             | CRUD, tìm kiếm, lọc                                             |
| Trang cá nhân                | Trung bình-khá  | Tải/hủy ghi danh có API, cập nhật hồ sơ còn local               |
| Ghi danh theo học viên       | Trung bình      | Có API tải danh sách, thao tác chuyển trạng thái cần hoàn thiện |
| Liên hệ                      | Trung bình-thấp | Giao diện hoàn chỉnh nhưng submit chưa xử lý                    |

## 11. Kết luận

Frontend Learning đã hoàn thành phần lớn khung ứng dụng e-learning: xác thực, phân quyền, xem khóa học, ghi danh, quản lý khóa học, quản lý người dùng và một phần quản trị ghi danh. Nổi bật nhất là hai module CRUD admin và luồng ghi danh theo khóa học. Phần cần ưu tiên tiếp theo là hoàn thiện form liên hệ, tìm kiếm khóa học ở trang client, cập nhật hồ sơ/mật khẩu và chuyển toàn bộ trang ghi danh theo học viên sang API thực.
