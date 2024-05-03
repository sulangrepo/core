import React, { useState, useContext } from 'react';
import {
    useStripe, useElements, CardElement,
} from '@stripe/react-stripe-js';
import { StripeCardElementOptions, StripeError } from '@stripe/stripe-js';
import { useTranslation } from 'react-i18next';
import { NavLink, useHistory } from 'react-router-dom';
import { context, Context } from '../context/Context';
import paymentAPI from '../controllers/paymentAPI';
import { capitalizeFirst } from '../utils/Utils';
import { StripePaymentMethod, StripeSubscription, UserData } from '../entities/API';

// Make sure to call `loadStripe` outside of a component’s render to avoid
// recreating the `Stripe` object on every render.

const CARD_OPTIONS: StripeCardElementOptions = {
    iconStyle: 'solid',
    style    : {
        base: {
            iconColor          : '#c4f0ff',
            color              : '#6772e5',
            fontFamily         : 'Roboto, Open Sans, Segoe UI, sans-serif',
            fontSize           : '16px',
            fontSmoothing      : 'antialiased',
            ':-webkit-autofill': { color: '#6772e5' },
            '::placeholder'    : { color: '#6772e5' },
        },
        invalid: {
            iconColor: '#ffc7ee',
            color    : '#ffc7ee',
        },
    },
};

const SubmitButton = ({
    processing, error, children, disabled,
}) => {
    return (
        <button
            className={`SubmitButton ${error ? 'SubmitButton--error' : ''}`}
            type="submit"
            disabled={processing || disabled}
        >
            {processing ? 'Processing...' : children}
        </button>
    );
};

const ErrorMessage = ({ children }) => {
    return (
        <div className="ErrorMessage" role="alert">
            <svg width="16" height="16" viewBox="0 0 17 17">
                <path
                    fill="#FFF"
                    d="M8.5,17 C3.80557963,17 0,13.1944204 0,8.5 C0,3.80557963 3.80557963,0 8.5,0 C13.1944204,0 17,3.80557963 17,8.5 C17,13.1944204 13.1944204,17 8.5,17 Z"
                />
                <path
                    fill="#fd3168"
                    d="M8.5,7.29791847 L6.12604076,4.92395924 C5.79409512,4.59201359 5.25590488,4.59201359 4.92395924,4.92395924 C4.59201359,5.25590488 4.59201359,5.79409512 4.92395924,6.12604076 L7.29791847,8.5 L4.92395924,10.8739592 C4.59201359,11.2059049 4.59201359,11.7440951 4.92395924,12.0760408 C5.25590488,12.4079864 5.79409512,12.4079864 6.12604076,12.0760408 L8.5,9.70208153 L10.8739592,12.0760408 C11.2059049,12.4079864 11.7440951,12.4079864 12.0760408,12.0760408 C12.4079864,11.7440951 12.4079864,11.2059049 12.0760408,10.8739592 L9.70208153,8.5 L12.0760408,6.12604076 C12.4079864,5.79409512 12.4079864,5.25590488 12.0760408,4.92395924 C11.7440951,4.59201359 11.2059049,4.59201359 10.8739592,4.92395924 L8.5,7.29791847 L8.5,7.29791847 Z"
                />
            </svg>
            {children}
        </div>
    );
};

const CardField = ({ onChange }) => {
    return (
        <div className="FormRow">
            <CardElement options={CARD_OPTIONS} onChange={onChange} />
        </div>
    );
};

const Field = ({
    label,
    id,
    type,
    placeholder,
    required,
    autoComplete,
    value,
    onChange,
}) => {
    return (
        <div className="FormRow">
            <label htmlFor={id} className="FormRowLabel">
                {label}
            </label>
            <input
                className="FormRowInput"
                id={id}
                type={type}
                placeholder={placeholder}
                required={required}
                autoComplete={autoComplete}
                value={value}
                onChange={onChange}
            />
        </div>
    );
};

