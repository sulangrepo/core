import React, { useContext } from 'react';
import { withRouter, RouteComponentProps } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Context, context } from '../../context/Context';

interface SettingsComponentProps {
    gameType: string;
    gameModeOn?: boolean;
    withDefinitions?: boolean;
    withImages?: boolean;
    withRomaji?: boolean;
    latestIntervalId?: number|undefined;
    setWithRomaji: (set: boolean)=> void;
    setWithImages?: (set: boolean)=> void;
    setWithDefinitions?: (set: boolean)=> void;
    setGameModeOn?: (set: boolean)=> void;
    setLatestIntervalId?: (set: number|undefined)=> void;
    setTimertime?: (set: number|undefined)=> void;
    selectedGame: string;
    setSelectedGame: (game: string)=> void;
}
const SettingsComponent = withRouter((props: RouteComponentProps & SettingsComponentProps) => {
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);

    return (
        <div className={props.gameType === 'f' ? 'scw-fc' : props.gameType === 'mc' ? 'scw-mc' : 'scw-wf'}>
            <div className={`${appContext.state.darkModeOn ? 'settings-wrapper-dark dark-mode-wrapper-with-outline dark-mode-general-text' : 'settings-wrapper'}`}>
                {
                    props.setWithDefinitions && props.withDefinitions !== undefined
                    && (
                        <button
                            type="button"
                            className="definition-button-setting"
                            onClick={() => {
                                if (props.setWithDefinitions) {
                                    props.setWithDefinitions(!props.withDefinitions);
                                }
                            }}
                        >
                            { props.withDefinitions ? trans('games.flashcards.hide_definitions') : trans('games.flashcards.show_definitions')}
                        </button>
                    )
                }
                {
                    props.withImages !== undefined
                    && (
                        <button
                            type="button"
                            className="definition-button-setting"
                            onClick={() => {
                                if (props.setWithImages) {
                                    props.setWithImages(!props.withImages);
                                }
                            }}
                        >
                            { props.withImages ? trans('games.flashcards.without_images') : trans('games.flashcards.with_images')}
                        </button>
                    )
                }
                {
                    props.gameModeOn !== undefined
                    && (
                        <button
                            type="button"
                            className="game-mode-setting"
                            onClick={() => {
                                if (props.setGameModeOn) {
                                    props.setGameModeOn(!props.gameModeOn);
                                }
                                if (props.setLatestIntervalId && props.setTimertime) {
                                    props.setLatestIntervalId(undefined);
                                    props.setTimertime(undefined);
                                    if (props.latestIntervalId) {
                                        clearInterval(props.latestIntervalId);
                                    }
                                }
                            }}
                        >
                            { props.gameModeOn ? trans('games.generic.practice_mode') : trans('games.generic.turn_on_game_mode')}
                        </button>
                    )
                }
                {
                    props.withRomaji !== undefined
                    && (appContext.state.currentlyStudyingLanguage !== 'en' && appContext.state.currentlyStudyingLanguage !== 'es') && (
                        <button
                            type="button"
                            className="game-mode-setting"
                            onClick={() => {
                                if (props.setWithRomaji) {
                                    props.setWithRomaji(!props.withRomaji);
                                }
                            }}
                        >
                            { props.withRomaji ? trans('games.generic.without_romaji') : trans('games.generic.with_romaji')}
                        </button>
                    )
                }
                <button
                    className="game-mode-setting"
                    type="button"
                    onClick={() => { props.setSelectedGame(''); }}
                >{trans('games.generic.all_games')}
                </button>
            </div>
        </div>
    );
});

export default SettingsComponent;
