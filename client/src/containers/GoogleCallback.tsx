import React, { useEffect, useContext } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { Context, context } from '../context/Context';
import authAPI from '../controllers/authAPI';

const GoogleCallback: React.FC = () => {

    const appContext: Context = useContext(context);
    const { push } = useHistory();
    const location = useLocation();

    useEffect(() => {
        const params = location.search.substring(1).split('&');
        const paramsMap: any = params.reduce((map: any, param: any) => {
            // split the param into name/value pair
            const [name, value] = param.split('=');
            map[name] = value;
            return map;
        }, {});

        const handleCallback = async (code: string, parsedState: string) => {
            try {
                const decoded = decodeURIComponent(code);
                const response = await authAPI.loginGoogleUSer(decoded, parsedState);
                localStorage.setItem('userInfo', JSON.stringify(response.data));
                localStorage.setItem('xsrf', response.data.xsrf);
                appContext.actions.checkUserAuthentication();
                push('/explore');
            } catch (error) {
                // ignore
            }
        };
        handleCallback(paramsMap.code, paramsMap.state);
    }, [push]);
    return <></>;
};

export default GoogleCallback;
