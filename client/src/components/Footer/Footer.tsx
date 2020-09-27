import React, { useContext } from 'react';
import ReactGA from 'react-ga';
import { useTranslation } from 'react-i18next';
import { Facebook, Instagram, Book } from '@material-ui/icons';
import { NavLink } from 'react-router-dom';
import { Context, context } from '../../context/Context';
import {
    INSTAGRAM_LINK,
    FACEBOOK_GROUP_LINK,
    MAIL_TO_REF,
    MEDIUM_LINK,
    PRIVACY_POLICY,
    COOKIE_POLICY,
    TERMS_AND_CONDITIONS,
} from '../../utils/Constants';

export const Footer: React.FC = () => {
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);

    return (
        <div
            className={
                appContext.state.drawerOpen
                    ? 'footer-container-shrink'
                    : 'footer-container'
            }
        >
            <div className="social-section">
                <div className="question-header">
                    {trans('footer.questions.header')}
                </div>
                <div className="question-descriptor">
                    {trans('footer.questions.descriptor')}
                </div>
                <div className="social-links">
                    <a
                        href={FACEBOOK_GROUP_LINK}
                        onClick={() => {
                            ReactGA.event({
                                category: 'Facebook Group',
                                action  : 'User clicked the Facebook Group link.',
                            });
                        }}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Facebook />
                    </a>
                    <a
                        rel="noopener noreferrer"
                        href={INSTAGRAM_LINK}
                        onClick={() => {
                            ReactGA.event({
                                category: 'IG Link',
                                action  : 'User clicked the Sulang Instagram link.',
                            });
                        }}
                        target="_blank"
                    >
                        <Instagram className="footer-social" />
                    </a>
                    <a
                        rel="noopener noreferrer"
                        className="medium-svg"
                        href={MEDIUM_LINK}
                        onClick={() => {
                            ReactGA.event({
                                category: 'Medium Link',
                                action  : 'User clicked the Medium link.',
                            });
                        }}
                        target="_blank"
                    >
                        <Book className="footer-social" />
                    </a>
                </div>
            </div>
            <div className="company-section">
                <div className="company-header">{trans('footer.company.header')}</div>
                <NavLink to="/team">{trans('home.team')}</NavLink>
                <NavLink to="/faq">{trans('footer.company.faq')}</NavLink>
                <a
                    href={MAIL_TO_REF}
                    onClick={() => {
                        ReactGA.event({
                            category: 'Email Link',
                            action  : 'User clicked the email link.',
                        });
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {trans('footer.company.contact')}
                </a>
                <NavLink to="/">{trans('footer.company.home')}</NavLink>
            </div>
            <div className="legal-section">
                <div className="legal-header">{trans('footer.legal.header')}</div>
                <a
                    href={TERMS_AND_CONDITIONS}
                    onClick={() => {
                        ReactGA.event({
                            category: 'T&C Link',
                            action  : 'User clicked the T&C link.',
                        });
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {trans('footer.legal.terms_and_conditions')}
                </a>
                <a
                    href={PRIVACY_POLICY}
                    onClick={() => {
                        ReactGA.event({
                            category: 'Privacy Policy Link',
                            action  : 'User clicked the Privacy Policy link.',
                        });
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {trans('footer.legal.privacy_policy')}
                </a>
                <a
                    href={COOKIE_POLICY}
                    onClick={() => {
                        ReactGA.event({
                            category: 'Cookie Policy Link',
                            action  : 'User clicked the Cookie Policy link.',
                        });
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {trans('footer.legal.cookie_policy')}
                </a>
            </div>
        </div>
    );
};

export default Footer;
