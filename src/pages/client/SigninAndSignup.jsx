import { useFormik } from 'formik'
import { useMatch, useNavigate } from 'react-router-dom'
import SmartPasswordInput from '../../components/SmartPasswordInput'
import { Validate } from '../../modules/validate'
import { TOKEN_CYBERSOFT } from '../../constants/appConstants'
import {
  DEFAULT_AUTH_GROUP,
  http,
  saveAuthToken,
  saveAuthUser,
} from '../../middleware/interceptors'

const validate = new Validate()

const EMPTY_FORM_VALUES = {
  phone: '',
  fullname: '',
  email: '',
  account: '',
  password: '',
}

const getApiConfig = () => {
  const cyberSoftToken = TOKEN_CYBERSOFT?.trim()

  if (!cyberSoftToken) {
    throw new Error('Thiếu cấu hình VITE_TOKEN_CYBERSOFT trong môi trường.')
  }

  return { headers: { TokenCybersoft: cyberSoftToken } }
}

const getApiErrorMessage = (error) => {
  const responseData = error.response?.data

  if (typeof responseData === 'string') return responseData
  return responseData?.content ?? responseData?.message ?? error.message
}

const registerUser = (values) => {
  const result = http({
    method: 'post',
    url: '/api/QuanLyNguoiDung/DangKy',
    data: {
      taiKhoan: values.account.trim(),
      matKhau: values.password,
      hoTen: values.fullname.trim(),
      soDT: values.phone.trim(),
      maNhom: DEFAULT_AUTH_GROUP,
      email: values.email.trim(),
    },
    ...getApiConfig(),
  })

  return result
    .then((response) => response.data)
    .catch((error) => {
      throw new Error(getApiErrorMessage(error))
    })
}

const loginUser = (values) => {
  const result = http({
    method: 'post',
    url: '/api/QuanLyNguoiDung/DangNhap',
    data: {
      taiKhoan: values.account.trim(),
      matKhau: values.password,
    },
    ...getApiConfig(),
  })

  return result
    .then((response) => {
      const user = response.data
      const accessToken = user?.accessToken
      if (typeof accessToken !== 'string' || !accessToken.trim()) {
        throw new Error('API đăng nhập không trả về accessToken hợp lệ.')
      }

      return user
    })
    .catch((error) => {
      throw new Error(getApiErrorMessage(error))
    })
}

