import React, { useContext, useEffect } from 'react';
import { Context, context } from '../../context/Context';
import { i18n } from '../../i18n/i18n';

/**
 * This is a simple component to wrap the app inside a translation provider.
 * All this component does is listen to the state's currentLanguage and update
 * i18n's current language. When i18n's current language is changed, it should trigger the UI where
 * translation is used to be updated
 */
const TranslationProvider: React.FC = ({ children }: React.Props<any>) => {
    const { state } = useContext<Context>(context);

    useEffect(() => {
        i18n.changeLanguage(state.currentLanguage.code);
    }, [state.currentLanguage]);

    return <>{children}</>;
};

export default TranslationProvider;
