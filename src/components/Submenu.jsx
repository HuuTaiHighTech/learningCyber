import React from 'react'

const Submenu = () => {
  const submenuItems = [
    'Nền tảng TrendSol',
    'Tầm nhìn - sứ mệnh',
    'Giá trị cốt lõi',
    'Khóa học',
    'Tại sao chọn chúng tôi',
    'Cảm nghĩ học viên',
    'FAQ',
    'Liên hệ tư vấn'
  ]

  return (
    <nav className='submenu'>
      <ul>
        {submenuItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </nav>
  )
}

export default Submenu
