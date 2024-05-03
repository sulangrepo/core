import React, { useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ReactGA from 'react-ga';
import { useHistory } from 'react-router-dom';
import {
    Public, SportsEsports, MusicNote, Search, BarChart, AllInclusive,
} from '@material-ui/icons';
import { Helmet } from 'react-helmet';
import { Context, context } from '../context/Context';
import CheckoutForm from './Checkout';

const sweetTooth = require('../images/sweet_tooth.svg');

const Purchase: React.FC = () => {

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    if (appContext.state.userInfo && appContext.state.userInfo.premium) {
        history.push('/explore');
    }

    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);

    }, [history.location.pathname]);

    return (
        <>
            <Helmet>
                <title>Sulang - Upgrade</title>
                <meta name="title" content="Sulang - Upgrade" />
                <meta name="description" content="Want more features? Upgrade to Sulang Premium today!" />
                <meta property="og:url" content="https://sulang.io/purchase" />
                <meta property="og:title" content="Sulang - Upgrade" />
                <meta property="og:description" content="Want more features? Upgrade to Sulang Premium today!" />
                <meta property="twitter:url" content="https://sulang.io/purchase" />
                <meta property="twitter:title" content="Sulang - Register" />
                <meta property="twitter:description" content="Want more features? Upgrade to Sulang Premium today!" />
            </Helmet>
            <div className="view-1-purchase">
                <div className="main-section-1">
                    <div className="slogan">{trans('purchase.sulang_premium')}</div>
                    <div className="company-catchphrase">{trans('puchase.catchphrase')}</div>
                    <div className="puchase-section">
                        <div className="sulang-expert-container">
                            <div className="great-deal">{trans('purchase.great_deal')}</div>
                            <div className="title-box">{trans('purchase.sulang_expert.title')}</div>
                            <div className="price">{trans('purchase.sulang_expert.price')}</div>
                            <div className="cancel-anytime">{trans('purchase.sulang_expert.cancel_anytime')}</div>
                            <div className="price-slashed">{trans('purchase.sulang_expert.price_slashed')}</div>
                            <div className="benefits-list-wrapper">
                                <div className="benefit">
                                    <Public
                                        className="benefit-icon"
                                    />
                                    {trans('purchase.sulang_expert.benefit_1')}
                                </div>
                                <div className="benefit">
                                    <SportsEsports
                                        className="benefit-icon"
                                    />
                                    {trans('purchase.sulang_expert.benefit_2')}
                                </div>
                                <div className="benefit">
                                    <BarChart
                                        className="benefit-icon"
                                    />
                                    {trans('purchase.sulang_expert.benefit_3')}
                                </div>
                                <div className="benefit">
                                    <MusicNote
                                        className="benefit-icon"
                                    />
                                    {trans('purchase.sulang_expert.benefit_5')}
                                </div>
                                <div className="benefit">
                                    <Search
                                        className="benefit-icon"
                                    />
                                    {trans('purchase.sulang_expert.benefit_6')}
                                </div>
                                <div className="benefit">
                                    <AllInclusive
                                        className="benefit-icon"
                                    />
                                    {trans('purchase.sulang_expert.benefit_4')}
                                </div>
                            </div>
                            <img src={sweetTooth} alt="sulang-expert" className="sulang-expert-image" />
                            <div className="button-wrapper">
                                <button
                                    type="button"
                                    className="buy-sulang-expert-button hover-forward"
                                    onClick={() => { window.scrollBy(0, 500); }}
                                >{trans('purchase.sulang_expert.buy_now')}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="payment-section">
                        <div className="payment-container">
                            <CheckoutForm
                                checkoutMessage="purchase.pay"
                                checkoutType="activate"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Purchase;
