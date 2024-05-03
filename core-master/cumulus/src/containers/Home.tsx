import React, { useContext, useEffect, useState } from 'react';
import ReactGA from 'react-ga';
import { useTranslation } from 'react-i18next';
import { NavLink, useHistory } from 'react-router-dom';
import { ArrowBack, ArrowForward } from '@material-ui/icons';
import { Helmet } from 'react-helmet';
import { Context, context } from '../context/Context';
import { FEEDBACKSET } from '../utils/Constants';

const translation = require('../images/fluent.svg');
const earth = require('../images/living_the_life.svg');
const dutch = require('../images/chatty.svg');
const logo = require('../images/logo.png');

const Home: React.FC = () => {

    const [currentFeedback, setCurrentFeedback] = useState(FEEDBACKSET.slice(0, 3));
    const [rightToggleInactive, setRightToggleInactive] = useState<boolean>(false);
    const [leftToggleInactive, setLeftToggleInactive] = useState<boolean>(false);

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    useEffect(
        () => {
            window.scrollTo(0, 0);
            ReactGA.set({ page: history.location.pathname });
            ReactGA.pageview(history.location.pathname);

            if (appContext.state.isLoggedIn) {
                history.push('/explore');
            }
        },
        [appContext.state.isLoggedIn, history],
    );

    useEffect(() => {
        if (FEEDBACKSET.indexOf(currentFeedback[2] > 2)) {
            setLeftToggleInactive(false);
        }
        if (FEEDBACKSET.indexOf(currentFeedback[2] < 6)) {
            setRightToggleInactive(false);
        }
    }, [currentFeedback]);

    return (
        <>
            <Helmet>
                <title>Sulang - Get Native in a Language Fast</title>
                <meta name="title" content="Sulang - Get Native in a Language Fast" />
                <meta name="description" content="With Sulang and a few minutes a day, you can learn to speak a language in record speed. Learn a language today." />
                <meta property="og:url" content="https://sulang.io" />
                <meta property="og:title" content="Sulang - Get Native in a Language Fast" />
                <meta property="og:description" content="With Sulang and a few minutes a day, you can learn to speak a language in record speed. Learn a language today." />
                <meta property="twitter:url" content="https://sulang.io/login" />
                <meta property="twitter:title" content="Sulang - Get Native in a Language Fast" />
                <meta property="twitter:description" content="With Sulang and a few minutes a day, you can learn to speak a language in record speed. Learn a language today." />
            </Helmet>
            <div className="view-1">
                <div className="hero-gradient" />
                <div className="main-section-1">
                    <div className="slogan">{trans('home.slogan')}</div>
                    <div className="company-catchphrase">{trans('home.catchphrase')}</div>
                    <div className="link-wrapper">
                        <div className="arrow-container">
                            <div className="chevron-wrapper">
                                <div className="chevron" />
                                <div className="chevron" />
                                <div className="chevron" />
                            </div>
                        </div>
                        <button
                            type="button"
                            className="get-started"
                            onClick={() => {
                                ReactGA.event({
                                    category: 'Register',
                                    action  : 'User pressed the register button.',
                                });
                                history.push('/register');
                            }}
                        >{trans('home.get_started')}
                        </button>
                        <button
                            type="button"
                            className="get-started"
                            onClick={() => {
                                ReactGA.event({
                                    category: 'Login',
                                    action  : 'User pressed the login button.',
                                });
                                history.push('/login');
                            }}
                        >{trans('login.title').toUpperCase()}
                        </button>
                    </div>
                </div>
            </div>
            <div className="main-section-2">
                <div className="section-2-wrapper">
                    <div className="main-section-2-header">
                        <span className="spanned-border">|</span>
                        {trans('home.explore_header')}
                    </div>
                    <div className="unique-description">
                        {trans('home.unique_description')}
                    </div>
                    <div className="unique-description">
                        {trans('home.unique_description_2')}
                    </div>
                </div>
                <div className="bubble-section">
                    <div className="bubble-small" />
                    <div className="bubble-medium" />
                    <div className="bubble-small-right" />
                    <img src={logo} alt="books" className="sue-image" />
                </div>
            </div>
            <div className="main-section-3">
                <div className="main-section-3-header">
                    <span className="spanned-border">|</span>
                    {trans('home.how_it_works.title')}
                    <span className="spanned-border"> |</span>
                </div>
                <div className="how-it-works-wrapper-section">
                    <div className="info-card">
                        <img src={earth} alt="earth" className="info-image" />
                        <div className="info-header">
                            {trans('home.how_it_works.explore.title')}
                        </div>
                        <div className="info-description">
                            {trans('home.how_it_works.explore.description')}
                        </div>
                    </div>
                    <div className="info-card">
                        <img src={translation} alt="info" className="info-image" />
                        <div className="info-header">
                            {trans('home.how_it_works.favorite.title')}
                        </div>
                        <div className="info-description">
                            {trans('home.how_it_works.favorite.description')}
                        </div>
                    </div>
                    <div className="info-card">
                        <img className="info-image" alt="dutch" src={dutch} />
                        <div className="info-header">
                            {trans('home.how_it_works.implement.title')}
                        </div>
                        <div className="info-description">
                            {trans('home.how_it_works.implement.description')}
                        </div>
                    </div>
                </div>
            </div>
            <div className="main-section-flex hero-gradient-no-clip">
                <div className="about-sulang-content">
                    <div className="about-sulang-title">{trans('home.flex.title')}</div>
                    <div className="about-sulang-stats">
                        <div className="about-sulang-stat">
                            <span className="about-sulang-stat-number">10,000+</span>
                            <span className="about-sulang-stat-description">{trans('home.flex.instagram_description')}</span>
                        </div>
                        <div className="about-sulang-stat">
                            <span className="about-sulang-stat-number">1,000+</span>
                            <span className="about-sulang-stat-description">{trans('home.flex.facebook_description')}</span>
                        </div>
                        <div className="about-sulang-stat">
                            <span className="about-sulang-stat-number">{trans('home.flex.user_amount')}</span>
                            <span className="about-sulang-stat-description">{trans('home.flex.users')}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="main-section-4">
                <div className="main-section-4-header">
                    {trans('home.what_people_are_saying')}
                </div>
                <div className="user-quotes">
                    {
                        currentFeedback.map((feedback: any) => {
                            return (
                                <div className="feedback-external">
                                    <div className="feedback-card">
                                        <div className="feedback-profile-image-wrapper">
                                            <img src={feedback.image} alt="feedback-profile" className="feedback-profile-image" />
                                        </div>
                                        <div className="person-info">
                                            <div className="feedback-writer">{feedback.author}</div>
                                        </div>
                                        <div className="feedback-text-wrapper">
                                            <p>{feedback.quote}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    }
                </div>
                <div className="carousel-control">
                    <button
                        type="button"
                        className="toggle-arrow"
                        disabled={leftToggleInactive || FEEDBACKSET.indexOf(currentFeedback[2]) === 2}
                        onClick={() => {
                            if (FEEDBACKSET.indexOf(currentFeedback[2]) === 2) {
                                setLeftToggleInactive(true);
                            } else {
                                setLeftToggleInactive(false);
                                const tmp = new Array<Object>(...currentFeedback);
                                tmp.pop();
                                tmp.unshift(FEEDBACKSET[FEEDBACKSET.indexOf(currentFeedback[2]) - 3]);
                                setCurrentFeedback(tmp);
                            }
                        }}
                    >
                        <ArrowBack
                            className="arrows"
                            fontSize="large"
                        />
                    </button>
                    <button
                        type="button"
                        className="toggle-arrow"
                        disabled={rightToggleInactive}
                        onClick={() => {
                            if (FEEDBACKSET.indexOf(currentFeedback[2]) >= 6) {
                                setRightToggleInactive(true);
                            } else {
                                setRightToggleInactive(false);
                                const tmp = new Array<Object>(...currentFeedback);
                                tmp.shift();
                                tmp.push(FEEDBACKSET[FEEDBACKSET.indexOf(currentFeedback[2]) + 1]);
                                setCurrentFeedback(tmp);
                            }
                        }}
                    >
                        <ArrowForward
                            className="arrows"
                            fontSize="large"
                        />
                    </button>
                </div>
            </div>
        </>
    );
};

export default Home;
