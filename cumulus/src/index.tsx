/* eslint-disable no-multi-str */

import React from 'react';
import ReactDOM from 'react-dom';
import ReactGA from 'react-ga';
import { BrowserRouter } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import App from './App';
import registerServiceWorker from './registerServiceWorker';
import { ContextProvider } from './context/Context';
import TranslationProvider from './components/TranslationProvider/TranslationProvider';
import { TourComponent } from './components';

require('dotenv').config();

if (!process.env.REACT_APP_API_URL
    || !process.env.REACT_APP_STRIPE_KEY
    || !process.env.REACT_APP_STRIPE_CLIENT_SECRET
    || !process.env.REACT_APP_GA_TRACKING_ID
    || !process.env.REACT_APP_FACEBOOK_APP_ID) {
    throw new Error('Failed to render application. Missing REACT_APP_STRIPE_KEY,\
    REACT_APP_STRIPE_CLIENT_SECRET, REACT_APP_GA_TRACKING_ID, REACT_APP_API_URL,\
    REACT_APP_FACEBOOK_APP_ID.');
}

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_KEY);
const trackingId = process.env.REACT_APP_GA_TRACKING_ID; // Replace with your Google Analytics tracking ID
ReactGA.initialize(trackingId, { debug: false });

ReactDOM.render(
    <BrowserRouter>
        <ContextProvider>
            <TranslationProvider>
                <Elements stripe={stripePromise}>
                    <App />
                    <TourComponent />
                </Elements>
            </TranslationProvider>
        </ContextProvider>
    </BrowserRouter>,
    document.getElementById('root'),
);



// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
registerServiceWorker();
