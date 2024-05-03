import React, {
    useContext, useEffect, useState, useRef,
} from 'react';
import ReactGA from 'react-ga';
import { useTranslation } from 'react-i18next';
import {
    NavLink, useHistory,
} from 'react-router-dom';
import { Dropdown, Menu, Switch } from 'antd';
import { IconButton } from '@material-ui/core';
import { PermIdentity, Share } from '@material-ui/icons';
import {
    FacebookIcon,
    FacebookMessengerIcon,
    FacebookMessengerShareButton,
    FacebookShareButton,
    LineIcon,
    LineShareButton,
    LinkedinIcon,
    PocketIcon,
    PocketShareButton,
    RedditIcon,
    RedditShareButton,
    TwitterIcon,
    TwitterShareButton,
    WeiboIcon,
    WeiboShareButton,
    WhatsappIcon,
    WhatsappShareButton,
    LinkedinShareButton,
} from 'react-share';
import { Context, context } from '../../context/Context';
import LanguageSelector from '../LanguageSelector/LanguageSelector';
import PersistentDrawerLeft from '../Drawer/Drawer';
import authAPI from '../../controllers/authAPI';
import { BreadCrumbsBar } from '../index';
import { APP_TITLE, ExploreTour, HOMEPAGE } from '../../utils/Constants';

const logo = require('../../images/logo.png');

