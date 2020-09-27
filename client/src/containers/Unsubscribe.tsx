import React, { useEffect, useState, useContext } from 'react';
import ReactGA from 'react-ga';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import usersAPI from '../controllers/usersAPI';
import { context, Context } from '../context/Context';

const Unsubscribe: React.FC = () => {
    const [unsubscribeSuccess, setUnsubscribeSuccess] = useState(false);
    const location = useLocation();
    const language = location.pathname.split('/')[2];
    const token = location.pathname.split('/')[3];

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(language);

    useEffect(() => {
        appContext.actions.setCurrentLanguage(language);
        if (token !== '') {
            const invokeUnsubscribeEmail = async () => {
                try {
                    const unsubscribeResponse = await usersAPI.unsubscribeUserFromEmails(token);
                    if (unsubscribeResponse.status === 201) {
                        setUnsubscribeSuccess(true);
                    }

                } catch (error) {
                    // send to Google Analytics
                    ReactGA.event({
                        category: 'Email Unsubscribe Failure',
                        action  : `User with code ${token} failed to unsubscribe from email notifications.`,
                    });

                }
            };
            invokeUnsubscribeEmail();
        }

    }, [language, token]);
    return (
        <div className="unsubscribe-wrapper">
            { unsubscribeSuccess
            && <div className="unsubscribe-success">{trans('user.unsubscribe.success')}</div> }
        </div>
    );
};

export default Unsubscribe;
