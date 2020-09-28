import React, { useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ReactGA from 'react-ga';
import { useHistory } from 'react-router-dom';
import { FAQ_SET } from '../utils/Constants';
import { context, Context } from '../context/Context';

const FAQ: React.FC = () => {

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
        <div className="faq-wrapper">
            <div className="faq-title">{trans('footer.company.faq')}</div>
            <div className="faq-meaning">{trans('faq.meaning')}</div>
            <div className="faq-area">
                {
                    FAQ_SET.map((faq: any) => {
                        return (
                            <div className="ind-fac">
                                <div className="question">{trans(faq.key)}</div>
                                <div className="answer">{trans(faq.response)}</div>
                            </div>
                        );
                    })
                }
            </div>
        </div>
    );
};

export default FAQ;
