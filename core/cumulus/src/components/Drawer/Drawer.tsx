import React, { useContext, useState, useCallback } from 'react';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemText from '@material-ui/core/ListItemText';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaBars } from 'react-icons/fa';
import { Drawer } from '@material-ui/core';
import ReactGA from 'react-ga';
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
import useDrawerStyles from './DrawerStyles';
import { Context, context } from '../../context/Context';
import { APP_TITLE, HOMEPAGE } from '../../utils/Constants';

const logo = require('../../images/logo.png');

const PersistentDrawerLeft: React.FC = () => {

    const classes = useDrawerStyles();
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const [visible, setVisible] = useState(false);

    const drawerChange = useCallback(() => {
        if (visible) {
            setVisible(false);
        } else {
            setVisible(true);
        }
    }, [visible]);

    return (
        <div className={classes.root}>
            <FaBars type="primary" size="1.5em" onClick={drawerChange} className={classes.bar} />
            <Drawer
                className={classes.drawer}
                anchor="left"
                onClose={() => { return setVisible(false); }}
                open={visible}
            >
                <List className={classes.menuItemList}>
                    <>
                        { !appContext.state.isLoggedIn
                    && (
                        <>
                            <div className="drawer-header-wrapper">
                                <img
                                    alt="drawer-logo"
                                    className="drawer-logo"
                                    src={logo}
                                />
                                <div className="company-name">{trans('app.title')}</div>
                            </div>
                            <NavLink to="/">
                                <ListItem className={classes.menuItem} button key="Home">
                                    <div className="menu-item-wrapper">
                                        <ListItemText
                                            primary={trans('label.home')}
                                            className={classes.listItemText}
                                        />
                                    </div>
                                </ListItem>
                            </NavLink>
                            <NavLink to="/login">
                                <ListItem className={classes.menuItem} button key="Login">
                                    <div className="menu-item-wrapper">
                                        <ListItemText
                                            primary={trans('home.sign_in')}
                                            className={classes.listItemText}
                                        />
                                    </div>
                                </ListItem>
                            </NavLink>
                            <NavLink to="/register">
                                <ListItem button key="Register" className={classes.menuItem}>
                                    <div className="menu-item-wrapper">
                                        <ListItemText
                                            primary={trans('home.join_today')}
                                            className={classes.listItemText}
                                        />
                                    </div>
                                </ListItem>
                            </NavLink>
                            <NavLink to="/purchase">
                                <ListItem button key="Purchase" className={classes.menuItem}>
                                    <div className="menu-item-wrapper">
                                        <ListItemText
                                            primary={trans('home.purchase')}
                                            className={classes.listItemText}
                                        />
                                    </div>
                                </ListItem>
                            </NavLink>
                            <hr className="drawer-divider" />
                            <div className="share-title">{trans('social.share')}</div>
                            <div className="social-drawer-wrapper">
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
                        </>
                    ) }
                        { appContext.state.userInfo && !appContext.state.userInfo.premium
                        && (
                            <NavLink to="/subscription">
                                <ListItem button key="Purchase" className={classes.menuItem}>
                                    <div className="menu-item-wrapper">
                                        <ListItemText
                                            primary={trans('home.purchase')}
                                            className={classes.listItemText}
                                        />
                                    </div>
                                </ListItem>
                            </NavLink>
                        ) }
                        {
                            appContext.state.isLoggedIn
                        && (
                            <>
                                <NavLink to="/profile">
                                    <ListItem button key="Profile" className={classes.menuItem}>
                                        <div className="menu-item-wrapper">
                                            <ListItemText
                                                primary={trans('header.my_profile')}
                                                className={classes.listItemText}
                                            />
                                        </div>
                                    </ListItem>
                                </NavLink>
                                <NavLink to="/explore">
                                    <ListItem button key="Purchase" className={classes.menuItem}>
                                        <div className="menu-item-wrapper">
                                            <ListItemText
                                                primary={trans('home.how_it_works.explore.title')}
                                                className={classes.listItemText}
                                            />
                                        </div>
                                    </ListItem>
                                </NavLink>
                                <NavLink to="/favorited">
                                    <ListItem button key="Favorited" className={classes.menuItem}>
                                        <div className="menu-item-wrapper">
                                            <ListItemText
                                                primary={trans('label.my_favorited')}
                                                className={classes.listItemText}
                                            />
                                        </div>
                                    </ListItem>
                                </NavLink>
                                <NavLink to="/practice">
                                    <ListItem button key="Practice" className={classes.menuItem}>
                                        <div className="menu-item-wrapper">
                                            <ListItemText
                                                primary={trans('label.practice')}
                                                className={classes.listItemText}
                                            />
                                        </div>
                                    </ListItem>
                                </NavLink>
                                <div className={classes.socialMobile}>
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
                            </>
                        )
                        }
                    </>
                </List>
            </Drawer>
        </div>
    );
};

export default PersistentDrawerLeft;
