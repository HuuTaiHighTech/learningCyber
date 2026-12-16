import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import BrandIcon from './BrandIcon'
import Submenu from './Submenu'
import { getAuthToken } from '../middleware/interceptors'

const Header = ({ showSubmenu = false }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    useLocation()
    const isAuthenticated = Boolean(getAuthToken())

    const menuItems = [
        { label: 'Giới thiệu', to: '/introduce' },
        ...(isAuthenticated ? [{ label: 'Khóa học', to: '/course' }] : []),
        { label: 'Liên hệ', to: '/contact' },
    ]

    return (
        <header className='header'>
            <div className='container'>
                <div className='header-main'>
                    <div className='logo'>
                        <BrandIcon />
                    </div>
                    <nav className='nav-links'>
                        <ul>
                            {menuItems.map((item) => (
                                <li key={item.to}>
                                    <NavLink to={item.to}>{item.label}</NavLink>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className='feature-all'>
                        <NavLink
                            className='feature-user'
                            to={isAuthenticated ? '/profile' : '/sign-in'}
                            aria-label={isAuthenticated ? 'Tài khoản' : 'Đăng nhập'}
                        >
                            <i className='fa-solid fa-user'></i>
                        </NavLink>
                        <NavLink className='feature-contact' to='/contact'>Liên hệ ngay</NavLink>
                        <button
                            type='button'
                            className='header-menu-button'
                            aria-label='Mở menu'
                            aria-expanded={isMobileMenuOpen}
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <i className='fa-solid fa-bars'></i>
                        </button>
                    </div>
                </div>
                {showSubmenu && <Submenu />}
            </div>

            {isMobileMenuOpen && (
                <div
                    className='mobile-menu-overlay'
                    role='dialog'
                    aria-modal='true'
                    aria-label='Menu di động'
                    onClick={() => setIsMobileMenuOpen(false)}
                >
                    <div className='mobile-menu-modal' onClick={(event) => event.stopPropagation()}>
                        <div className='mobile-menu-header'>
                            <BrandIcon />
                            <button
                                type='button'
                                className='mobile-menu-close'
                                aria-label='Đóng menu'
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <i className='fa-solid fa-xmark'></i>
                            </button>
                        </div>
                        <nav className='mobile-menu-body'>
                            <ul>
                                {menuItems.map((item) => (
                                    <li key={item.to}>
                                        <NavLink to={item.to} onClick={() => setIsMobileMenuOpen(false)}>
                                            {item.label}
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </div>
                </div>
            )}
        </header>
    )
}

export default Header
