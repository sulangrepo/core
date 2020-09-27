import React from 'react';
import { injectStripe, CardElement } from 'react-stripe-elements';

let stripe = Stripe('');
if (process.env.REACT_APP_STRIPE_KEY) {
    stripe = Stripe(process.env.REACT_APP_STRIPE_KEY);
}

const CheckoutForm = (props: any) => {
    const handleSubmit = (ev: any) => {
    // We don't want to let default form submission happen here, which would refresh the page.
        ev.preventDefault();

        // Use Elements to get a reference to the Card Element mounted somewhere
        // in your <Elements> tree. Elements will know how to find your Card Element
        // becase only one is allowed.
        // See our getElement documentation for more:
        // https://stripe.com/docs/stripe-js/reference#elements-get-element
        const cardElement = props.elements.getElement('card');

        // From here we cal call createPaymentMethod to create a PaymentMethod
        // See our createPaymentMethod documentation for more:
        // https://stripe.com/docs/stripe-js/reference#stripe-create-payment-method
        stripe
            .createPaymentMethod('card', cardElement)
            .then(({ paymentMethod }) => {
                // do nothing
            });

        // You can also use confirmCardPayment with the PaymentIntents API automatic confirmation flow.
        // See our confirmCardPayment documentation for more:
        // https://stripe.com/docs/stripe-js/reference#stripe-confirm-card-payment
        if (process.env.REACT_APP_STRIPE_CLIENT_SECRET) {
            stripe.confirmCardPayment(process.env.REACT_APP_STRIPE_CLIENT_SECRET, {
                payment_method: {
                    card: cardElement,
                },
            });

            // You can also use confirmCardSetup with the SetupIntents API.
            // See our confirmCardSetup documentation for more:
            // https://stripe.com/docs/stripe-js/reference#stripe-confirm-card-setup
            stripe.confirmCardSetup(process.env.REACT_APP_STRIPE_CLIENT_SECRET, {
                payment_method: {
                    card: cardElement,
                },
            });
        }


        // You can also use createToken to create tokens.
        // See our tokens documentation for more:
        // https://stripe.com/docs/stripe-js/reference#stripe-create-token
        // With createToken, you will not need to pass in the reference to
        // the Element. It will be inferred automatically.
        stripe.createToken(cardElement);
        // token type can optionally be inferred if there is only one Element
        // with which to create tokens
        // this.props.stripe.createToken({name: 'Jenny Rosen'});

        // You can also use createSource to create Sources.
        // See our Sources documentation for more:
        // https://stripe.com/docs/stripe-js/reference#stripe-create-source
        // With createSource, you will not need to pass in the reference to
        // the Element. It will be inferred automatically.
        stripe.createSource({
            type : 'card',
            owner: {
                name: 'Jenny Rosen',
            },
        });
    };
    return (
        <form
            onSubmit={handleSubmit}
            style={{ height: '1000px', marginTop: '250px' }}
        >
            {/* <AddressSection /> */}
            <label>
                Card details
                <CardElement style={{ base: { fontSize: '18px' } }} />
            </label>
            <button>Confirm order</button>
        </form>
    );
};

export default injectStripe(CheckoutForm);
