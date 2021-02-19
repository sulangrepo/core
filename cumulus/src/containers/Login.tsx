import React, { useState, useEffect, useContext } from 'react';
import {
    Redirect, NavLink, useHistory,
} from 'react-router-dom';
import ReactGA from 'react-ga';
import FacebookLogin from 'react-facebook-login/dist/facebook-login-render-props';
import { useTranslation } from 'react-i18next';
import { Form, Input } from 'antd';
import { FaFacebook } from 'react-icons/fa';
import { Helmet } from 'react-helmet';
import { context, Context } from '../context/Context';
import { REGEX_EMAIL, REGEX_PASSWORD } from '../utils/Constants';
import { parseError } from '../utils/Utils';
import authAPI from '../controllers/authAPI';
import { UserData, FacebookLoginData } from '../entities/API';
import usersAPI from '../controllers/usersAPI';

const gImage = require('../images/google.png');

declare global {
    interface Window {
        FB: any;
    }
}
interface LoginProps extends React.Props<any> {
  isAuthenticated: boolean;
}

const Login: React.FC<LoginProps> = (props: LoginProps) => {

    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [formValid, setFormValid] = useState<boolean>(false);
    const [errorEmail, setErrorEmail] = useState<string>('');
    const [errorPassword, setErrorPassword] = useState<string>('');

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    const validateFormState = (emailLogin: string, passwordLogin: string): boolean => {
        if (!REGEX_EMAIL.test(emailLogin)) {
            setFormValid(false);
            return false;
        }
        if (!REGEX_PASSWORD.test(passwordLogin)) {
            setFormValid(false);
            return false;
        }
        setFormValid(true);
        return true;
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);

        // prevents display of anonymous logo
        appContext.actions.setIsLoggedIn(false);
    }, [appContext.actions, history.location.pathname]);

    useEffect(() => {
        validateFormState(email, password);
    }, [email, password]);

    const handleLoginAttempt = async () => {

        ReactGA.event({
            category: 'Normal Login',
            action  : 'User attempted to login via the Let\'s Go button.',
        });

        try {
            const authResponse = await authAPI.loginUser({ email, password });
            if (authResponse.status === 200) {
                const userData: UserData = authResponse.data.user;
                localStorage.setItem('userInfo', JSON.stringify(userData));
                localStorage.setItem('xsrf', authResponse.data.xsrf);
                appContext.actions.checkUserAuthentication();
                history.push('/explore');
            }
        } catch (error) {
            setErrorEmail(trans(parseError(error.message)));
        }
    };

    const handleLoginAttemptOnKeyPress = async (event: any) => {
        if (event.key === 'Enter' && validateFormState(email, password)) {

            ReactGA.event({
                category: 'Enter Kepress',
                action  : 'User attempted to login with Enter key.',
            });

            try {
                const authResponse = await authAPI.loginUser({
                    email,
                    password,
                });
                if (authResponse.status === 200) {
                    const userData: UserData = authResponse.data.user;
                    localStorage.setItem('userInfo', JSON.stringify(userData));
                    localStorage.setItem('xsrf', authResponse.data.xsrf);

                    appContext.actions.checkUserAuthentication();
                    history.push('/explore');
                }
            } catch (error) {
                setErrorEmail(trans(parseError(error.message)));
            }
        }
    };

    const handleFBLoginResponse = async (facebookResponse: FacebookLoginData) => {
        // send data to Facebook API handler
        if (facebookResponse.status !== 'unknown') {
            const fbLoginResponse = await authAPI.loginFBUser({
                accessToken: facebookResponse.accessToken,
                name       : facebookResponse.name,
                email      : facebookResponse.email,
                picture    : facebookResponse.picture.data.url,
                fbUserId   : facebookResponse.userID,
            });

            if (fbLoginResponse.status === 201) {
                const userData: UserData = fbLoginResponse.data.user;
                localStorage.setItem('userInfo', JSON.stringify(userData));
                localStorage.setItem('xsrf', fbLoginResponse.data.xsrf);
                appContext.actions.checkUserAuthentication();
                history.push('/explore');
            }
        }
    };

    const handleFacebookInvocation = (renderProps: any) => {
        renderProps.onClick();
    };

    const handleGoogleCodeRequest = async () => {
        try {
            const response = await authAPI.googleAuth();
            if (response) {
                window.location.href = response;
            }
        } catch (error) {
            // ignore
        }
    };

    if (props.isAuthenticated) {
        return <Redirect to="/" />;
    }

    return (
        <>
            <Helmet>
                <title>Sulang - Login</title>
                <meta name="title" content="Sulang - Login" />
                <meta name="description" content="Welcome Back to Sulang." />
                <meta property="og:url" content="https://sulang.io/login" />
                <meta property="og:title" content="Sulang - Login" />
                <meta property="og:description" content="Welcome Back to Sulang." />
                <meta property="twitter:url" content="https://sulang.io/login" />
                <meta property="twitter:title" content="Sulang - Login" />
                <meta property="twitter:description" content="Welcome Back to Sulang." />
            </Helmet>
            <div className="relogin-wrapper">
                <div className="welcome-back-header">{trans('login.header')}</div>
                <div className="sign-up-form-wrapper">
                    <Form className="ant-advanced-search-form">
                        <Form.Item>
                            <Input
                                type="text"
                                onChange={(event) => {
                                    setEmail(event.target.value);
                                    if (!REGEX_EMAIL.test(event.target.value)) {
                                        setErrorEmail(trans('feedback.error.email_validation'));
                                    } else {
                                        setErrorEmail('');
                                    }
                                }}
                                onKeyPress={(e: any) => { return handleLoginAttemptOnKeyPress(e); }}
                                className="input-field"
                                placeholder={trans('label.email')}
                            />
                        </Form.Item>
                        <div className="valid-email-error">{errorEmail}</div>
                        <Form.Item>
                            <Input
                                type="password"
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    if (!REGEX_PASSWORD.test(event.target.value)) {
                                        setErrorPassword(trans('feedback.error.password_validation'));
                                    } else {
                                        setErrorPassword('');
                                    }
                                }}
                                onKeyPress={(e: any) => { return handleLoginAttemptOnKeyPress(e); }}
                                className="input-field"
                                placeholder={trans('label.password')}
                            />
                        </Form.Item>
                        <div className="valid-password-error">{errorPassword}</div>
                        <div className="button-container">
                            <FacebookLogin
                                appId={process.env.REACT_APP_FACEBOOK_APP_ID}
                                autoLoad={false}
                                cssClass="facebook-button-outer"
                                fields="name,email,picture"
                                scope="email"
                                redirectUri="https://sulang.io/login"
                                callback={handleFBLoginResponse}
                                render={(renderProps) => {
                                    return (
                                        <button
                                            type="button"
                                            className="facebook-button"
                                            onClick={() => {
                                                ReactGA.event({
                                                    category: 'Facebook Login',
                                                    action  : 'User attempted to login via Facebook.',
                                                });
                                                return handleFacebookInvocation(renderProps);
                                            }}
                                        >
                                            <FaFacebook size="28" className="facebook-icon" />
                                            {trans('login.login_with_facebook')}
                                        </button>
                                    );
                                }}
                            />
                            <button
                                type="button"
                                className="login-button"
                                onClick={() => {
                                    ReactGA.event({
                                        category: 'Google Login',
                                        action  : 'User attempted to login via Google.',
                                    });
                                    return handleGoogleCodeRequest();
                                }}
                            >
                                <div className="img-wrapper">
                                    <img alt="google" src={gImage} className="google-image" />
                                </div>
                                <span className="sign-in-text">{trans('login.login_with_google')}</span>
                            </button>
                        </div>
                    </Form>
                    <hr className="breakpoint" />
                    <div className="have-account-section">
                        <div className="already-have-account">
                            {trans('login.no_account')}
                            <NavLink to="/register" className="sign-in-link">
                                {' '}
                                {trans('login.sign_up_here')}
                            </NavLink>
                        </div>
                    </div>
                    <button
                        type="button"
                        disabled={!formValid}
                        onClick={handleLoginAttempt}
                        className={
                            formValid ? 'register-button hvr-forward' : 'register-button'
                        }
                    >
                        {trans('login.login_button')}
                    </button>
                </div>
            </div>
        </>
    );
};

export default Login;
