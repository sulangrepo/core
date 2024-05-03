import React, { useContext } from 'react';
import Tour from 'reactour';
import { disableBodyScroll, enableBodyScroll } from 'body-scroll-lock';
import { useLocation } from 'react-router-dom';
import { Context, context } from '../../context/Context';

const TourComponent: React.FC = () => {

    const appContext: Context = useContext(context);
    const disableBody = (target) => { return disableBodyScroll(target); };
    const enableBody = (target) => { return enableBodyScroll(target); };
    const location = useLocation();

    const closeTour = () => {
        appContext.actions.closeTour();
    };

    return (
        <div>
            <Tour
                onRequestClose={() => { closeTour(); }}
                steps={appContext.state.currentTourSteps}
                isOpen={appContext.state.isTourOpen}
                maskClassName="mask"
                disableFocusLock
                className="helper sulang-tour"
                rounded={5}
                accentColor="FED5D4"
                onAfterOpen={disableBody}
                onBeforeClose={enableBody}
                goToStep={0}
                update={location.pathname}
            />
        </div>
    );
};

export default TourComponent;
