import React from 'react'
import BrandIconFooter from './BrandIconFooter'
import FooterColumn1 from './FooterColumn1'
import MethodCart from './MethodCart'
import SocialMedia from './SocialMedia'
import '../css/component/Footer.css'

const data = {
  socialMedia: [
    { id: 1, name: 'Instagram', url: 'https://cdn.simpleicons.org/instagram/ffffff', link: 'https://www.instagram.com/' },
    { id: 2, name: 'Facebook', url: 'https://cdn.simpleicons.org/facebook/ffffff', link: 'https://www.facebook.com/' },
    { id: 3, name: 'GitHub', url: 'https://cdn.simpleicons.org/github/ffffff', link: '/' },
    { id: 4, name: 'TikTok', url: 'https://cdn.simpleicons.org/tiktok/ffffff', link: 'https://www.tiktok.com/' },
    { id: 5, name: 'YouTube', url: 'https://cdn.simpleicons.org/youtube/ffffff', link: 'https://www.youtube.com/' }
  ],
  methodcart: [
    { id: 1, name: 'VISA', url: 'https://cdn.simpleicons.org/visa', link: '/linkdemo' },
    { id: 2, name: 'Mastercard', url: 'https://cdn.simpleicons.org/mastercard', link: '/linkdemo' },
    { id: 3, name: 'PayPal', url: 'https://cdn.simpleicons.org/paypal', link: '/linkdemo' },
    { id: 4, name: 'Apple Pay', url: 'https://cdn.simpleicons.org/applepay/ffffff', link: '/linkdemo' },
    { id: 5, name: 'Google Pay', url: 'https://cdn.simpleicons.org/googlepay', link: '/linkdemo' }
  ],
  quickLink: [
    { id: 1, name: 'Khóa học', url: '/' },
    { id: 2, name: 'Khóa học mới', url: '/' },
    { id: 3, name: 'Chương trình học', url: '/' },
    { id: 4, name: 'Về chúng tôi', url: '/' },
    { id: 5, name: 'Blog', url: '/' },
    { id: 6, name: 'Liên hệ', url: '/' }
  ],
  customerCare: [
    { id: 1, name: 'Chính sách học tập', url: '/' },
    { id: 2, name: 'Chính sách hoàn tiền', url: '/' },
    { id: 3, name: 'Hướng dẫn học tập', url: '/' },
    { id: 4, name: 'Câu hỏi thường gặp', url: '/' },
    { id: 5, name: 'Điều khoản sử dụng', url: '/' },
    { id: 6, name: 'Chính sách bảo mật', url: '/' }
  ]
}

const Footer = () => {
  const renderColumn = (items) => items.map((item) => (
    <FooterColumn1 key={item.id} item={item} />
  ))

  const renderMethodCart = () => data.methodcart.map((item) => (
    <MethodCart key={item.id} item={item} />
  ))

  const renderSocialMedia = () => data.socialMedia.map((item) => (
    <SocialMedia key={item.id} item={item} />
  ))

  return (
    <footer className='reference-footer' style={{ background: '#0e1b1f', padding: '50px 0' }}>
      <div className='container'>
        <div className='row'>
          <div className='col-lg-3 col-12 footerLeft'>
            <div className='wrapper brand'>
              <a href='/' aria-label='TrendSol'>
                <BrandIconFooter />
              </a>
            </div>
            <p className='text-white d-none d-lg-block'>
              Hành trình của bạn, lựa chọn của bạn. Hãy theo đuổi đam mê, vững vàng vượt qua khó khăn và tiếp tục cố gắng hôm nay để cảm ơn chính mình vào ngày mai.
            </p>
            <div className='socal_media d-flex flex-wrap'>
              {renderSocialMedia()}
            </div>
          </div>
          <div className='col-lg-3 col-12 footerSecond'>
            <div className='wrapper quickLinks'>
              <h4 className='text-white'>Liên kết nhanh</h4>
            </div>
            {renderColumn(data.quickLink)}
          </div>
          <div className='col-lg-3 col-12 footer-third'>
            <div className='wrapper customerCare'>
              <h4 className='text-white'>Hỗ trợ học viên</h4>
            </div>
            {renderColumn(data.customerCare)}
          </div>
          <div className='col-lg-3 col-12 footer-final'>
            <div className='wrapper newsletter'>
              <h4 className='text-white'>Bản tin</h4>
            </div>
            <form style={{ position: 'relative' }}>
              <input
                type='email'
                name='email'
                placeholder='Nhập địa chỉ email'
                required
                style={{ borderRadius: '8px' }}
                className='w-100 p-3 border-0'
              />
              <button
                type='submit'
                aria-label='Đăng ký'
                className='border-0'
                style={{
                  background: '#f55f8d',
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '40px',
                  height: '40px',
                  borderRadius: '6px'
                }}
              >
                <i className='fa-solid fa-arrow-right'></i>
              </button>
            </form>
            <p className='text-white text-decoration-none d-none d-lg-block'>
              Đăng ký để nhận thông tin khóa học và ưu đãi mới nhất.
            </p>
            <div className='method_cart d-flex flex-wrap'>
              {renderMethodCart()}
            </div>
          </div>
          <div className='footer-copyright'>
            <hr className='border-white opacity-25' />
            <div className='row text-white'>
              <div className='col-lg-6' style={{ color: '#fff' }}>
                © 2026 TrendSol. Bảo lưu mọi quyền.
              </div>
              <div className='col-lg-6 text-end d-none d-lg-block'>
                <span>Học tập</span>
                <span className='p-3'>/</span>
                <span>Phát triển</span>
                <span className='p-3'>/</span>
                <span>Thành công</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
