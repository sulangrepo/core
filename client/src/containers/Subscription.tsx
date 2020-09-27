import React, { useEffect, useContext, useState } from 'react';
import ReactGA from 'react-ga';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, DialogContentText,
} from '@material-ui/core';
import { useHistory } from 'react-router-dom';
import {
    AllInclusive, BarChart, MusicNote, Public, Search, SportsEsports,
} from '@material-ui/icons';
import { Context, context } from '../context/Context';
import paymentAPI from '../controllers/paymentAPI';
import {
    StripeCustomerSubscriptionsResponse, StripeSubscription, StripePaymentMethod,
} from '../entities/API';
import { parseError, capitalizeFirst } from '../utils/Utils';
import RingLoader from '../components/RingLoader/RingLoader';
import LoaderInner from '../components/RingLoader/LoaderInner';
import CheckoutForm from './Checkout';

const busukawa = require('../images/ugly_cute.svg');

const Subscription: React.FC = () => {

    const [subscriptionSet, setSubscriptionSet] = useState<Array<StripeSubscription>>([]);
    const [paymentMethodSet, setPaymentMethodSet] = useState<Array<StripePaymentMethod>>([]);
    const [cancelSubscriptionModalVisible, setCancelSubscriptionModalVisible] = useState<boolean>(false);
    const [userSubscriptionDataFetched, setUserSubscriptionDataFetched] = useState<boolean>(false);
    const [userPaymentMethodsFetched, setUserPaymentMethodsFetched] = useState<boolean>(false);
    const [creatingNewPaymentMethod, setCreatingNewPaymentMethod] = useState<boolean>(false);

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();
    // used for updating user info on Premium User change
    const fetchUserSubscriptionData = async () => {
        if (appContext.state.userInfo && appContext.state.userInfo.stripeId) {
            try {
                const stripeCustomerResponse = await paymentAPI.fetchUserStripeInfo(appContext.state.userInfo.stripeId, appContext.state.userInfo.id);
                const subscriptionData: StripeCustomerSubscriptionsResponse = stripeCustomerResponse.data;
                setSubscriptionSet(subscriptionData.subscriptions.data);
            } catch (error) {
                // ignore
            } finally {
                setUserSubscriptionDataFetched(true);
            }
        } else {
            // user doesn't have a stripe id set, immediately set fetch to true
            setUserSubscriptionDataFetched(true);
        }
    };

    const fetchUserPaymentMethods = async () => {
        if (appContext.state.userInfo && appContext.state.userInfo.stripeId) {
            try {
                const pmResponse = await paymentAPI.fetchUserPaymentMethods(appContext.state.userInfo.stripeId, appContext.state.userInfo.id);
                const pmSet: Array<StripePaymentMethod> = pmResponse.data;
                setPaymentMethodSet(pmSet);
            } catch (error) {
                // ignore
            } finally {
                setUserPaymentMethodsFetched(true);
            }
        } else {
            // user doesn't have a stripe id set, immediately set fetch to true
            setUserPaymentMethodsFetched(true);
        }
    };

    const handleCancelSubscription = async () => {
        if (appContext.state.userInfo && subscriptionSet[0].id && appContext.state.userInfo.stripeId) {
            try {
                const cancelMembershipResponse = await paymentAPI.cancelSubscription(
                    appContext.state.userInfo.stripeId,
                    subscriptionSet[0].id,
                    appContext.state.userInfo.id,
                );
                appContext.actions.checkUserAuthentication();
                setSubscriptionSet([]);
                if (cancelMembershipResponse.status === 204) {
                    setCancelSubscriptionModalVisible(false);
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(false);
                    appContext.actions.setCurrentlyStudyingLanguage(appContext.state.userInfo.learning[0]);
                    appContext.actions.setFeedbackMessage('subscription.cancelled');
                }
            } catch (error) {
                setCancelSubscriptionModalVisible(false);
                appContext.actions.setCallerResource('customer');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setFeedbackOpen(true);
                appContext.actions.setErrorExists(true);
            }
        }
    };

    useEffect(
        () => {
            window.scrollTo(0, 0);
            ReactGA.set({ page: history.location.pathname });
            ReactGA.pageview(history.location.pathname);

            if (appContext.state.userInfo) {
                fetchUserSubscriptionData();
                fetchUserPaymentMethods();
            }
        },
        [appContext.state.userInfo],
    );
    return (
        <div className={`subscription-section-wrapper ${appContext.state.darkModeOn ? 'dark-mode-blue' : 'light-mode-background'}`}>
            {
                cancelSubscriptionModalVisible && (
                    <Dialog
                        style={{ position: 'absolute' }}
                        open={cancelSubscriptionModalVisible}
                        onClose={() => {
                            setCancelSubscriptionModalVisible(false);
                        }}
                        aria-labelledby="draggable-dialog-title"
                    >
                        <DialogTitle
                            style={{ cursor: 'move' }}
                            id="draggable-dialog-title"
                        >
                            <div
                                className={`${appContext.state.darkModeOn ? 'dark-mode-blue' : 'light-mode-background light-mode-general-text'}`}
                            >{trans('generic.are_you_sure_cancel')}
                            </div>
                        </DialogTitle>
                        <DialogContent>
                            <DialogContentText>
                                {trans('generic.sad_comment')}
                            </DialogContentText>
                        </DialogContent>
                        <DialogActions>
                            <Button
                                onClick={() => {
                                    setCancelSubscriptionModalVisible(false);
                                }}
                                className="cancel-button"
                            >
                                {capitalizeFirst(trans('profile.cancel'))}
                            </Button>
                            <Button
                                onClick={() => { return handleCancelSubscription(); }}
                                className="delete-contracts-button"
                            >
                                {trans('subscription.unsubscribe')}
                            </Button>
                        </DialogActions>
                    </Dialog>
                )
            }
            { userSubscriptionDataFetched && userPaymentMethodsFetched
                ? (
                    <>
                        { subscriptionSet.length > 0 && paymentMethodSet.length > 0
                            ? (
                                <div className={`plan-section ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-wrapper-standard'}`}>
                                    <div className="plan-details">
                                        <div className="subscription-details">
                                            <div className="plan-name">{subscriptionSet[0].plan.nickname}</div>
                                            <div className="plan-subscription-details">{trans('subscription.monthly_plan')}</div>
                                        </div>
                                        <button
                                            type="button"
                                            className="cancel-subscription-button"
                                            onClick={() => {
                                                setCancelSubscriptionModalVisible(true);
                                                ReactGA.event({
                                                    category: 'Cancel Subscription',
                                                    action  : 'User clicked the Cancel Subscription button.',
                                                });
                                            }}
                                        >{trans('subscription.cancel')}
                                        </button>
                                        <div className="subscription-invoicing">
                                            <div className="next-payment">{`${trans('subscription.next_payment')}`}
                                                <strong className={`charge-amount ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}>
                                                    {` $${subscriptionSet[0].plan.amount / 100}`}
                                                </strong>
                                                <div>
                                                    {` ${trans('subscription.will_be_charged_on')} `}
                                                </div>
                                                <strong className={`charge-date ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}>
                                                    {`${moment.unix(subscriptionSet[0].current_period_end).format('MMMM Do YYYY')}.`}
                                                </strong>
                                            </div>
                                            <div className="automatic-renewal">{trans('subscription.automatic_renewal')}</div>
                                        </div>
                                    </div>
                                    <hr />
                                    <div className={creatingNewPaymentMethod ? 'payment-methods-section-editing' : 'payment-methods-section'}>
                                        { !creatingNewPaymentMethod
                                            ? (
                                                <>
                                                    <div className="methods">
                                                        <div className="payment-method-title">{trans('subscription.payment_methods')}</div>
                                                        {paymentMethodSet.map((paymentMethod: StripePaymentMethod) => {
                                                            return (
                                                                <>
                                                                    <div className="asterics">**** **** **** ****</div>
                                                                    <div className="payment-method-item">
                                                                        {`${trans('subscription.payment_methods.card_ending')} ${paymentMethod.card.last4}`}
                                                                    </div>
                                                                </>
                                                            );
                                                        })}
                                                    </div>
                                                    <div className="update-card-wrapper">
                                                        <button
                                                            type="button"
                                                            className="update-card-button"
                                                            onClick={() => { return setCreatingNewPaymentMethod(true); }}
                                                        >{trans('subscription.update_cards')}
                                                        </button>
                                                    </div>
                                                </>
                                            )
                                            : (
                                                <div className="payment-section">
                                                    <div className="payment-container">
                                                        <div className="back-to-cards-wrapper">
                                                            <button
                                                                className={`back-to-cards-button ${appContext.state.darkModeOn && 'light-mode-general-text'}`}
                                                                type="button"
                                                                onClick={() => { setCreatingNewPaymentMethod(false); }}
                                                            >
                                                                {trans('subscription.back_to_cards')}
                                                            </button>
                                                        </div>
                                                        <CheckoutForm
                                                            checkoutMessage="subscription.add_card"
                                                            checkoutType="add_card"
                                                            paymentMethodSet={paymentMethodSet}
                                                            subscriptionSet={subscriptionSet}
                                                            userInfo={appContext.state.userInfo}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                    </div>
                                </div>
                            )
                            : (
                                <>
                                    <img src={busukawa} alt="unsubscribed" className="angry-image" />
                                    <div className="unsubscribed-user">
                                        <div className="unsubscribed-user-title">{trans('subscription.basic_user')}</div>
                                        <div className="unsubscribed-user-description">{trans('subscription.basic_user_description')}</div>
                                        <div className="price">{trans('purchase.sulang_expert.price')}</div>
                                        <div className="cancel-anytime">{trans('purchase.sulang_expert.cancel_anytime')}</div>
                                        <div className="price-slashed">{trans('purchase.sulang_expert.price_slashed')}</div>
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
                                        <div className="payment-section">
                                            <div className="payment-container">
                                                <CheckoutForm
                                                    checkoutMessage="purchase.pay"
                                                    checkoutType="activate"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                    </>
                )
                : (
                    <div className="loader">
                        <LoaderInner>
                            <RingLoader />
                        </LoaderInner>
                    </div>
                )}
        </div>
    );
};

export default Subscription;