interface PaymentFormProps {
    checkoutType: string;
    checkoutMessage: string;
    userInfo?: UserData;
    paymentMethodSet?: Array<StripePaymentMethod>;
    subscriptionSet?: Array<StripeSubscription>;
}
const CheckoutForm = (props: PaymentFormProps) => {
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState<StripeError|null|undefined>(null);
    const [processing, setProcessing] = useState(false);
    const [paymentComplete, setPaymentComplete] = useState<boolean>(false);
    const [billingDetails, setBillingDetails] = useState({
        email: '',
        phone: '',
        name : '',
    });

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    const handleSubmission = async (event) => {
        // Block native form submission.
        event.preventDefault();

        if (!stripe || !elements) {
        // Stripe.js has not loaded yet. Make sure to disable
        // form submission until Stripe.js has loaded.
            return;
        }

        // Get a reference to a mounted CardElement. Elements knows how
        // to find your CardElement because there can only ever be one of
        // each type of element.

        setProcessing(true);
        if (props.checkoutType === 'activate') {
            // handle add card
            const cardElement = elements.getElement(CardElement);

            if (cardElement) {
                // first create payment method via stripe API
                const paymentMethodResponse = await stripe.createPaymentMethod({
                    type           : 'card',
                    card           : cardElement,
                    billing_details: billingDetails,
                });
                // if successful, attempt to create Stripe customer with provided email
                if (paymentMethodResponse && paymentMethodResponse.paymentMethod
                    && appContext.state.userInfo && appContext.state.userInfo.email === billingDetails.email) {
                    try {
                        const stripeCustomer = await paymentAPI.createPayingCustomer({
                            email          : billingDetails.email,
                            paymentMethodId: paymentMethodResponse.paymentMethod.id,
                        });
                        // if successful, create subscription for new premium customer
                        if (stripeCustomer.status === 201) {
                            try {
                                const subscriptionCreationResponse = await paymentAPI.createSubscription(stripeCustomer.data.id.toString());
                                if (subscriptionCreationResponse.status === 201) {
                                    // if payment succeeded
                                    setProcessing(false);
                                    setPaymentComplete(true);
                                    appContext.actions.checkUserAuthentication();
                                }
                            } catch (createSubscriptionError) {
                                setProcessing(false);
                                setError(createSubscriptionError);
                            }
                        }
                    } catch (customerCreateError) {
                        setProcessing(false);
                        setError(customerCreateError);
                    }
                } else if (appContext.state.userInfo && appContext.state.userInfo.email !== billingDetails.email) {
                    appContext.actions.setFeedbackMessage('feedback.error.different_emails');
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(true);
                    setProcessing(false);
                } else {
                    appContext.actions.setFeedbackMessage('feedback.error.database_error');
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(true);
                    setProcessing(false);
                }
            }
        } else {
            // handle adding card
            // eslint-disable-next-line no-lonely-if
            if (props.paymentMethodSet) {
                const cardElement = elements.getElement(CardElement);
                if (cardElement) {
                    const baDetails = props.paymentMethodSet[0].billing_details;
                    delete baDetails.address;
                    // create a payment method with assciated billing details from previous data
                    const paymentMethodResponse = await stripe.createPaymentMethod({
                        type           : 'card',
                        card           : cardElement,
                        billing_details: baDetails,

                    });
                    if (paymentMethodResponse.error && paymentMethodResponse.error.message) {
                        appContext.actions.setFeedbackMessage(paymentMethodResponse.error.message);
                        appContext.actions.setFeedbackOpen(true);
                        appContext.actions.setErrorExists(true);
                        setProcessing(false);
                    } else if (props.subscriptionSet && paymentMethodResponse.paymentMethod && props.userInfo) {
                        try {
                            const paymentIntentResponse = await paymentAPI.createAndSetupIntent(
                                props.subscriptionSet[0].customer.id,
                                paymentMethodResponse.paymentMethod.id,
                            );
                            if (paymentIntentResponse.status === 201) {
                                // if payment succeeded
                                const confirmSetupIntentResponse = await paymentAPI.confirmSetupIntent(
                                    paymentIntentResponse.data.id,
                                    paymentMethodResponse.paymentMethod.id,
                                );
                                if (confirmSetupIntentResponse.status === 201) {
                                    setProcessing(false);
                                    setPaymentComplete(true);
                                }
                            }
                        } catch (setupIntentError) {
                            setProcessing(false);
                            setError(setupIntentError);
                        }
                    }
                } else {
                    // do nothing
                }
            }
        }
    };

    return paymentComplete ? (
        <div className="Result">
            <div className="ResultTitle" role="alert">{trans('purchase.payment_successful')}</div>
            <div className="ResultDescription" role="alert">{trans('purchase.payment_successful_message')}</div>
            <button type="button" className="PremiumButton" onClick={() => { history.push('/explore'); }}>{trans('purchase.explore_premium')}</button>
        </div>
    ) : (
        <>
            {appContext.state.isLoggedIn
                ? (
                    <form className="Form" onSubmit={handleSubmission}>
                        { props.checkoutType === 'activate'
                        && (
                            <fieldset className="FormGroup">
                                <Field
                                    label={trans('label.full_name')}
                                    id="name"
                                    type="text"
                                    placeholder=""
                                    required
                                    autoComplete="name"
                                    value={billingDetails.name}
                                    onChange={(e) => {
                                        setBillingDetails({ ...billingDetails, name: e.target.value });
                                    }}
                                />
                                <Field
                                    label={trans('label.email')}
                                    id="email"
                                    type="email"
                                    placeholder={appContext.state.userInfo ? appContext.state.userInfo.email : 'Jane Doe'}
                                    required
                                    autoComplete="email"
                                    value={billingDetails.email}
                                    onChange={(e) => {
                                        setBillingDetails({ ...billingDetails, email: e.target.value });
                                    }}
                                />
                                <Field
                                    label={trans('label.phone')}
                                    id="phone"
                                    type="tel"
                                    placeholder="(800) 123-4567"
                                    required
                                    autoComplete="tel"
                                    value={billingDetails.phone}
                                    onChange={(e) => {
                                        setBillingDetails({ ...billingDetails, phone: e.target.value });
                                    }}
                                />
                            </fieldset>
                        )}
                        <fieldset className="FormGroup">
                            <CardField
                                onChange={(e) => {
                                    setError(e.error);
                                }}
                            />
                        </fieldset>
                        {error && <ErrorMessage>{error.message ? error.message : ''}</ErrorMessage>}
                        <SubmitButton processing={processing} error={error} disabled={!stripe}>
                            {trans(props.checkoutMessage)}
                        </SubmitButton>
                    </form>
                )
                : (
                    <div className="login-checkout">
                        {capitalizeFirst(trans('purchase.login_first_to_purchase'))}<NavLink className="login-button" to="/login">{trans('purchase.login_first_please')}</NavLink>
                    </div>
                )}
        </>
    );
};

export default CheckoutForm;
