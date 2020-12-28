import React from 'react';
import { Switch } from 'react-router-dom';
import {
    Home,
    Explore,
    CardDetails,
    Profile,
    Practice,
    Playlist,
    Register,
    Login,
    Checkout,
    Purchase,
    Subscription,
    Games,
    NoMatch,
    RequiredLangForm,
    GoogleCallback,
    AboutUs,
    FAQ,
    Unsubscribe, Feedback,
    Stats
} from '../containers/index';
import PublicRoute from './PublicRoute';
import PrivateRoute from './PrivateRoute';
import RegisterRoute from './RegisterRoute';
import FreeRoute from './FreeRoute';


export const SULANG_ROUTES = {
    HOME                                               : '/',
    REGISTER                                           : '/register',
    LOGIN                                              : '/login',
    OAUTH_CALLBACK                                     : '/oauth2callback',
    ABOUT                                              : '/about',
    MY_ACCOUNT                                         : '/my-account',
    PURCHASE                                           : '/purchase',
    FORM                                               : '/form',
    CHECKOUT                                           : '/checkout',
    TEAM                                               : '/team',
    FAQ                                                : '/faq',
    SUBSCRIPTION                                       : '/subscription',
    FAVORITED                                          : '/favorited',
    PROFILE                                            : '/profile',
    PROFILE_SETTINGS                                   : '/profile/settings',
    EXPLORE                                            : '/explore',
    EXPLORE_$id                                        : '/explore/:id',
    FEEDBACK                                           : '/feedback',
    PRACTICE                                           : '/practice',
    PRACTICE_PLAYLISTS                                 : '/practice/playlists',
    PRACTICE_PLAYLISTS_CREATE                          : '/practice/playlists/create',
    PRACTICE_PLAYLISTS_$id                             : '/practice/playlists/:id',
    PRACTICE_PLAYLISTS_$id_PUBLISH                     : '/practice/playlists/:id/publish',
    PRACTICE_PLAYLISTS_$id_GAMES                       : '/practice/playlists/:id/games',
    PRACTICE_PLAYLISTS_$id_GAMES_FLASHCARDS            : '/practice/playlists/:id/games/flashcards',
    PRACTICE_PLAYLISTS_$id__GAMES_MULTIPLE_CHOICE      : '/practice/playlists/:id/games/multipleChoice',
    PRACTICE_PLAYLISTS_$id__GAMES_MULTIPLE_CHOICE_SCORE: '/practice/playlists/:id/games/multipleChoice/score',
    PRACTICE_PLAYLISTS_$id__GAMES_FLIPMATCH            : '/practice/playlists/:id/games/flipMatch',
    EMAIL_UNSUBSCRIBE                                  : '/unsubscribe/:language',
    STATISTICS                                         : '/stats',
};

const RouteDeclarations: React.FC = () => {
    return (
        <Switch>
            <FreeRoute exacct path={SULANG_ROUTES.EMAIL_UNSUBSCRIBE} component={Unsubscribe} />
            <PublicRoute exact path={SULANG_ROUTES.HOME} component={Home} />
            <PublicRoute exact path={SULANG_ROUTES.REGISTER} component={Register} />
            <PublicRoute exact path={SULANG_ROUTES.LOGIN} component={Login} />
            <PublicRoute
                exact
                path={SULANG_ROUTES.OAUTH_CALLBACK}
                component={GoogleCallback}
            />
            <PublicRoute exact path={SULANG_ROUTES.ABOUT} component="" />
            <PublicRoute exact path={SULANG_ROUTES.PURCHASE} component={Purchase} />
            <RegisterRoute
                exact
                path={SULANG_ROUTES.FORM}
                component={RequiredLangForm}
            />
            <PrivateRoute exact path={SULANG_ROUTES.CHECKOUT} component={Checkout} />
            <PrivateRoute exact path={SULANG_ROUTES.PROFILE} component={Profile} />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PROFILE_SETTINGS}
                component={Profile}
            />
            <PrivateRoute exact path={SULANG_ROUTES.PRACTICE} component={Practice} />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PRACTICE_PLAYLISTS_CREATE}
                component={Playlist}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id}
                component={Playlist}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id_PUBLISH}
                component={Playlist}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id_GAMES}
                component={Games}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id_GAMES_FLASHCARDS}
                component={Games}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id__GAMES_MULTIPLE_CHOICE}
                component={Games}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id__GAMES_MULTIPLE_CHOICE_SCORE}
                component={Games}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id__GAMES_FLIPMATCH}
                component={Games}
            />
            <PrivateRoute exact path={SULANG_ROUTES.EXPLORE} component={Explore} />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.EXPLORE_$id}
                component={CardDetails}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.FEEDBACK}
                component={Feedback}
            />
            <PrivateRoute exact path={SULANG_ROUTES.FAVORITED} component={Explore} />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.SUBSCRIPTION}
                component={Subscription}
            />
            <PrivateRoute
                exact
                path={SULANG_ROUTES.STATISTICS}
                component={Stats}
            />
            <PublicRoute exact path={SULANG_ROUTES.TEAM} component={AboutUs} />
            <PublicRoute exact path={SULANG_ROUTES.FAQ} component={FAQ} />
            <PublicRoute component={NoMatch} />
            <PrivateRoute component={NoMatch} />
        </Switch>
    );
};

export default RouteDeclarations;
