import React, { useContext, useEffect } from 'react';
import { Route, useHistory } from 'react-router-dom';
import {
    Snackbar, SnackbarContent, IconButton, Icon,
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import CloseIcon from '@material-ui/icons/Close';
import { Context, context } from '../context/Context';
import genericStyle from './GenericStyle';
import { Footer, HeaderHome } from '../components/index';
import { capitalizeFirst, translateGenericResourceMessage } from '../utils/Utils';

const PublicRoute: Route = ({ component: Component, ...rest }) => {
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const classes = genericStyle();
    const history = useHistory();
    useEffect(
        () => {
            if (appContext.state.userInfo && appContext.state.userInfo.studiesVerified) {
                history.push('/explore');
            } if (appContext.state.userInfo && !appContext.state.userInfo.studiesVerified) {
                history.push('/form');
            }
        },
        [appContext.state.userInfo, history],
    );
    return (
        <Route
            {...rest}
            render={(props) => {
                return (
                    <>
                        <Snackbar
                            anchorOrigin={{
                                vertical  : 'top',
                                horizontal: 'center',
                            }}
                            open={appContext.state.feedbackOpen}
                            autoHideDuration={6000}
                            onClose={() => { return appContext.actions.setFeedbackOpen(false); }}
                        >
                            <SnackbarContent
                                className={appContext.state.errorExists ? 'snack-override-2' : 'snack-override'}
                                aria-describedby="client-snackbar"
                                message={(
                                    <span id="client-snackbar" className={classes.message}>
                                        <Icon className={classes.iconVariant} />
                                        {appContext.state.feedbackMessage ? trans(appContext.state.feedbackMessage, { field_name: capitalizeFirst(trans(translateGenericResourceMessage(appContext.state.callerResource))) }) : ''}
                                    </span>
                                )}
                                action={[
                                    <IconButton
                                        key="close"
                                        aria-label="close"
                                        color="inherit"
                                        onClick={() => { return appContext.actions.setFeedbackOpen(false); }}
                                    >
                                        <CloseIcon className={classes.icon} />
                                    </IconButton>,
                                ]}
                            />
                        </Snackbar>
                        <HeaderHome
                            authenticatedRoute={false}
                        />
                        <Component {...props} />
                        <Footer />
                    </>
                );
            }}
        />
    );
};

export default PublicRoute;
