import React, { useContext } from 'react';
import {
    Breadcrumbs, Icon, Typography, makeStyles,
} from '@material-ui/core';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { NavLink, RouteComponentProps, withRouter } from 'react-router-dom';
import { Context, context } from '../../context/Context';
import { RouteParams } from '../../entities/API';
import { capitalizeAll } from '../../utils/Utils';

interface Breadcrumb {
    readonly name: string;
    readonly id?: number;
    readonly path: string;
}

const nameToKeyMap = {
    explore       : 'home.how_it_works.explore.title',
    practice      : 'label.practice',
    favorites     : 'label.my_favorited',
    profile       : 'label.profile',
    subscription  : 'subscription.my',
    playlists     : 'playlists.title',
    games         : 'games.title',
    flashcards    : 'games.flashcards',
    multipleChoice: 'games.multiple_choice',
    flipMatch     : 'games.flip_match',
};
const bcStyle = makeStyles((theme) => {
    return {
        root: {
            padding                       : '0 10px 0 10px',
            top                           : '75px',
            position                      : 'fixed',
            width                         : '100vw',
            zIndex                        : 2,
            [theme.breakpoints.down('md')]: {
                display: 'none',
            },
            '&.hidden': {
                display: 'none',
            },
        },

        icon: {
            display   : 'flex',
            alignItems: 'center',
        },
        link: {
            display       : 'flex',
            alignItems    : 'center',
            textDecoration: 'none',
        },
        text: {
            color     : '#94a8f1',
            fontFamily: 'Electrolize',
            fontSize  : '14px',
        },
    };
}, { name: 'BreadcrumbsBar' });

const buildBreadcrumbLinks = (path: string): Breadcrumb[] => {
    const tokens = path.substring(1).split('/');

    const links = tokens.reduce((result: Breadcrumb[], token: string): Breadcrumb[] => {
        if (token && token.length > 0) {
            if (result.length === 0) {
                result.push({
                    name: token,
                    path: `/${token}`,
                });
            } else {
                const prevLink: Breadcrumb = result[result.length - 1];
                if (Number.isNaN(Number(token))) {
                    result.push({
                        name: token,
                        path: `${prevLink.path}/${token}`,
                    });
                } else {
                    result.push({
                        name: prevLink.name,
                        id  : Number(token),
                        path: `${prevLink.path}/${token}`,
                    });
                }
            }
        }
        return result;
    }, []);


    return links;
};

const BreadcrumbBar = withRouter((props: RouteComponentProps<RouteParams>) => {
    const breadcrumbs = buildBreadcrumbLinks(props.history.location.pathname);
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const classes = bcStyle();

    return (
        <Breadcrumbs
            className={`${clsx(classes.root, breadcrumbs.length <= 0 && 'hidden')} ${appContext.state.darkModeOn ? 'dark-mode-bar' : 'light-mode-bar'}`}
            separator={<Icon fontSize="small">navigate_next</Icon>}
        >
            {breadcrumbs.map((link: Breadcrumb, index: number): JSX.Element => {
                return (
                    <span key={link.name}>
                        {index < breadcrumbs.length - 1
                            ? (
                                <NavLink
                                    to={link.path}
                                    className={`${classes.link} light-mode-stripe-text`}
                                    title=""
                                >
                                    <div className={classes.text}>
                                        {capitalizeAll(trans(nameToKeyMap[link.name] ? nameToKeyMap[link.name] : link.name))}
                                        {link.id ? ` #${link.id}` : ''}
                                    </div>
                                </NavLink>
                            ) : (
                                /* The last link should not be clickable so show it as text */
                                <Typography color="textPrimary">
                                    <div
                                        className={`${classes.text} light-mode-stripe-text`}
                                    >
                                        {nameToKeyMap[link.name] ? capitalizeAll(trans(nameToKeyMap[link.name])) : capitalizeAll(link.name)}
                                        {link.id ? ` #${link.id}` : ''}
                                    </div>
                                </Typography>

                            )}
                    </span>
                );
            })}
        </Breadcrumbs>
    );
});

export default BreadcrumbBar;
