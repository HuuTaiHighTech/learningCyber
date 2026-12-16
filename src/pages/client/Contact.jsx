import { useState } from 'react'

const Contact = () => {
  const [activeBranch, setActiveBranch] = useState(0)

  const branches = [
    {
      name: 'TrendSol - Chi nhánh 1',
      address: '123 Broadway, New York, NY 10006',
      image: '/img/DA.png',
      map: 'https://www.google.com/maps?q=123%20Broadway%20New%20York%20NY%2010006&output=embed'
    },
    {
      name: 'TrendSol - Chi nhánh 2',
      address: '456 Fifth Avenue, New York, NY 10018',
      image: '/img/DA.png',
      map: 'https://www.google.com/maps?q=456%20Fifth%20Avenue%20New%20York%20NY%2010018&output=embed'
    },
    {
      name: 'TrendSol - Chi nhánh 3',
      address: '789 Lexington Avenue, New York, NY 10065',
      image: '/img/DA.png',
      map: 'https://www.google.com/maps?q=789%20Lexington%20Avenue%20New%20York%20NY%2010065&output=embed'
    }
  ]

  return (
    <>
      <section className='contact-section'>
        <div className='container'>
          <div className='row'>
          <div className='col-lg-6 col-12'>
            <div className='info-contact'>
              <h2 className='title_desk'>Thông tin liên hệ</h2>
              <ul>
                <li>
                  <i className="fa-solid fa-phone"></i>
                  <span className='content_desk'>01232219349</span>
                </li>
                <li>
                  <i className="fa-solid fa-location-pin"></i>
                  <span className='content_desk'>123 Broadway, New York, NY 10006, United States</span>
                </li>
                <li>
                  <i className="fa-solid fa-envelope"></i>
                  <span className='content_desk'>support@trendsol.com</span>
                </li>
                
              </ul>
            </div>
            <div className='video'>
              <div className='wrapper'>
                <iframe
                  src='https://dummyimage.com/820x410/000/fff'
                  title='Video giới thiệu'
                  style={{ width: '100%', aspectRatio: '16 / 9', border: 0, borderRadius: '12px' }}
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
          <div className='col-lg-6 col-12'>
            <form className='input-contact'>
              <div className='form-row'>
                <div className='form-group input-with-icon'>
                  <input
                    id='fullName'
                    name='fullName'
                    type='text'
                    placeholder='Nhập họ và tên'
                    required
                  />
                  <i className='fa-solid fa-user input-icon'></i>
                </div>

                <div className='form-group input-with-icon'>
                  <input
                    id='phone'
                    name='phone'
                    type='tel'
                    placeholder='Nhập số điện thoại'
                    required
                  />
                  <i className='fa-solid fa-phone input-icon'></i>
                </div>
              </div>

              <div className='form-group input-with-icon'>
                <input
                  id='email'
                  name='email'
                  type='email'
                  placeholder='Nhập email'
                  required
                />
                <i className='fa-solid fa-envelope input-icon'></i>
              </div>

              <div className='form-group'>
                <select id='customerNeed' name='customerNeed' required defaultValue=''>
                  <option value='' disabled>Chọn nhu cầu</option>
                  <option value='online'>Online</option>
                  <option value='offline'>Offline</option>
                  <option value='hybrid'>Hybrid</option>
                </select>
              </div>

              <div className='form-group'>
                <textarea
                  id='message'
                  name='message'
                  rows='5'
                  placeholder='Nhập lời nhắn khác'
                ></textarea>
              </div>

              <button type='submit' className='contact-submit'>Gửi thông tin</button>
            </form>
          </div>
          <div className='col-lg-6 col-12'>
            <h2 className='title_desk'>Quy trình đăng ký khóa học</h2>
            <div className='wrapper'>
              <img src='/img/procedure.png' alt='Quy trình' />
            </div>
          </div>
          <div className='col-lg-6 col-12'>
            <h2 className='title_desk'>Các chi nhánh của TrendSol</h2>
          </div>
          <div className='branch-section row'>
            <div className='col-lg-8 col-12'>
              <iframe
                className='branch-map'
                src={branches[activeBranch].map}
                title={`Bản đồ ${branches[activeBranch].name}`}
                loading='lazy'
                allowFullScreen
              ></iframe>
            </div>
            <div className='col-lg-4 col-12'>
              <div className='branch-card-list'>
                {branches.map((branch, index) => (
                  <div className='branch-card-wrapper' key={branch.name}>
                    <button
                      type='button'
                      className={`branch-card ${activeBranch === index ? 'active' : ''}`}
                      onClick={() => setActiveBranch(index)}
                    >
                      <img
                        className='branch-card-image'
                        src={branch.image}
                        alt={branch.name}
                      />
                      <span className='branch-card-content'>
                        <strong>{branch.name}</strong>
                        <span>{branch.address}</span>
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>
    </>
  )
}

export default Contact
