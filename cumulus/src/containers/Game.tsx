import React, { useContext, useState, useEffect } from 'react';
import ReactGA from 'react-ga';
import {
    withRouter, RouteComponentProps, NavLink, useHistory,
} from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Dashboard, FlashOn, FormatListNumbered } from '@material-ui/icons';
import { RouteParams, CardStructure, WordPlaylist } from '../entities/API';
import { Context, context } from '../context/Context';
import playlistsAPI from '../controllers/playlistsAPI';
import { parseError } from '../utils/Utils';
import { Flashcard, MultipleChoice, MatchFlip } from '../components/index';
import { GamesTour } from '../utils/Constants';

const Game = withRouter((props: RouteComponentProps<RouteParams>) => {

    const [selectedGame, setSelectedGame] = useState<string>();
    const [wordSet, setWordSet] = useState<Array<CardStructure>>([]);
    const [playlistData, setPlaylistData] = useState<WordPlaylist>();
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    const fetchPlaylistData = async () => {
        try {
            const playlistDataResponse = await playlistsAPI.fetchPlaylist(Number(props.match.params.id));
            setPlaylistData(playlistDataResponse.data);
            setWordSet(playlistDataResponse.data.wordSet);
        } catch (error) {
            appContext.actions.setCallerResource('playlist');
            appContext.actions.setFeedbackMessage(parseError(error.message));
            appContext.actions.setFeedbackOpen(true);
            appContext.actions.setErrorExists(true);
        }
    };


    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);
        fetchPlaylistData();
        if (!selectedGame
        && (props.location.pathname.includes('flashcards') || props.location.pathname.includes('multipleChoice')
        || props.location.pathname.includes('flipMatch'))) {
            props.history.goBack();
        }
    },
    []);

    useEffect(() => {
        if (appContext.state.userInfo && appContext.state.isTourOpen) {
            const updated = GamesTour(trans);
            updated.push({
                selector: '',
                content : ({ goTo }: any) => {
                    return (
                        <>
                            <div>{trans('welcome_tutorial.games.content_5')}</div>
                            <button
                                className="tutorial-next-button"
                                type="button"
                                onClick={() => {
                                    goTo(0);
                                    history.push('/profile');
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
    }, []);
    return (
        <>
            { !selectedGame
                ? (
                    <div className={`viewport-wrapper ${appContext.state.darkModeOn ? 'dark-mode-blue' : 'light-mode-background'}`}>
                        <div className={`game-selection-box ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline' : 'light-mode-wrapper-standard'}`}>
                            <div className={`select-game-title ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}>{trans('games.select')}</div>
                            { playlistData && appContext.state.userInfo
                            && (
                                <div className="game-wrapper">
                                    <div className="inner-game-wrapper hvr-float-shadow">
                                        <button
                                            type="button"
                                            className="game-title-fc"
                                            onClick={() => {
                                                setSelectedGame('f');
                                                props.history.push(`/practice/playlists/${props.match.params.id}/games/flashcards`);
                                            }}
                                        >
                                            <div className="game-data">
                                                {trans('games.flashcards')}
                                                <span className="accuracy-stat">{trans('games.generic.accuracy', { accuracy: `${playlistData.avgFCAccuracy.toFixed(2)}%` })}</span>
                                            </div>
                                        </button>
                                    </div>
                                    <div className="inner-game-wrapper hvr-float-shadow">
                                        <button
                                            type="button"
                                            className="game-title-mc"
                                            onClick={() => {
                                                setSelectedGame('mc');
                                                props.history.push(`/practice/playlists/${props.match.params.id}/games/multipleChoice`);
                                            }}
                                        >
                                            <div className="game-data">
                                                {trans('games.multiple_choice')}
                                                <span className="accuracy-stat">{trans('games.generic.accuracy', { accuracy: `${playlistData.avgMCAccuracy.toFixed(2)}%` })}</span>
                                            </div>
                                        </button>
                                    </div>
                                    <div className={
                                        appContext.state.userInfo && appContext.state.userInfo.wordFlipGamesRemaining > 0
                                            ? 'inner-game-wrapper hvr-float-shadow' : 'inner-game-wrapper'
                                    }
                                    >
                                        <button
                                            type="button"
                                            className="game-title-wf"
                                            disabled={appContext.state.userInfo.wordFlipGamesRemaining === 0}
                                            onClick={() => {
                                                setSelectedGame('fm');
                                                props.history.push(`/practice/playlists/${props.match.params.id}/games/flipMatch`);
                                            }}
                                        >
                                            <div className="game-data">
                                                {trans('games.flip_match')}
                                                { appContext.state.userInfo && appContext.state.userInfo.wordFlipGamesRemaining > 0
                                                    ? <span className="accuracy-stat">{ playlistData.bestWFCompletionTime ? trans('games.generic.best_time', { time: playlistData.bestWFCompletionTime.toFixed(2) }) : trans('games.generic.no_score') }</span>
                                                    : <span className="subscribe_to_play"><NavLink className="subscribe_to_play" to="/subscription">{trans('games.generic.subscribe')}</NavLink></span> }
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )
                : (
                    <div className={`game-env-wrapper ${appContext.state.darkModeOn ? 'dark-mode-blue dark-mode-general-text' : 'light-mode-background'}`}>
                        {
                            selectedGame === 'f' && playlistData
                        && (
                            <>
                                <Flashcard
                                    selectedGame={selectedGame}
                                    setSelectedGame={setSelectedGame}
                                    playlistData={playlistData}
                                    wordSet={wordSet}
                                />
                            </>
                        )
                        }
                        {
                            selectedGame === 'mc' && playlistData
                        && (
                            <>
                                <MultipleChoice
                                    selectedGame={selectedGame}
                                    setSelectedGame={setSelectedGame}
                                    playlistData={playlistData}
                                    wordSet={wordSet}
                                    fetchPlaylistData={fetchPlaylistData}
                                />
                            </>
                        )
                        }
                        {
                            selectedGame === 'fm' && playlistData
                        && (
                            <>
                                <MatchFlip
                                    selectedGame={selectedGame}
                                    setSelectedGame={setSelectedGame}
                                    playlistData={playlistData}
                                    wordSet={wordSet}
                                    fetchPlaylistData={fetchPlaylistData}
                                />
                            </>
                        )

                        }
                    </div>
                ) }
        </>
    );
});

export default Game;