interface HeaderProps {
    authenticatedRoute: boolean;
}
export const HeaderHome = (props: HeaderProps) => {
    const [forceOverlayVisible, setForceOverlayVisible] = useState<boolean>();
    const dropDownRef = useRef(null);
    const [dropdownVisible, setDropdownVisible] = useState(false);

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    const handleLogoutUser = async () => {
        try {
            const logoutResponse = await authAPI.logoutUser();
            localStorage.removeItem('learning_lang_pref');
            localStorage.removeItem('userInfo');
            localStorage.removeItem('xsrf');
            appContext.actions.setUserInfo(undefined);
            appContext.actions.setManualProfileImage('');
            if (logoutResponse.status === 204) {
                setTimeout(() => {
                    history.push('/login');
                }, 800);
            }
        } catch (error) {
            // ignore
        }
    };

    useEffect(() => {
        // nothing
    }, [appContext.state.isLoggedIn]);

    const ProfileMenu = (
        <Menu
            ref={dropDownRef}
            className={`profile-panel ${appContext.state.darkModeOn && 'dark-mode-wrapper-with-outline'}`}
        >
            <Menu.Item
                className={`menu-item ${appContext.state.darkModeOn && 'dark-mode-dropdown-text'}`}
            >
                <NavLink
                    to="/profile"
                    onClick={() => { setForceOverlayVisible(false); }}
                >{trans('header.my_profile')}
                </NavLink>
            </Menu.Item>
            <Menu.Item
                className={`menu-item ${appContext.state.darkModeOn && 'dark-mode-dropdown-text'}`}
            >
                <NavLink
                    to="/profile/settings"
                    onClick={() => { setForceOverlayVisible(false); }}
                >
                    {trans('profile.account_settings')}
                </NavLink>
            </Menu.Item>
            <Menu.Item
                className={`menu-item ${appContext.state.darkModeOn && 'dark-mode-dropdown-text'}`}
            >
                <div className={appContext.state.darkModeOn ? 'dark-mode-dropdown-text' : 'light-mode-dropdown-text'}>{trans('header.dark_mode')}</div>
                <Switch
                    className="dark-mode-switch"
                    checked={appContext.state.darkModeOn}
                    onChange={() => {
                        setForceOverlayVisible(true);
                        appContext.actions.setDarkModeOn(!appContext.state.darkModeOn);
                        setTimeout(
                            () => {
                                setForceOverlayVisible(false);
                            },
                            1000,
                        );
                    }}
                />
            </Menu.Item>
            <Menu.Item
                className={`menu-item ${appContext.state.darkModeOn && 'dark-mode-dropdown-text'}`}
            >
                <NavLink
                    to="/subscription"
                    onClick={() => { return setForceOverlayVisible(false); }}
                >
                    {trans('subscription.my')}
                </NavLink>
            </Menu.Item>
            <Menu.Item
                className={`menu-item ${appContext.state.darkModeOn && 'dark-mode-dropdown-text'}`}
            >
                <button
                    type="button"
                    className="start-tour-button"
                    onClick={() => {
                        const tourSteps = ExploreTour(trans);
                        tourSteps.push({
                            selector: '',
                            content : ({ goTo }: any) => {
                                return (
                                    <>
                                        <div>{trans('welcome_tutorial.explore.content_8')}</div>
                                        <button
                                            className="tutorial-next-button"
                                            type="button"
                                            onClick={() => {
                                                goTo(0);
                                                history.push('/practice');
                                            }}
                                        >
                                            {trans('games.generic.next')}
                                        </button>
                                    </>
                                );
                            },
                            style: {
                                backgroundColor: '#f5f0e2',
                            },
                        });
                        appContext.actions.setCurrentTourSteps(tourSteps);
                        history.push('/explore');
                        appContext.actions.setTourOpenStatus(true);
                        return setForceOverlayVisible(false);
                    }}
                >
                    {trans('welcome_tutorial.show')}
                </button>
            </Menu.Item>
            <Menu.Item
                className={`menu-item ${appContext.state.darkModeOn && 'dark-mode-dropdown-text'}`}
            >
                <NavLink
                    to="#"
                    onClick={() => {
                        setForceOverlayVisible(false);
                        return handleLogoutUser();
                    }}
                >
                    {trans('header.logout')}
                </NavLink>
            </Menu.Item>
        </Menu>
    );

    return (
        <>
            <div>
                <div className={appContext.state.darkModeOn ? 'unique-header dark-mode-blue' : 'unique-header light-mode-blue'}>
                    <PersistentDrawerLeft />
                    <NavLink to="/">
                        <img
                            className="company-logo"
                            alt="company-logo"
                            src={logo}
                        />
                    </NavLink>
                    <NavLink to="/" className="company-name-wrapper">
                        <span
                            className={`company-name ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                        >Sulang
                        </span>
                    </NavLink>
                    <div className="dropdown">
                        <button
                            type="button"
                            className="social-share-button"
                            onClick={() => {
                                setDropdownVisible(!dropdownVisible);
                            }}
                        >
                            <Share
                                className="share-icon"
                            />
                        </button>
                        { dropdownVisible
                        && (
                            <div className="dropdown-content dropdown_menu--animated dropdown_menu-7">
                                <FacebookShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    hashtag="#sulang"
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked Facebook share.',
                                        });
                                    }}
                                >
                                    <FacebookIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                        className="social-icon"
                                    />
                                </FacebookShareButton>
                                <FacebookMessengerShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    redirectUri={HOMEPAGE}
                                    appId="2483426378423934"
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked Facebook Messenger share.',
                                        });
                                    }}
                                >
                                    <FacebookMessengerIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                        className="social-icon"
                                    />
                                </FacebookMessengerShareButton>
                                <LineShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked Line share.',
                                        });
                                    }}
                                >
                                    <LineIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                    />
                                </LineShareButton>
                                <WeiboShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked Weibo share.',
                                        });
                                    }}
                                >
                                    <WeiboIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                    />
                                </WeiboShareButton>
                                <TwitterShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked Twitter share.',
                                        });
                                    }}
                                >
                                    <TwitterIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                    />
                                </TwitterShareButton>
                                <WhatsappShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked WhatsApp share.',
                                        });
                                    }}
                                >
                                    <WhatsappIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                    />
                                </WhatsappShareButton>
                                <RedditShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked Reddit share.',
                                        });
                                    }}
                                >
                                    <RedditIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                    />
                                </RedditShareButton>
                                <PocketShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked Pocket share.',
                                        });
                                    }}
                                >
                                    <PocketIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                    />
                                </PocketShareButton>
                                <LinkedinShareButton
                                    url={HOMEPAGE}
                                    title={APP_TITLE}
                                    translate="true"
                                    className="share-button"
                                    onClick={() => {
                                        ReactGA.event({
                                            category: 'Social Share',
                                            action  : 'User clicked LinkedIn share.',
                                        });
                                    }}
                                >
                                    <LinkedinIcon
                                        size={40}
                                        round
                                        path=""
                                        crossOrigin=""
                                    />
                                </LinkedinShareButton>
                            </div>
                        ) }
                    </div>
                    <div className="centered-header-items">
                        { !appContext.state.isLoggedIn
                    && (
                        <>
                            <NavLink to="/login" className={`sign-in-button ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}>
                                {trans('home.sign_in')}
                            </NavLink>
                            <NavLink to="/register" className={`join-today-button ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}>
                                {trans('home.join_today')}
                            </NavLink>
                            <NavLink to="/purchase" className={`purchase-button ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}>
                                {trans('home.purchase')}
                            </NavLink>
                        </>
                    ) }
                        {
                            appContext.state.isLoggedIn
                        && (
                            <>
                                <NavLink
                                    to="/practice"
                                    className={`purchase-button ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                >
                                    {trans('label.practice')}
                                </NavLink>
                                <NavLink
                                    to="/favorited"
                                    className={`purchase-button ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                >
                                    {trans('label.my_favorited')}
                                </NavLink>
                                <NavLink
                                    to="/explore"
                                    className={`purchase-button ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                >
                                    {trans('home.how_it_works.explore.title')}
                                </NavLink>
                                { appContext.state.userInfo && !appContext.state.userInfo.premium
                                && (
                                    <NavLink
                                        to="/subscription"
                                        className={`purchase-button ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                    >
                                        {trans('home.purchase')}
                                    </NavLink>
                                ) }
                            </>
                        )
                        }
                    </div>
                    <div className={`lang-selector ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}>
                        <LanguageSelector />
                    </div>
                    <div
                        className="profile-button"
                    >
                        { appContext.state.isLoggedIn
                            && (
                                <Dropdown
                                    trigger={['hover']}
                                    visible={forceOverlayVisible}
                                    overlay={ProfileMenu}
                                    placement="bottomCenter"
                                >
                                    {
                                        appContext.state.userInfo && appContext.state.userInfo.profileImage !== ''
                                            ? (
                                                <img
                                                    className={forceOverlayVisible ? 'header-profile-image highlighted' : 'header-profile-image'}
                                                    alt="pi"
                                                    src={appContext.state.userInfo.profileImage}
                                                    onClick={() => { return setForceOverlayVisible(!forceOverlayVisible); }}
                                                    onMouseEnter={() => { setForceOverlayVisible(true); }}
                                                />
                                            )
                                            : (
                                                <>
                                                    {
                                                        appContext.state.manualProfileImage !== ''
                                                            ? (
                                                                <Dropdown overlay={ProfileMenu} placement="bottomCenter">
                                                                    <img
                                                                        className={forceOverlayVisible ? 'header-profile-image highlighted' : 'header-profile-image'}
                                                                        alt="pi"
                                                                        src={appContext.state.manualProfileImage}
                                                                        onClick={() => { return setForceOverlayVisible(!forceOverlayVisible); }}
                                                                        onMouseEnter={() => { setForceOverlayVisible(true); }}
                                                                    />
                                                                </Dropdown>
                                                            )
                                                            : !window.location.pathname.includes('form')
                                                            && (
                                                                <Dropdown overlay={ProfileMenu} placement="bottomCenter">
                                                                    <IconButton
                                                                        className={forceOverlayVisible ? 'header-profile-image fancy-icon-1 highlighted' : 'header-profile-image fancy-icon-1'}
                                                                        style={{ marginTop: '10px' }}
                                                                        color="inherit"
                                                                        onClick={() => { return setForceOverlayVisible(!forceOverlayVisible); }}
                                                                        onMouseEnter={() => { setForceOverlayVisible(true); }}
                                                                    >
                                                                        <PermIdentity
                                                                            fontSize="small"
                                                                        />
                                                                    </IconButton>
                                                                </Dropdown>
                                                            )
                                                    }
                                                </>
                                            )
                                    }
                                </Dropdown>
                            ) }
                    </div>
                </div>
            </div>
            { props.authenticatedRoute
                && <BreadCrumbsBar /> }
        </>
    );
};

export default HeaderHome;
