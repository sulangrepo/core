import React, { useContext, useEffect } from 'react';
import ReactGA from 'react-ga';
import { useHistory, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Toolbar } from '../components/index';
import { Context, context } from '../context/Context';

import { CardStructure, WordAction } from '../entities/API';
import { ExploreTour } from '../utils/Constants';

const cuteFox = require('../images/fox.svg');
const search = require('../images/search.png');

export const Explore: React.FC = () => {

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();
    const location = useLocation();

    const fetchUserWordActions = async () => {
        if (appContext.state.userInfo) {
            appContext.actions.fetchAllWordActions(appContext.state.userInfo.id);
        }
    };

    const mapUserWordActionsToCard = (wordId: number): WordAction|null => {
        if (appContext.state.wordActionSet) {
            const targetWordAction = appContext.state.wordActionSet.filter((wordAction: WordAction): boolean => {
                return wordAction.wordId === wordId;
            });
            if (targetWordAction.length > 0) {
                return targetWordAction[0];
            }
            return null;

        }
        return null;
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);
    }, [appContext.state.filteredCardData, history.location.pathname]);

    useEffect(() => {
        if (appContext.state.userInfo) {
            appContext.actions.setIsLoggedIn(true);
            if (!appContext.state.userInfo.studiesVerified) {
                history.push('/form');
            } else {
                fetchUserWordActions();
            }
        }

    }, [appContext.state.userInfo]);

    useEffect(() => {
        if (location.pathname === '/favorited') {
            // perform filter on word action favorite filtering
            appContext.actions.filterCards(true);
        } else {
            appContext.actions.setfilteredCardData(appContext.state.cardData);
        }
    }, [location.pathname]);

    useEffect(() => {
        if (appContext.state.userInfo && appContext.state.isTourOpen) {
            const updated = ExploreTour(trans);
            updated.push({
                selector: '',
                content : ({ goTo }: any) => {
                    return (
                        <>
                            <div>{trans('welcome_tutorial.explore.content_8')}</div>
                            <button
                                className="tutorial-next-button"
                                type="button"
                                onClick={() => {
                                    goTo(0);
                                    history.push('/practice');
                                }}
                            >
                                {trans('games.generic.next')}
                            </button>
                        </>
                    );
                },
                style: {
                    backgroundColor: '#f5f0e2',
                },
            });
            appContext.actions.setCurrentTourSteps(updated);
            appContext.actions.setTourOpenStatus(true);
        }
    }, [location, appContext.state.userInfo]);

    return (
        <>
            <>
                <div className={`card-viewport-wrapper ${appContext.state.darkModeOn ? 'dark-mode-blue' : 'light-mode-background'}`}>
                    <div className="toolbar-wrapper">
                        <Toolbar />
                    </div>
                    <div
                        className="card-grid-stretch"
                    >
                        {appContext.state.filteredCardData && appContext.state.wordActionSet !== undefined ? (
                            <>
                                { appContext.state.filteredCardData.length > 0
                                    ? appContext.state.filteredCardData.map(
                                        (card: CardStructure, index: any) => {
                                            const genWordAction: WordAction|null = mapUserWordActionsToCard(card.id);
                                            if (history.location.pathname === '/explore') {
                                                return (
                                                    <div
                                                        className={index === 0 ? 'tutorial-card' : ''}
                                                        key={index.toString()}
                                                    >
                                                        <Card
                                                            key={index.toString()}
                                                            cardData={card}
                                                            wordAction={genWordAction}
                                                            wordActionSet={appContext.state.wordActionSet}
                                                            fetchUserWordActions={fetchUserWordActions}
                                                            setWordActionSet={appContext.actions.setWordActionSet}
                                                        />
                                                    </div>
                                                );
                                            }
                                            if (genWordAction && genWordAction.favorited) {
                                                return (
                                                    <Card
                                                        key={index.toString()}
                                                        cardData={card}
                                                        wordAction={genWordAction}
                                                        wordActionSet={appContext.state.wordActionSet}
                                                        fetchUserWordActions={fetchUserWordActions}
                                                        setWordActionSet={appContext.actions.setWordActionSet}
                                                    />
                                                );
                                            }
                                        },
                                    )
                                    : (
                                        <div className="search-wrapper">
                                            <div className="search-error-wrapper">
                                                <img src={search} className="search-image" alt="search" />
                                            </div>
                                            <div className="no-cards-match">{trans('explore.no_card_match')}</div>
                                        </div>
                                    )}
                            </>
                        ) : (
                            <div className="fox-loader">
                                <img src={cuteFox} alt="fox" />
                            </div>
                        )}
                    </div>
                </div>
            </>
        </>
    );
};

export default React.memo(Explore);
