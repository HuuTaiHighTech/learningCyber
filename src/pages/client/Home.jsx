import { useEffect, useState } from 'react'
import CTA from '../../components/CTA'
import Card from '../../components/Card'
import Submenu from '../../components/Submenu'

const Home = () => {
    const [isMobile, setIsMobile] = useState(false)
    const hotCourses = [
        {
            maKhoaHoc: '1',
            hinhAnh: 'https://dummyimage.com/288x180/000/fff',
            nguoiTao: { hoTen: 'Nguyễn Hữu Tài' },
            tenKhoaHoc: 'Khóa học Data Science',
            luotXem: 12,
            soLuongHocVien: 200,
            danhGia: 4.8
        },
        {
            maKhoaHoc: '2',
            hinhAnh: 'https://dummyimage.com/288x180/000/fff',
            nguoiTao: { hoTen: 'Nguyễn Hữu Tài' },
            tenKhoaHoc: 'Khóa học Python',
            luotXem: 16,
            soLuongHocVien: 180,
            danhGia: 4.9
        },
        {
            maKhoaHoc: '3',
            hinhAnh: 'https://dummyimage.com/288x180/000/fff',
            nguoiTao: { hoTen: 'Nguyễn Hữu Tài' },
            tenKhoaHoc: 'Khóa học AI Automation',
            luotXem: 10,
            soLuongHocVien: 150,
            danhGia: 4.7
        }
    ]

    useEffect(() => {
        const mobileQuery = window.matchMedia('(max-width: 991.98px)')
        const updateMobileState = () => setIsMobile(mobileQuery.matches)

        updateMobileState()
        mobileQuery.addEventListener('change', updateMobileState)

        return () => mobileQuery.removeEventListener('change', updateMobileState)
    }, [])

    return (
        <>
            <Submenu />
            <div className='container' style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
                <section className='hero-banner'>
                    <div className='row' style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '40px 0' }}>
                        <div className='col-lg-6 col-12' style={{ display: 'flex', justifyContent: 'flex-start' }}>
                            <div className='content-left' style={{ display: 'flex', flexDirection: 'column', gap: '32px', justifyContent: 'center', height: '100%' }}>
                                <div style={{ gap: '16px' }}>
                                    <h1>NÂNG TẦM KỸ NĂNG
                                        THEO XU THẾ TẠI TRENSOL</h1>
                                    <p>
                                        Tích hợp việc học Python, SQL, AI & Automation vào lộ trình phát triển chuyên nghiệp của bạn với phương pháp đào tạo đổi mới, tập trung vào ứng dụng thực tiễn.
                                    </p>
                                </div>
                                <CTA className='hero-cta' />
                            </div>
                        </div>
                        <div className='col-lg-6 col-12' style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <div className='wrapper' style={{ width: '100%', marginLeft: 'auto', borderRadius: '8px', overflow: 'hidden' }}>
                                <img src='https://dummyimage.com/486x486/000/fff' alt='Hero Image' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            </div>
                        </div>
                    </div>
                </section>
                <section className='courses-featured'>
                    <div className='row'>
                        <div className='col-12'>
                            <div className='content-title' style={{ width: '100%' }}>
                                <h2 style={{ maxWidth: '800px' }}>Một loạt khóa học đột phá sẽ ra mắt <br />khám phá đầu tiên tại đây</h2>
                            </div>
                        </div>
                        <div className='content-left col-6'>
                            <div className='wrapper' style={{ width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
                                <img src='https://dummyimage.com/486x486/000/fff' alt='Course Image' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            </div>
                        </div>
                        <div className='content-right col-6' style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div className='course-items' style={{ backgroundColor: '#0FC8A9', padding: '20px 20px 20px 32px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px', height: '486px', overflow: 'hidden' }}>
                                <ul style={{ display: 'flex', gap: '8px' }}>
                                    <li style={{ backgroundColor: '#B7FF00', borderRadius: '8px', cursor: 'pointer', alignSelf: 'flex-start', padding: '8px 16px' }}>Data</li>
                                    <li style={{ backgroundColor: '#B7FF00', borderRadius: '8px', cursor: 'pointer', alignSelf: 'flex-start', padding: '8px 16px' }}>English</li>
                                    <li style={{ backgroundColor: '#B7FF00', borderRadius: '8px', cursor: 'pointer', alignSelf: 'flex-start', padding: '8px 16px' }}>AI</li>
                                </ul>
                                <div className='course-list' style={{ flex: '1', minHeight: '0' }}>
                                    <ul className='course-scrollbar' style={{ display: 'flex', flexDirection: 'column', gap: '8px', height: '100%', overflowY: 'auto', paddingRight: '8px' }}>
                                        <li className='course-item' style={{ display: 'flex', gap: '16px', borderRadius: '8px' }}>
                                            <div className='wrapper' style={{ borderRadius: '8px', overflow: 'hidden' }}>
                                                <img src='https://dummyimage.com/180x180/000/fff' alt='Course Image' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                            </div>
                                            <div className='content-left' style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    <h4>Khóa học data science</h4>
                                                    <ul className='course-instructor' style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Giảng viên phụ trách</span>
                                                        </li>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Hình thức online</span>
                                                        </li>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Thời gian</span>
                                                        </li>
                                                    </ul>
                                                </div>

                                                <CTA style={{ alignSelf: 'flex-start', fontSize: '14px' }} />
                                            </div>

                                        </li>
                                        <li className='course-item' style={{ display: 'flex', gap: '16px', borderRadius: '8px' }}>
                                            <div className='wrapper' style={{ borderRadius: '8px', overflow: 'hidden' }}>
                                                <img src='https://dummyimage.com/180x180/000/fff' alt='Course Image' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                            </div>
                                            <div className='content-left' style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    <h4>Khóa học data science</h4>
                                                    <ul className='course-instructor' style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Giảng viên phụ trách</span>
                                                        </li>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Hình thức online</span>
                                                        </li>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Thời gian</span>
                                                        </li>
                                                    </ul>
                                                </div>

                                                <CTA style={{ alignSelf: 'flex-start', fontSize: '14px' }} />
                                            </div>

                                        </li>
                                        <li className='course-item' style={{ display: 'flex', gap: '16px', borderRadius: '8px' }}>
                                            <div className='wrapper' style={{ borderRadius: '8px', overflow: 'hidden' }}>
                                                <img src='https://dummyimage.com/180x180/000/fff' alt='Course Image' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                            </div>
                                            <div className='content-left' style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    <h4>Khóa học data science</h4>
                                                    <ul className='course-instructor' style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Giảng viên phụ trách</span>
                                                        </li>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Hình thức online</span>
                                                        </li>
                                                        <li>
                                                            <i className="fa-circle" style={{ height: '8px', width: '8px', backgroundColor: '#B7FF00', borderRadius: '50%', display: 'inline-block', marginRight: '8px' }}></i>
                                                            <span>Thời gian</span>
                                                        </li>
                                                    </ul>
                                                </div>

                                                <CTA style={{ alignSelf: 'flex-start', fontSize: '14px' }} />
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <CTA className='courses-featured-cta' />
                        </div>
                    </div>
                </section>
                <section className='vision-mission'>
                    <div className='row'>
                        <div className='col-12'>
                            <div className='vision-mission-vision'>
                                <div className='row' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className='col-lg-6 col-12'>
                                        <div className='content-left'>
                                            <h2>Tầm nhìn</h2>
                                            <p>
                                                Trở thành nền tảng đào tạo trực tuyến/ trực tiếp hàng đầu, giúp học viên thành thạo về phân tích dữ liệu (sử dụng BI tool Python, SQL...), AI Agent và Tự động hóa quy trình thông qua kiến thức cập nhật.
                                            </p>
                                        </div>
                                    </div>
                                    <div className='col-lg-6 col-12'>
                                        <div className='content-right' style={{ display: 'flex', justifyContent: 'end' }}>
                                            <div className='wrapper vision-mission-image' style={{ borderRadius: '8px', overflow: 'hidden' }}>
                                                <img src='https://dummyimage.com/510x430/000/fff' alt='Vision' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className='col-12'>
                            <div className='vision-mission-mission'>
                                <div className='row' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className='col-lg-6 col-12'>
                                        <div className='content-left' style={{ display: 'flex', justifyContent: 'start' }}>
                                            <div className='wrapper vision-mission-image' style={{ borderRadius: '8px', overflow: 'hidden' }}>
                                                <img src='https://dummyimage.com/510x430/000/fff' alt='mission' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-6 col-12'>
                                        <div className='content-right'>
                                            <h2>Sứ mệnh</h2>
                                            <p>
                                                Trở thành nền tảng đào tạo trực tuyến/ trực tiếp hàng đầu, giúp học viên thành thạo về phân tích dữ liệu (sử dụng BI tool Python, SQL...), AI Agent và Tự động hóa quy trình thông qua kiến thức cập nhật.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                </section>
                <section className='core-values-section'>
                    <div className='row'>
                        <div className='col-lg-6 col-12 core-values-gallery' style={{ display: 'flex', alignItems: 'center' }}>
                            <div className='content-left'>
                                <div className='core-values-gallery-layout'>
                                    <div className='core-values-gallery-column'>
                                        <div className='content-img-left' style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', }}>
                                            <div className='wrapper content-img-top' style={{ width: '100%', aspectRatio: '1 / 1', borderRadius: '50% 0 0 0', overflow: 'hidden' }}>
                                                <img
                                                    src='https://dummyimage.com/200x200/000/fff'
                                                    alt='core value'
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                                />
                                            </div>
                                            <div
                                                className='content-img-bottom'
                                                style={{
                                                    width: '100%',
                                                    aspectRatio: '1 / 1',
                                                    borderRadius: '50%',
                                                    overflow: 'hidden'
                                                }}
                                            >
                                                <img
                                                    src='https://dummyimage.com/200x200/000/fff'
                                                    alt='core value'
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className='core-values-gallery-column'>
                                        <div
                                            className='wrapper content-img-right'
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                borderRadius: '0 40% 0 40%',
                                                overflow: 'hidden'
                                            }}>
                                            <div className='content-img' style={{ width: '100%', height: '100%' }}>
                                                <img src='https://dummyimage.com/270x460/000/fff' alt='core value' style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover',
                                                    display: 'block'
                                                }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className='col-lg-6 col-12'>
                            <div className='content-right'>
                                <h2>
                                    Giá trị cốt lõi
                                </h2>
                                <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <li className='item-benefit' style={{ padding: '20px' }}>
                                        <div className='benefit' style={{ display: 'flex', gap: '8px', alignItems: 'center', height: '40px' }}>
                                            <i
                                                className="fa-solid fa-shield"
                                                style={{
                                                    height: '40px',
                                                    width: '40px',
                                                    padding: '10px',
                                                    borderRadius: '50%',
                                                    backgroundColor: 'rgb(183, 255, 0)',
                                                    display: 'flex',
                                                    justifyContent: 'center',
                                                    alignItems: 'center'
                                                }}
                                            ></i>
                                            <h3 style={{ margin: 0, lineHeight: '40px' }}>Chất lượng</h3>
                                        </div>
                                        <p>Cam kết các khóa học Phân tích dữ liệu, AI, Python luôn cập nhật xu hướng công nghệ mới nhất, đáp ứng chính xác nhu cầu phát triển kỹ năng thực tế của học viên.</p>
                                    </li>
                                    <li className='item-benefit' style={{ padding: '20px' }}>
                                        <div className='benefit' style={{ display: 'flex', gap: '8px', alignItems: 'center', height: '40px' }}>
                                            <i
                                                className="fa-solid fa-gear"
                                                style={{
                                                    height: '40px',
                                                    width: '40px',
                                                    padding: '10px',
                                                    borderRadius: '50%',
                                                    backgroundColor: 'rgb(183, 255, 0)',
                                                    display: 'flex',
                                                    justifyContent: 'center',
                                                    alignItems: 'center'
                                                }}
                                            ></i>
                                            <h3 style={{ margin: 0, lineHeight: '40px' }}>Đổi mới</h3>
                                        </div>
                                        <p>Trendemy ứng dụng công nghệ giáo dục tiên tiến, mang đến trải nghiệm học Python, SQL, AI linh hoạt, hiện đại và tối ưu hiệu quả tiếp thu kiến thức.</p>
                                    </li>
                                    <li className='item-benefit' style={{ padding: '20px' }}>
                                        <div className='benefit' style={{ display: 'flex', gap: '8px', alignItems: 'center', height: '40px' }}>
                                            <i
                                                className="fa-solid fa-users"
                                                style={{
                                                    height: '40px',
                                                    width: '40px',
                                                    padding: '10px',
                                                    borderRadius: '50%',
                                                    backgroundColor: 'rgb(183, 255, 0)',
                                                    display: 'flex',
                                                    justifyContent: 'center',
                                                    alignItems: 'center'
                                                }}
                                            ></i>
                                            <h3 style={{ margin: 0, lineHeight: '40px' }}>Cộng đồng</h3>
                                        </div>
                                        <p>Xây dựng lộ trình học tập cá nhân hóa cho từng học viên trong lĩnh vực Phân tích dữ liệu, AI Agent, Automation Workflow, giúp tối ưu hóa tiềm năng và đạt mục tiêu nhanh chóng.</p>
                                    </li>

                                </ul>
                            </div>
                        </div>
                    </div>
                </section>
                <section className='cources-hot'>
                    <h2 style={{ textAlign: 'center' }}>Các khóa học tiêu biểu trên TrendSol</h2>
                    <div className='row' style={{ display: 'flex', justifyContent: 'space-between' }}>
                        {hotCourses.map((course) => (
                            <div className='col-lg-4 col-12' key={course.maKhoaHoc}>
                                <Card course={course} />
                            </div>
                        ))}
                    </div>
                    {isMobile && (
                        <div
                            className='slider-indicators'
                            aria-hidden='true'
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                marginTop: '24px'
                            }}
                        >
                            <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#B7FF00' }}></span>
                            <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#D9D9D9' }}></span>
                            <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#D9D9D9' }}></span>
                        </div>
                    )}
                </section>
                <section className='why-us'>
                    <div className='row' style={{ display: 'flex', alignItems: 'center' }}>
                        <div className='col-lg-6 col-12'>
                            <div className='content-left'>
                                <h2>Tại sao chọn chúng tôi</h2>
                                <ul>
                                    <li style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                        <div className='wrapper' style={{ height: '32px', width: '32px', borderRadius: '50%', backgroundColor: 'rgb(183, 255, 0)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                            <i className='fa-solid fa-check'></i>
                                        </div>
                                        <span>Giảng viên Chuyên gia Thực chiến</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div className='col-lg-6 col-12'>
                            <div className='content-right' style={{ display: 'flex', gap: '12px', marginTop: '50px' }}>
                                <div className='img-left'>
                                    <div className='wrapper' style={{ width: '100%', aspectRatio: '3/4', overflow: 'hidden', borderRadius: '12px' }}>
                                        <img src='https://dummyimage.com/282x376/000/fff' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                    </div>
                                </div>
                                <div className='img-right' style={{ marginTop: '-50px' }}>
                                    <div className='wrapper' style={{ width: '100%', aspectRatio: '3/4', overflow: 'hidden', borderRadius: '12px' }}>
                                        <img src='https://dummyimage.com/282x376/000/fff' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className='count'>
                    <div className='row'>
                        <div className='col-12'>
                            <div className='content-count'>
                                <ul style={{ display: 'flex', justifyContent: 'space-around' }}>
                                    <li style={{ textAlign: 'center' }}>
                                        <span className='number'>1200</span>
                                        <span className='symbol'>+</span>
                                        <hr></hr>
                                        <span className='title'>Học viên</span>
                                    </li>
                                    <li style={{ textAlign: 'center' }}>
                                        <span className='number'>80</span>
                                        <span className='symbol'>+</span>
                                        <hr></hr>
                                        <span className='title'>Khóa học</span>
                                    </li>
                                    <li style={{ textAlign: 'center' }}>
                                        <span className='number'>30</span>
                                        <span className='symbol'>+</span>
                                        <hr></hr>
                                        <span className='title'>Giảng viên</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>
                <section className='testimonial-section'>
                    <div className='row' style={{ display: 'flex', alignItems: 'center' }}>
                        <div className='col-lg-6 col-12'>
                            <div className='content-img' style={{ display: 'flex', gap: '12px' }}>
                                <div className='wrapper' style={{ width: '100%', overflow: 'hidden', borderRadius: '0 40% 40% 0' }}>
                                    <img src='https://dummyimage.com/239x486/000/fff' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                </div>
                                <div className='wrapper' style={{ width: '100%', overflow: 'hidden', borderRadius: '40% 0 0 40%' }}>
                                    <img src='https://dummyimage.com/239x486/000/fff' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                </div>
                            </div>
                        </div>
                        <div className='col-lg-6 col-12'>
                            <div className='content-right' style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <h2>Cảm nghĩ học viên</h2>
                                <p>Trendemy là nền tảng học trực tuyến tuyệt vời với nhiều khóa học đa dạng, giảng viên chuyên nghiệp và giao diện thân thiện. Tôi đã học được nhiều kiến thức bổ ích và nâng cao kỹ năng. Cảm ơn Trendemy đã mang đến trải nghiệm học tập tuyệt vời.</p>
                                <div className='testimonial-author' style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div className='wrapper' style={{ height: '80px', width: '80px', borderRadius: '50%', overflow: 'hidden' }}>
                                        <img
                                            src='https://dummyimage.com/80x80/000/fff'
                                            alt='Ảnh đại diện học viên'
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
                                        />
                                    </div>
                                    <div className='infor-author'>
                                        <div className='full-name'>
                                            <h4>Huỳnh Tấn Phát</h4>
                                        </div>
                                        <div className='role'>
                                            <span>Sinh viên</span>
                                        </div>
                                    </div>
                                </div>
                                <div className='slider-indicators' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
                                    <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#B7FF00', display: 'inline-block' }}></span>
                                    <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#D9D9D9', display: 'inline-block' }}></span>
                                    <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#D9D9D9', display: 'inline-block' }}></span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className='faq-section'>
                    <div className='row' style={{ display: 'flex' }}>
                        <div className='col-lg-6 col-12'>
                            <div className='content-left'>
                                <h2>Những câu hỏi thường gặp</h2>
                                <hr></hr>
                                <ol>
                                    <li
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            ...(isMobile ? { borderLeft: '5px solid #f36b21', paddingLeft: '12px' } : {})
                                        }}
                                    >
                                        <h5>Khi đến với TrendSol bạn sẽ nhận được gì?</h5>
                                        <div className='wrapper' style={{ height: '32px', width: '32px', borderRadius: '50%', backgroundColor: '#B7FF00', textAlign: 'center' }}>
                                            <i className='fa-solid fa-plus' style={{ lineHeight: '32px' }}></i>
                                        </div>
                                    </li>
                                </ol>
                            </div>
                        </div>
                        <div className='col-lg-6 col-12' style={{ display: 'flex', justifyContent: 'end' }}>
                            <div className='wrapper faq-image' style={{ overflow: 'hidden', borderRadius: '8px' }}>
                                <img src='https://dummyimage.com/486x486x535/000/fff' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            </div>
                        </div>
                    </div>
                </section>
                <section className='form-contact'>
                    <div className='row'>
                        <div className='col-lg-6 col-12'>
                            <div className='wrapper' style={{ width: '100%', aspectRatio: 1 / 1, overflow: 'hidden', borderRadius: '8px' }}>
                                <img src='https://dummyimage.com/486x486/000/fff' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            </div>
                        </div>
                        <div className='col-lg-6 col-12' style={{ display: 'flex', flexDirection: 'column', gap: '32px', justifyContent: 'space-between' }}>
                            <div className='contact-heading'>
                                <h2>Liên hệ tư vấn</h2>
                                <h3>Hãy để TrendeSol giải đáp thắc mắc</h3>
                            </div>

                            <form>
                                <div className='content-input'>
                                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <li style={{ position: 'relative' }}>
                                            <input type="text" className="form-control" id="fullname" aria-describedby="emailHelp" placeholder="Nhập họ và tên" style={{ paddingRight: '40px' }} />
                                            <i className="fa-solid fa-user" aria-hidden="true" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}></i>
                                        </li>
                                        <li style={{ position: 'relative' }}>
                                            <input type="text" className="form-control" id="email" aria-describedby="emailHelp" placeholder="Email" style={{ paddingRight: '40px' }} />
                                            <i class="fa-solid fa-envelope" aria-hidden="true" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}></i>
                                        </li>
                                        <li style={{ position: 'relative' }}>
                                            <input type="text" className="form-control" id="phone" aria-describedby="emailHelp" placeholder="Phone" style={{ paddingRight: '40px' }} />
                                            <i class="fa-solid fa-phone" aria-hidden="true" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}></i>
                                        </li>
                                        <li>
                                            <textarea className="form-control" id="message" rows="4" placeholder="Bạn cần tư vấn thêm về TrendSol, vui lòng để lại tin nhắn tại đây"></textarea>
                                        </li>
                                    </ul>
                                </div>
                            </form>
                            <CTA style={{ alignSelf: isMobile ? 'center' : 'flex-start' }} />

                        </div>
                    </div>
                </section>
            </div>
        </>
    )
}

export default Home
