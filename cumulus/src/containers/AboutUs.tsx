import React, { useContext, useEffect } from 'react';
import ReactGA from 'react-ga';
import { useTranslation } from 'react-i18next';
import { LinkedIn, GitHub } from '@material-ui/icons';
import { useHistory } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Context, context } from '../context/Context';
import {
    MATT_LINKEDIN, MATT_GITHUB, DEEDEE_LINKEDIN, OSCAR_LINKEDIN,
} from '../utils/Constants';

const AboutUs: React.FC = () => {

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);
        // prevents display of anonymous logo

        appContext.actions.setIsLoggedIn(false);
    }, [appContext.actions, history.location.pathname]);

    return (
        <>
            <Helmet>
                <title>Sulang - Team</title>
                <meta name="title" content="Sulang - Team" />
                <meta name="description" content="Meet the Sulang Team" />
                <meta property="og:url" content="https://sulang.io/team" />
                <meta property="og:title" content="Sulang - Team" />
                <meta property="og:description" content="Meet the Sulang Team" />
                <meta property="twitter:url" content="https://sulang.io/team" />
                <meta property="twitter:title" content="Sulang - Team" />
                <meta property="twitter:description" content="Meet the Sulang Team" />
            </Helmet>
            <div className="team-wrapper">
                <div className="leadership-section">
                    <div className="matt">
                        <div className="name">{trans('team.leadership.matt.name')}</div>
                        <div className="title">{trans('team.leadership.matt.title')}</div>
                        <img className="profile-img-matt" src="./images/matt.png" alt="matt" />
                        <div className="social-section">
                            <a
                                target="_blank"
                                href={MATT_LINKEDIN}
                                onClick={() => {
                                    ReactGA.event({
                                        category: 'Matt LinkedIn',
                                        action  : 'User clicked Matt\'s LinkedIn.',
                                    });
                                }}
                                rel="noopener noreferrer"
                            >
                                <LinkedIn fontSize="large" />
                            </a>
                            <a
                                href={MATT_GITHUB}
                                onClick={() => {
                                    ReactGA.event({
                                        category: 'Matt Github',
                                        action  : 'User clicked Matt\'s Github.',
                                    });
                                }}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <GitHub className="gh" />
                            </a>
                        </div>
                        <div className="bio">{trans('team.leadership.matt.background')}</div>
                    </div>
                    <div className="deedee">
                        <div className="name">{trans('team.leadership.deedee.name')}</div>
                        <div className="title">{trans('team.leadership.deedee.title')}</div>
                        <img className="profile-img-deedee" src="./images/deedee.png" alt="deedee" />
                        <div className="social-section">
                            <a
                                href={DEEDEE_LINKEDIN}
                                onClick={() => {
                                    ReactGA.event({
                                        category: 'Deedee LinkedIn',
                                        action  : 'User clicked Deedee\'s LinkedIn.',
                                    });
                                }}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <LinkedIn fontSize="large" />
                            </a>
                        </div>
                        <div className="bio">{trans('team.leadership.deedee.background')}</div>
                    </div>
                    <div className="oscar">
                        <div className="name">{trans('team.leadership.oscar.name')}</div>
                        <div className="title">{trans('team.leadership.oscar.title')}</div>
                        <img className="profile-img-oscar" src="./images/oscar.jpg" alt="oscar" />
                        <div className="social-section">
                            <a
                                href={OSCAR_LINKEDIN}
                                onClick={() => {
                                    ReactGA.event({
                                        category: 'Oscar LinkedIn',
                                        action  : 'User clicked Oscar\'s LinkedIn.',
                                    });
                                }}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <LinkedIn fontSize="large" />
                            </a>
                        </div>
                        <div className="bio">{trans('team.leadership.oscar.background')}</div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AboutUs;
