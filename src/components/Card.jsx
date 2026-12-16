import { NavLink } from 'react-router-dom'
import '../css/component/Card.css'

const Card = (props) => {
  let { course } = props

  const renderData = () => (
    <NavLink
      to={`/course/detail?tenKhoaHoc=${encodeURIComponent(course.tenKhoaHoc)}`}
      className='card course-info-card'
      aria-label={`Xem chi tiết khóa học ${course.tenKhoaHoc}`}
    >
      <div className='course-info-card__image-wrapper'>
        <img
          src={course.hinhAnh}
          className='card-img-top course-info-card__image'
          alt={course.tenKhoaHoc}
        />
      </div>

      <div className='card-body course-info-card__body'>
        <div className='course-info-card__instructor'>
          <div className='feature-user'>
            <i className='fa-solid fa-user'></i>
          </div>
          <h4 className='kicker_desk course-info-card__instructor-name'>
            {course.nguoiTao?.hoTen}
          </h4>
        </div>
        <h5 className='card-title title_desk'>{course.tenKhoaHoc}</h5>
        {course.moTa && <p className='card-text content_desk'>{course.moTa}</p>}
        <ul className='course-info-card__metrics'>
          <li>
            <i className='fa-solid fa-eye'></i>
            <span className='kicker_desk course-info-card__metric-value'>
              {' '}{course.luotXem ?? 0} lượt xem
            </span>
          </li>
          <li>
            <i className='fa-solid fa-user-graduate'></i>
            <span className='kicker_desk course-info-card__metric-value'>
              {course.soLuongHocVien ?? 0} học viên
            </span>
          </li>
          <li>
            <i className='fa-solid fa-star'></i>
            <span className='kicker_desk course-info-card__metric-value'>
              {course.danhGia ?? 0}
            </span>
          </li>
        </ul>
      </div>
    </NavLink>
  )

  return renderData()
}

export default Card
