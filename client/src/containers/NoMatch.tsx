import React, { useEffect, useContext } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ReactGA from 'react-ga';
import { Context, context } from '../context/Context';

const notFound = require('../images/serves_you_right.svg');

const NoMatch: React.FC = () => {

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);

    }, [history.location.pathname]);

    return (
        <div className="no-match-wrapper">
            <div className="no-match-content">
                <img alt="not-found" src={notFound} className="not-found-image" />
                <div className="uh-oh-header">{trans('feedback.error.page_not_found')}</div>
            </div>
        </div>
    );
};

export default NoMatch;
