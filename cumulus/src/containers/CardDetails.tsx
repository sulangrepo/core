import React, { useEffect, useState, useContext } from 'react';
import ReactGA from 'react-ga';
import { useTranslation } from 'react-i18next';
import { RouteComponentProps, withRouter, useHistory } from 'react-router-dom';
import { Tooltip, Input, Form } from 'antd';
import { Context, context } from '../context/Context';
import {
    CardStructure, WordPair, RouteParams, Language,
} from '../entities/API';
import wordsAPI from '../controllers/wordsAPI';
import { handleAudioPlayAttempt, mapLangInputtoWordAndDefinition, parseError } from '../utils/Utils';
import feedbackAPI from '../controllers/feedbackAPI';
import { LANGUAGE_SET } from '../utils/Constants';

const cuteFox = require('../images/fox.svg');
const premiumCrown = require('../images/king.png');
const audioMale = require('../images/audio_male.png');
const audioFemale = require('../images/audio_female.png');

const CardDetails = withRouter((props: RouteComponentProps<RouteParams>) => {

    const [selectedWord, setSelectedWord] = useState<CardStructure>();
    const [learningSolutionSet, setLearningSolutionSet] = useState<WordPair>();
    const [nativeSolutionSet, setNativeSolutionSet] = useState<WordPair>();
    const [suggesting, setSuggesting] = useState<boolean>(false);
    const [suggestedWord, setsuggestedWord] = useState<string>();
    const [suggestedDefinitionNative, setsuggestedDefinitionNative] = useState<string>();
    const [formValid, setformValid] = useState<boolean>(false);
    const [selectedAudio, setSelectedAudio] = useState('');
    const [played, setPlayed] = useState(false);

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    const fetchCardData = async (cardId: number) => {
        try {
            const cardData = await wordsAPI.fetchWord(cardId);
            if (cardData.status === 200) {
                setSelectedWord(cardData.data);
                return cardData.data;
            }
        } catch (error) {
        // ignore
        }
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);

        if (props.match.params.id) {
            fetchCardData(parseInt(props.match.params.id, 10));
        }
    }, [appContext.state.userInfo, history.location.pathname, props.match.params.id]);


    useEffect(
        () => {
            if (suggestedWord && suggestedWord !== '' && suggestedDefinitionNative && suggestedDefinitionNative !== '') {
                setformValid(true);
            } else {
                setformValid(false);
            }
        },
        [suggestedWord, suggestedDefinitionNative],
    );

    useEffect(
        () => {
            if (appContext.state.userInfo && selectedWord) {
                setNativeSolutionSet(mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, selectedWord));
                setLearningSolutionSet(mapLangInputtoWordAndDefinition(appContext.state.currentlyStudyingLanguage, selectedWord));
            }
        },
        [selectedWord, appContext.state.currentlyStudyingLanguage, appContext.state.userInfo],
    );

    useEffect(() => {
        if (selectedAudio !== '') {
            const audio = new Audio(selectedAudio);
            const promise = audio.play();
            if (promise !== undefined) {
                promise.then(() => {
                    // Do nothing
                }).catch(() => {
                    // Handle error on S3 fetch
                    appContext.actions.setFeedbackMessage('feedback.error.no_audio_support');
                    appContext.actions.setErrorExists(true);
                    appContext.actions.setFeedbackOpen(true);
                });
            }
            setSelectedAudio('');
        }
    }, [played, selectedAudio, appContext.actions]);

    const handleFeedbackSubmitAttempt = async () => {
        try {
            if (suggestedWord && suggestedDefinitionNative && appContext.state.userInfo) {
                const feedbackSubmissionResponse = await feedbackAPI.createTargetedWordFeedback({
                    userId            : appContext.state.userInfo.id,
                    wordId            : parseInt(props.match.params.id, 10),
                    suggestedWord,
                    suggestedDefNative: suggestedDefinitionNative,
                });
                if (feedbackSubmissionResponse.status === 201) {
                    appContext.actions.setCallerResource('feedback');
                    appContext.actions.setFeedbackMessage(trans('generic.created', { field_name: trans('user_feedback.name') }));
                    appContext.actions.setErrorExists(false);
                    appContext.actions.setFeedbackOpen(true);
                }
            }
        } catch (error) {
            appContext.actions.setCallerResource('feedback');
            appContext.actions.setFeedbackMessage(parseError(error.message));
            appContext.actions.setErrorExists(true);
            appContext.actions.setFeedbackOpen(true);
        }
    };

    const layout = {
        labelCol  : { span: 15 },
        wrapperCol: { span: 16 },
    };

    return (
        <>
            <div className={`word-container ${appContext.state.darkModeOn && 'dark-mode-blue'}`}>
                <div className={`word-box ${!appContext.state.darkModeOn ? 'light-mode-wrapper-standard' : 'dark-mode-wrapper-with-outline dark-mode-general-text'}`}>
                    <>
                        <button
                            type="button"
                            className="back-to-explore"
                            onClick={() => { props.history.push('/explore'); }}
                        >X
                        </button>
                        {
                            selectedWord && selectedWord.premium
                        && (
                            <Tooltip
                                placement="top"
                                title={(
                                    <div className="premium-hover">
                                        <div className="premium-text">{trans('card_details.premium')}</div>
                                    </div>
                                )}
                            >
                                <img className="premium-card-logo" src={premiumCrown} alt="premium-logo" />
                            </Tooltip>
                        )
                        }
                    </>
                    {selectedWord ? (
                        <div className="word-box-inner">
                            <button
                                className={`${!selectedWord.premium ? 'audio-button-male' : 'audio-button-male-premium'} ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                                type="button"
                                onClick={() => {
                                    handleAudioPlayAttempt(appContext, selectedWord, 'male', setSelectedAudio, setPlayed);
                                    ReactGA.event({
                                        category: `Card Male Audio ${selectedWord.en.word}`,
                                        action  : `User clicked male audio for ${selectedWord.en.word}.`,
                                    });
                                }}
                            >
                                <input type="image" src={audioMale} className="audio-image" />
                            </button>
                            <button
                                className={`${!selectedWord.premium ? 'audio-button-female' : 'audio-button-female-premium'} ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard'}`}
                                type="button"
                                onClick={() => {
                                    handleAudioPlayAttempt(appContext, selectedWord, 'female', setSelectedAudio, setPlayed);
                                    ReactGA.event({
                                        category: `Card Female Audio ${selectedWord.en.word}`,
                                        action  : `User clicked female audio for ${selectedWord.en.word}.`,
                                    });
                                }}
                            >
                                <input type="image" src={audioFemale} className="audio-image" />
                            </button>
                            <>
                                <div className="card-header">
                                    <img alt="card" className="card-image" src={`${process.env.REACT_APP_BASE_URL}/${selectedWord.image}`} />
                                </div>
                                <div className="card-body">
                                    {nativeSolutionSet && learningSolutionSet
                                    && (
                                        <>
                                            <>
                                                <>
                                                    <div className="learning-word">{learningSolutionSet.word}</div>
                                                    { learningSolutionSet.rom
                                                     && <div className="learning-romaji">{learningSolutionSet.rom}</div>}
                                                    <div className="learning-definition">{learningSolutionSet.definition}</div>
                                                </>
                                                { nativeSolutionSet.word !== ''
                                                    ? (
                                                        <div className="native-word">
                                                            {nativeSolutionSet.word}
                                                        </div>
                                                    )
                                                    : (
                                                        <>
                                                            { !suggesting && appContext.state.userInfo !== undefined
                                                                ? (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => { setSuggesting(true); }}
                                                                        className={`do-you-know-this ${appContext.state.darkModeOn && 'dark-mode-wrapper-with-outline'}`}
                                                                    >
                                                                        {trans('user_feedback_native_missing_extended', {
                                                                            language: LANGUAGE_SET.filter((language: Language) => {
                                                                                if (appContext.state.userInfo) {
                                                                                    return language.code === appContext.state.userInfo.native;
                                                                                }
                                                                            })[0].nativeName,
                                                                        })}
                                                                    </button>
                                                                )
                                                                : (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            className={`stop-suggesting ${appContext.state.darkModeOn && 'dark-mode-wrapper-with-outline'}`}
                                                                            onClick={() => { setSuggesting(false); }}
                                                                        >{trans('user_feedback.back_to_word')}
                                                                        </button>
                                                                        <Form
                                                                            {...layout}
                                                                            className="ant-advanced-search-form"
                                                                        >
                                                                            <Form.Item
                                                                                className="word-feedback-item"
                                                                                label={trans('user_feedback.word_native')}
                                                                            >
                                                                                <Input
                                                                                    type="text"
                                                                                    onChange={(event) => {
                                                                                        setsuggestedWord(event.target.value);
                                                                                    }}
                                                                                    className="input-field"
                                                                                />
                                                                            </Form.Item>
                                                                            <Form.Item
                                                                                className="word-feedback-item"
                                                                                label={trans('user_feedback.definition_native')}
                                                                            >
                                                                                <Input
                                                                                    type="text"
                                                                                    onChange={(event) => {
                                                                                        setsuggestedDefinitionNative(event.target.value);
                                                                                    }}
                                                                                    className="input-field"
                                                                                />
                                                                            </Form.Item>
                                                                        </Form>
                                                                        <div className="submit-feedback-section">
                                                                            <button
                                                                                type="button"
                                                                                disabled={!formValid}
                                                                                onClick={handleFeedbackSubmitAttempt}
                                                                                className={
                                                                                    formValid ? 'submit-button' : 'submit-button-disabled'
                                                                                }
                                                                            >
                                                                                {trans('user_feedback.submit')}
                                                                            </button>
                                                                        </div>
                                                                    </>
                                                                )}
                                                        </>

                                                    )}
                                                <div className="native-definition">{nativeSolutionSet.definition}</div>
                                            </>
                                        </>
                                    )}
                                </div>
                            </>
                        </div>
                    )
                        : (
                            <img src={cuteFox} alt="fox" />
                        )}
                </div>
            </div>
        </>
    );
});

export default CardDetails;
