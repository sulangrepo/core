// import React from 'react';
// import { Switch, Route } from 'react-router-dom';
// // import {
// //     Home,
// //     Explore,
// //     CardDetails,
// //     Profile,
// //     Practice,
// //     Playlist,
// //     Register,
// //     Login,
// //     Checkout,
// //     Purchase,
// //     Subscription,
// //     Games,
// //     NoMatch,
// //     RequiredLangForm,
// //     GoogleCallback,
// //     AboutUs,
// //     FAQ,
// //     Unsubscribe, Feedback,
// //     Stats,
// // } from '../containers/index';
// // import Route from './Route';
// // import Route from './Route';
// // import Route from './Route';
// // import Route from './Route';

// export const SULANG_ROUTES = {
//     HOME                                               : '/',
//     REGISTER                                           : '/register',
//     LOGIN                                              : '/login',
//     OAUTH_CALLBACK                                     : '/oauth2callback',
//     ABOUT                                              : '/about',
//     MY_ACCOUNT                                         : '/my-account',
//     PURCHASE                                           : '/purchase',
//     FORM                                               : '/form',
//     CHECKOUT                                           : '/checkout',
//     TEAM                                               : '/team',
//     FAQ                                                : '/faq',
//     SUBSCRIPTION                                       : '/subscription',
//     FAVORITED                                          : '/favorited',
//     PROFILE                                            : '/profile',
//     PROFILE_SETTINGS                                   : '/profile/settings',
//     EXPLORE                                            : '/explore',
//     EXPLORE_$id                                        : '/explore/:id',
//     FEEDBACK                                           : '/feedback',
//     PRACTICE                                           : '/practice',
//     PRACTICE_PLAYLISTS                                 : '/practice/playlists',
//     PRACTICE_PLAYLISTS_CREATE                          : '/practice/playlists/create',
//     PRACTICE_PLAYLISTS_$id                             : '/practice/playlists/:id',
//     PRACTICE_PLAYLISTS_$id_PUBLISH                     : '/practice/playlists/:id/publish',
//     PRACTICE_PLAYLISTS_$id_GAMES                       : '/practice/playlists/:id/games',
//     PRACTICE_PLAYLISTS_$id_GAMES_FLASHCARDS            : '/practice/playlists/:id/games/flashcards',
//     PRACTICE_PLAYLISTS_$id__GAMES_MULTIPLE_CHOICE      : '/practice/playlists/:id/games/multipleChoice',
//     PRACTICE_PLAYLISTS_$id__GAMES_MULTIPLE_CHOICE_SCORE: '/practice/playlists/:id/games/multipleChoice/score',
//     PRACTICE_PLAYLISTS_$id__GAMES_FLIPMATCH            : '/practice/playlists/:id/games/flipMatch',
//     EMAIL_UNSUBSCRIBE                                  : '/unsubscribe/:language',
//     STATISTICS                                         : '/stats',
// };

// export default (
//     <Switch>
//         <Route
//             exacct
//             path={SULANG_ROUTES.EMAIL_UNSUBSCRIBE}
//             // component={Unsubscribe}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.HOME}
//             // component={Home}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.REGISTER}
//             // component={Register}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.LOGIN}
//             // component={Login}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.OAUTH_CALLBACK}
//             // component={GoogleCallback}
//         />
//         <Route exact path={SULANG_ROUTES.ABOUT} component="" />
//         <Route
//             exact
//             path={SULANG_ROUTES.PURCHASE}
//             // component={Purchase}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.FORM}
//             // component={RequiredLangForm}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.CHECKOUT}
//             // component={Checkout}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PROFILE}
//             // component={Profile}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PROFILE_SETTINGS}
//             // component={Profile}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE}
//             // component={Practice}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE_PLAYLISTS_CREATE}
//             // component={Playlist}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id}
//             // component={Playlist}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id_PUBLISH}
//             // component={Playlist}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id_GAMES}
//             // component={Games}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id_GAMES_FLASHCARDS}
//             // component={Games}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id__GAMES_MULTIPLE_CHOICE}
//             // component={Games}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id__GAMES_MULTIPLE_CHOICE_SCORE}
//             // component={Games}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.PRACTICE_PLAYLISTS_$id__GAMES_FLIPMATCH}
//             // component={Games}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.EXPLORE}
//             // component={Explore}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.EXPLORE_$id}
//             // component={CardDetails}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.FEEDBACK}
//             // component={Feedback}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.FAVORITED}
//             // component={Explore}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.SUBSCRIPTION}
//             // component={Subscription}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.STATISTICS}
//             // component={Stats}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.TEAM}
//             // component={AboutUs}
//         />
//         <Route
//             exact
//             path={SULANG_ROUTES.FAQ}
//             // component={FAQ}
//         />
//         {/* <Route component={NoMatch} />
//             <Route component={NoMatch} /> */}
//     </Switch>
// );
