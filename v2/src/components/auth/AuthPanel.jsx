import './AuthPanel.css'

// 인증 관련 화면의 공통 디자인
const AuthPanel = ({ title, children }) => {

    return (
        <div className="auth-screen">

            <div className="auth-panel">

                <div className="auth-titlebar">
                    <span className="auth-dot" />
                    <span>Dear Miracle</span>
                </div>

                <div className="auth-content">

                    <h1>{title}</h1>

                    {children}

                </div>

            </div>

        </div>
    )
}

export default AuthPanel