const SigninAndSignup = () => {
  const registerMatch = useMatch('/register')
  const signUpMatch = useMatch('/sign-up')
  const isRegister = Boolean(registerMatch || signUpMatch)
  const navigate = useNavigate()

  const accountInfo = useFormik({
    initialValues: {
      ...EMPTY_FORM_VALUES,
    },
    validate: (values) => validate.signinAndSignup(values, isRegister),
    onSubmit: async (values, { setStatus }) => {
      if (!isRegister) {
        try {
          const user = await loginUser(values)
          saveAuthToken(user.accessToken)
          saveAuthUser(user)
          navigate('/profile', { replace: true })
        } catch (error) {
          setStatus(
            getApiErrorMessage(error) || 'Đăng nhập thất bại. Vui lòng thử lại.',
          )
        }
        return
      }

      try {
        await registerUser(values)
        setStatus('Đăng ký thành công. Bạn có thể đăng nhập bằng tài khoản vừa tạo.')
      } catch (error) {
        setStatus(getApiErrorMessage(error) || 'Đăng ký thất bại. Vui lòng thử lại.')
      }
    },
  })

  const switchMode = () => {
    accountInfo.resetForm()
    navigate(isRegister ? '/sign-in' : '/sign-up')
  }

  const fields = isRegister
    ? [
        {
          name: 'fullname',
          label: 'Họ và tên',
          placeholder: 'Nguyễn Văn A',
          autoComplete: 'name',
        },
        {
          name: 'phone',
          label: 'Số điện thoại',
          type: 'tel',
          placeholder: '0901234567',
          autoComplete: 'tel',
        },
        {
          name: 'email',
          label: 'Email',
          type: 'email',
          placeholder: 'email@example.com',
          autoComplete: 'email',
        },
        {
          name: 'account',
          label: 'Tài khoản',
          placeholder: 'Tên tài khoản',
          autoComplete: 'username',
        },
        {
          name: 'password',
          label: 'Mật khẩu',
          type: 'password',
          placeholder: 'Nhập mật khẩu',
          autoComplete: 'new-password',
          showStrength: true,
        },
      ]
    : [
        {
          name: 'account',
          label: 'Tài khoản',
          placeholder: 'Tên tài khoản',
          autoComplete: 'username',
        },
        {
          name: 'password',
          label: 'Mật khẩu',
          type: 'password',
          placeholder: 'Nhập mật khẩu',
          autoComplete: 'current-password',
        },
      ]

  return (
    <>
      <main className="learning-auth-page">
      <style>{`
        .learning-auth-page {
          --auth-ink: var(--ui-ink);
          --auth-muted: var(--ui-muted);
          --auth-accent: var(--ui-accent);
          min-height: 100vh;
          box-sizing: border-box;
          display: grid;
          place-items: center;
          padding: 40px 18px;
          background: var(--ui-page-bg);
          color: var(--auth-ink);
          font-family: inherit;
        }
        .learning-auth-shell {
          width: min(100%, 940px);
          min-height: 560px;
          display: grid;
          grid-template-columns: .9fr 1.1fr;
          overflow: hidden;
          border-radius: 20px;
          background: #fff;
          box-shadow: 0 24px 64px rgba(23, 32, 51, .12);
        }
        .learning-auth-aside {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 40px;
          background: linear-gradient(145deg, #182338, #34466b);
          color: #fff;
        }
        .learning-auth-brand {
          font-size: 15px;
          font-weight: 800;
          letter-spacing: .14em;
        }
        .learning-auth-brand span { color: #92a6ff; }
        .learning-auth-aside-copy { margin: auto 0; padding: 40px 0; }
        .learning-auth-kicker {
          margin: 0 0 14px;
          color: #bac6ff;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .12em;
          text-transform: uppercase;
        }
        .learning-auth-aside h1 {
          margin: 0;
          font-size: clamp(30px, 4vw, 42px);
          line-height: 1.12;
        }
        .learning-auth-aside-copy-text {
          margin: 16px 0 0;
          color: #d0d6e4;
          font-size: 14px;
          line-height: 1.7;
        }
        .learning-auth-foot {
          margin: 0;
          color: #b7c0d2;
          font-size: 12px;
        }
        .learning-auth-panel {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 48px clamp(26px, 5vw, 64px);
        }
        .learning-auth-panel h2 {
          margin: 0;
          font-size: 28px;
          letter-spacing: -.03em;
        }
        .learning-auth-description {
          margin: 8px 0 24px;
          color: var(--auth-muted);
          font-size: 14px;
        }
        .learning-auth-form { display: grid; gap: 15px; }
        .learning-auth-field { display: grid; gap: 7px; }
        .learning-auth-field label {
          font-size: 13px;
          font-weight: 650;
        }
        .learning-auth-field input {
          width: 100%;
          min-height: 45px;
          box-sizing: border-box;
          padding: 0 12px;
          border: 1px solid var(--ui-border);
          border-radius: 8px;
          outline: none;
          background: #fff;
          color: var(--auth-ink);
          font: inherit;
          font-size: 14px;
        }
        .learning-auth-field input:focus {
          border-color: var(--auth-accent);
          box-shadow: 0 0 0 3px var(--ui-accent-soft);
        }
        .learning-auth-field input[aria-invalid="true"] { border-color: #d64545; }
        .learning-auth-error { color: #bd3030; font-size: 12px; }
        .learning-auth-status {
          margin: 0;
          color: #80501c;
          font-size: 13px;
          line-height: 1.5;
        }
        .learning-auth-submit {
          min-height: 46px;
          margin-top: 3px;
          border: 0;
          border-radius: 8px;
          background: var(--auth-accent);
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-size: 14px;
          font-weight: 700;
        }
        .learning-auth-submit:hover { background: var(--ui-accent-hover); }
        .learning-auth-switch {
          align-self: center;
          margin: 20px 0 0;
          padding: 0;
          border: 0;
          background: transparent;
          color: var(--auth-muted);
          cursor: pointer;
          font: inherit;
          font-size: 13px;
        }
        .learning-auth-switch strong { color: var(--auth-accent); }
        @media (max-width: 700px) {
          .learning-auth-page { padding: 22px 12px; }
          .learning-auth-shell { grid-template-columns: 1fr; min-height: auto; }
          .learning-auth-aside { min-height: 190px; padding: 24px; }
          .learning-auth-aside-copy { padding: 28px 0 18px; }
          .learning-auth-aside h1 { font-size: 30px; }
          .learning-auth-foot { display: none; }
          .learning-auth-panel { padding: 30px 24px 34px; }
        }
      `}</style>

      <section className="learning-auth-shell" aria-label="Tài khoản LearningCyber">
        <aside className="learning-auth-aside">
          <div className="learning-auth-brand">LEARNING<span>CYBER</span></div>
          <div className="learning-auth-aside-copy">
            <p className="learning-auth-kicker">Chào mừng bạn</p>
            <h1>Học tập và phát triển cùng LearningCyber.</h1>
            <p className="learning-auth-aside-copy-text">
              Đăng nhập hoặc tạo tài khoản để tiếp tục hành trình học tập.
            </p>
          </div>
          <p className="learning-auth-foot">LearningCyber</p>
        </aside>

        <section className="learning-auth-panel" aria-labelledby="auth-title">
          <h2 id="auth-title">{isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}</h2>
          <p className="learning-auth-description">
            {isRegister
              ? 'Điền thông tin để đăng ký tài khoản LearningCyber.'
              : 'Đăng nhập bằng tài khoản LearningCyber của bạn.'}
          </p>

          <form className="learning-auth-form" onSubmit={accountInfo.handleSubmit} noValidate>
            {fields.map(({
              name,
              label,
              type = 'text',
              placeholder,
              autoComplete,
              showStrength,
            }) => {
              const error = accountInfo.touched[name] && accountInfo.errors[name]

              return (
                <div className="learning-auth-field" key={name}>
                  <label htmlFor={name}>{label}</label>
                  {type === 'password' ? (
                    <SmartPasswordInput
                      {...accountInfo.getFieldProps(name)}
                      id={name}
                      showStrength={showStrength}
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? `${name}-error` : undefined}
                    />
                  ) : (
                    <input
                      {...accountInfo.getFieldProps(name)}
                      id={name}
                      type={type}
                      value={accountInfo.values[name]}
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? `${name}-error` : undefined}
                    />
                  )}
                  {error && (
                    <span className="learning-auth-error" id={`${name}-error`}>
                      {error}
                    </span>
                  )}
                </div>
              )
            })}

            {accountInfo.status && (
              <p className="learning-auth-status" role="status">
                {accountInfo.status}
              </p>
            )}

            <button className="learning-auth-submit" type="submit">
              {isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
            </button>
          </form>

          <button className="learning-auth-switch" type="button" onClick={switchMode}>
            {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
            <strong>{isRegister ? 'Đăng nhập' : 'Đăng ký'}</strong>
          </button>
        </section>
      </section>
      </main>
    </>
  )
}

export default SigninAndSignup
