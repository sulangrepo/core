import React, { useState, useContext, useEffect } from 'react';
import ReactGA from 'react-ga';
import { NavLink, useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Form, Input } from 'antd';
import { Helmet } from 'react-helmet';
import {
    REGEX_EMAIL,
    REGEX_PASSWORD,
    PRIVACY_POLICY,
    TERMS_AND_CONDITIONS,
} from '../utils/Constants';
import { parseError } from '../utils/Utils';
import { Context, context } from '../context/Context';
import usersAPI from '../controllers/usersAPI';
import { UserData } from '../entities/API';

const Register: React.FC = () => {
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const [formValid, setFormValid] = useState<boolean>(false);
    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [errorEmail, setErrorEmail] = useState<string>('');
    const [errorPassword, setErrorPassword] = useState<string>('');
    const [errorMessage, setErrorMessage] = useState<string>('');

    const history = useHistory();

    const handleRegisterSubmission = async () => {
        try {
            const createdUserResponse = await usersAPI.createUser({
                name,
                email,
                password,
            });
            if (createdUserResponse.status === 201) {
                const userData: UserData = createdUserResponse.data.user;
                localStorage.setItem('userInfo', JSON.stringify(userData));
                localStorage.setItem('xsrf', createdUserResponse.data.xsrf);
                const response = await usersAPI.fetchUserByEmail(userData.email);
                if (response.status === 200) {
                    appContext.actions.setIsLoggedIn(true);
                    appContext.actions.setUserInfo(response.data);
                    history.push('/form');
                }
            }
        } catch (error) {
            setErrorMessage(trans(parseError(error.message)));
        }
    };

    const validateFormState = (
        inputName: string,
        inputEmail: string,
        inputPassword: string,
    ): boolean => {
        if (inputName === '') {
            setFormValid(false);
            return false;
        }
        if (!REGEX_EMAIL.test(inputEmail)) {
            setFormValid(false);
            return false;
        }
        if (!REGEX_PASSWORD.test(inputPassword)) {
            setFormValid(false);
            return false;
        }
        setFormValid(true);
        return true;
    };

    const handleRegisterWithKeyPress = async (event: any) => {
        if (event.key === 'Enter' && validateFormState(name, email, password)) {
            try {
                const createdUserResponse = await usersAPI.createUser({
                    name,
                    email,
                    password,
                });
                if (createdUserResponse.status === 201) {
                    const userData: UserData = createdUserResponse.data.user;
                    localStorage.setItem('userInfo', JSON.stringify(userData));
                    localStorage.setItem('xsrf', createdUserResponse.data.xsrf);
                    const response = await usersAPI.fetchUserByEmail(userData.email);
                    if (response.status === 200) {
                        appContext.actions.setIsLoggedIn(true);
                        appContext.actions.setUserInfo(response.data);
                        setTimeout(() => {
                            history.push('/form');
                        }, 1000);
                    }
                }
            } catch (error) {
                setErrorMessage(trans(parseError(error.message)));
            }
        }
    };

    useEffect(() => {
        validateFormState(name, email, password);
    }, [name, email, password]);

    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);
    }, [history.location.pathname]);

    return (
        <>
            <Helmet>
                <title>Sulang - Register</title>
                <meta name="title" content="Sulang - Register" />
                <meta name="description" content="New to Sulang? Register today." />
                <meta property="og:url" content="https://sulang.io/register" />
                <meta property="og:title" content="Sulang - Register" />
                <meta property="og:description" content="New to Sulang? Register today." />
                <meta property="twitter:url" content="https://sulang.io/register" />
                <meta property="twitter:title" content="Sulang - Register" />
                <meta property="twitter:description" content="New to Sulang? Register today." />
            </Helmet>
            <div className="relogin-wrapper">
                <div className="welcome-register-header">
                    {trans('register.welcome_header')}
                </div>
                <div className="welcome-register-description">
                    {trans('register.is_free')}
                </div>
                <div className="sign-up-form-wrapper">
                    <Form className="ant-advanced-search-form">
                        <Form.Item>
                            <Input
                                type="text"
                                onKeyPress={(e: any) => {
                                    return handleRegisterWithKeyPress(e);
                                }}
                                onChange={(event) => {
                                    return setName(event.target.value);
                                }}
                                className="input-field"
                                placeholder={trans('label.full_name')}
                            />
                        </Form.Item>
                        <Form.Item>
                            <Input
                                type="email"
                                onKeyPress={(e: any) => {
                                    return handleRegisterWithKeyPress(e);
                                }}
                                onChange={(event) => {
                                    setErrorMessage('');
                                    setEmail(event.target.value);
                                    if (!REGEX_EMAIL.test(event.target.value)) {
                                        setErrorEmail(trans('feedback.error.email_validation'));
                                    } else {
                                        setErrorEmail('');
                                    }
                                }}
                                className="input-field"
                                placeholder={trans('label.email')}
                            />
                        </Form.Item>
                        <div className="valid-email-error">{errorEmail}</div>
                        <Form.Item>
                            <Input
                                type="password"
                                onKeyPress={(e: any) => {
                                    return handleRegisterWithKeyPress(e);
                                }}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    if (!REGEX_PASSWORD.test(event.target.value)) {
                                        setErrorPassword(
                                            trans('feedback.error.password_validation'),
                                        );
                                    } else {
                                        setErrorPassword('');
                                    }
                                }}
                                className="input-field"
                                placeholder={trans('label.password')}
                            />
                        </Form.Item>
                        <div className="valid-password-error">{errorPassword}</div>
                        {errorMessage !== '' && (
                            <div className="valid-password-error">{errorMessage}</div>
                        )}
                    </Form>
                    <hr className="breakpoint" />
                    <div className="agreement-text">
                        {trans('register.agreement_text')}
                        <a
                            className="privacy-policy"
                            href={PRIVACY_POLICY}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {` ${trans('footer.legal.privacy_policy')}`}
                        </a>
                        {` ${trans('register.and')}`}
                        <a
                            className="terms-and-conditions"
                            href={TERMS_AND_CONDITIONS}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {' '}
                            {trans('footer.legal.terms_and_conditions')}
                        </a>
                        {trans('register.agreement_text_2')}
                    </div>
                    <hr className="breakpoint" />
                    <div className="have-account-section">
                        <div className="already-have-account">
                            {trans('register.already_have_account')}
                            <NavLink to="/login" className="sign-in-link">
                                {' '}
                                {trans('register.sign_in_here')}
                            </NavLink>
                        </div>
                    </div>
                    <div className="lets-go-section">
                        <button
                            type="button"
                            disabled={!formValid}
                            onClick={handleRegisterSubmission}
                            className={
                                formValid ? 'register-button hvr-forward' : 'register-button'
                            }
                        >
                            {trans('register.lets_go_button')}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Register;
