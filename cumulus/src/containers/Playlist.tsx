import React, {
    useContext, useState, useEffect,
} from 'react';
import ReactGA from 'react-ga';
import { useTranslation } from 'react-i18next';
import {
    List, ListItem, ListItemText, ListItemSecondaryAction, Checkbox, Divider,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import {
    NavLink, withRouter, RouteComponentProps, useHistory,
} from 'react-router-dom';
import { Input } from 'antd';
import { Context, context } from '../context/Context';
import { CardStructure, RouteParams } from '../entities/API';
import playlistsAPI from '../controllers/playlistsAPI';
import { parseError, mapLangInputtoWordAndDefinition } from '../utils/Utils';
import LoaderInner from '../components/RingLoader/LoaderInner';
import RingLoader from '../components/RingLoader/RingLoader';
import { PlaylistTour, GamesTour } from '../utils/Constants';

const playlistStyle = makeStyles((theme) => {
    return {
        root: {
            width                  : '100%',
            maxWidth               : 450,
            borderRadius           : '25px',
            position               : 'relative',
            overflow               : 'auto',
            maxHeight              : 450,
            margin                 : '0 5vw',
            '& .MuiTypography-root': {
                fontSize  : '25px',
                fontFamily: 'Electrolize',
            },
        },
        listSection: {
            backgroundColor: 'inherit',
        },
        ul: {
            backgroundColor: 'inherit',
            padding        : 0,
        },
    };
});

const Playlist = withRouter((props: RouteComponentProps<RouteParams>) => {

    const classes = playlistStyle();
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const [playlistName, setPlaylistName] = useState<string>('');
    const [playlistID, setplaylistID] = useState<number>(0);
    const [wordSet, setWordSet] = useState<Array<CardStructure>>([]);
    const [checkedIdSet, setChecked] = useState<Array<number>>([]);

    const history = useHistory();

    const handleToggle = (value: number, card: CardStructure) => {
        const newChecked: Array<number> = [...checkedIdSet];
        const newWordSet: Array<CardStructure> = [...wordSet];

        const currentIndex = newChecked.indexOf(value);
        // see if word id not in wordset yet
        if (currentIndex === -1) {
            newChecked.push(value);
            newWordSet.push(card);
        } else {
            newChecked.splice(currentIndex, 1);
            newWordSet.splice(currentIndex, 1);

        }
        setChecked(newChecked);
        setWordSet(newWordSet);
    };

    const handlePlaylistCreation = async () => {
        if (appContext.state.userInfo) {
            try {
                const playlistCreationResponse = await playlistsAPI.createPlaylist({
                    userId: appContext.state.userInfo.id,
                    name  : playlistName,
                    wordSet,
                });
                if (playlistCreationResponse.status === 201) {
                    appContext.actions.fetchUserPlaylists(appContext.state.userInfo.id);
                    appContext.actions.setCallerResource('playlist');
                    appContext.actions.setFeedbackMessage('generic.created');
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(false);
                    if (appContext.state.isTourOpen) {
                        appContext.actions.setCurrentTourSteps(GamesTour(trans));
                        history.push(`/practice/playlists/${playlistCreationResponse.data.id}/games`);
                        return;
                    }
                    history.push('/practice');

                }
            } catch (error) {
                appContext.actions.setCallerResource('playlist');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setFeedbackOpen(true);
                appContext.actions.setErrorExists(true);
            }
        }
    };

    const fetchPlaylistData = async () => {
        try {
            const playlistDataResponse = await playlistsAPI.fetchPlaylist(Number(props.match.params.id));
            setWordSet(playlistDataResponse.data.wordSet);
            setPlaylistName(playlistDataResponse.data.name);
            setplaylistID(playlistDataResponse.data.id);
            const newChecked: Array<any> = [];
            playlistDataResponse.data.wordSet.forEach((word: CardStructure) => {
                newChecked.push(word.id);
            });
            setChecked(newChecked);
        } catch (error) {
            appContext.actions.setCallerResource('playlist');
            appContext.actions.setFeedbackMessage(parseError(error.message));
            appContext.actions.setFeedbackOpen(true);
            appContext.actions.setErrorExists(true);
        }
    };

    const handlePlaylistUpdate = async () => {
        if (appContext.state.userInfo && playlistID !== 0) {
            try {
                const playlistCreationResponse = await playlistsAPI.updatePlaylist({
                    id  : playlistID,
                    name: playlistName,
                    wordSet,
                });
                if (playlistCreationResponse.status === 204) {
                    appContext.actions.setCallerResource('playlist');
                    appContext.actions.setFeedbackMessage('generic.updated');
                    fetchPlaylistData();
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(false);
                }
            } catch (error) {
                appContext.actions.setCallerResource('playlist');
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

            if (!props.location.pathname.includes('create')) {
                fetchPlaylistData();
            }
        },
        [appContext.state.userInfo, props.location.pathname],
    );

    useEffect(() => {
        if (appContext.state.userInfo) {
            appContext.actions.setCurrentTourSteps(PlaylistTour(trans));
        }
    }, []);

    return (
        <div className={`top-level-wrapper ${appContext.state.darkModeOn ? 'dark-mode-blue' : 'light-mode-background'}`}>
            <div className="create-playlist-wrapper">
                { appContext.state.userInfo ? (
                    <>
                        <div className="playlist-name">
                            <Input
                                className="playlist-name-input"
                                placeholder={trans('practice.playlist_label_name')}
                                value={playlistName}
                                onChange={(e) => {
                                    setPlaylistName(e.target.value);
                                }}
                            />
                            { props.location.pathname.includes('create')

                                ? (
                                    <button
                                        type="button"
                                        className={playlistName !== '' && wordSet.length !== 0 ? 'create-button-active' : 'create-button-disabled'}
                                        onClick={() => { return handlePlaylistCreation(); }}
                                        disabled={playlistName === '' && wordSet.length === 0}
                                    >
                                        {trans('practice.create_playlist')}
                                    </button>
                                )
                                : (
                                    <>
                                        <button
                                            type="button"
                                            className={playlistName !== '' && wordSet.length !== 0 ? 'create-button-active' : 'create-button-disabled'}
                                            onClick={() => { return handlePlaylistUpdate(); }}
                                            disabled={playlistName === '' && wordSet.length === 0}
                                        >
                                            {trans('practice.update_playlist')}
                                        </button>
                                        <NavLink
                                            className={`game-link ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-standard' : 'light-mode-wrapper-standard'}`}
                                            to={`/practice/playlists/${playlistID}/games`}
                                        >{trans('games.go_to')}
                                        </NavLink>
                                    </>
                                )}

                        </div>
                        <div className="playlist-select-wrapper">
                            <List
                                className={`${classes.root} creating-playlist ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-general-text' : 'light-mode-wrapper-standard'}`}
                                subheader={<li className="playlist-header">{playlistName}</li>}
                            >
                                { wordSet.length
                                    ? wordSet.map((card: CardStructure, index: any) => {
                                        const nwp = appContext.state.userInfo ? mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, card) : { word: '', definition: '' };
                                        const lwp = appContext.state.currentlyStudyingLanguage ? mapLangInputtoWordAndDefinition(appContext.state.currentlyStudyingLanguage, card) : { word: '', definition: '' };
                                        return (
                                            <li
                                                key={index.toString()}
                                                className={`${index === 0 ? 'tutorial-word-select' : ''} ${classes.listSection} ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}
                                            >
                                                <ul className={classes.ul}>
                                                    <ListItem
                                                        key={index.toString()}
                                                        className="list-item"
                                                    >
                                                        <ListItemText
                                                            className="word-text"
                                                            primary={lwp.word}
                                                            secondary={nwp.word}
                                                        />
                                                        <ListItemSecondaryAction>
                                                            <img className="card-logo" alt="card-logo" src={`${process.env.REACT_APP_BASE_URL}/${card.image}`} />
                                                        </ListItemSecondaryAction>
                                                    </ListItem>
                                                    <Divider />
                                                </ul>
                                            </li>
                                        );
                                    })
                                    : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((fakeData: any, index: any) => {
                                        return (
                                            <li key={index.toString()} className={classes.listSection}>
                                                <ul className={classes.ul}>
                                                    <ListItem
                                                        className="list-item"
                                                        key={index.toString()}
                                                    >
                                                        <ListItemText
                                                            className="word-text-blank"
                                                        />
                                                    </ListItem>
                                                    <Divider />
                                                </ul>
                                            </li>
                                        );
                                    })}
                            </List>
                            <List
                                className={`${classes.root} ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-general-text' : 'light-mode-wrapper-standard'}`}
                                subheader={<li className="playlist-header">{trans('playlists.select_words')}</li>}
                            >
                                { appContext.state.cardData.map((card: CardStructure, index: any) => {
                                    const nwp = appContext.state.userInfo ? mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, card) : { word: '', definition: '' };
                                    const lwp = appContext.state.currentlyStudyingLanguage ? mapLangInputtoWordAndDefinition(appContext.state.currentlyStudyingLanguage, card) : { word: '', definition: '' };
                                    if ((
                                        card.premium && appContext.state.userInfo && appContext.state.userInfo.premium) || !card.premium) {

                                        return (
                                            <li
                                                key={index.toString()}
                                                className={`${index === 0 ? 'tutorial-word-select' : ''} ${classes.listSection}`}
                                            >
                                                <ul className={`word-list-tutorial ${classes.ul}`}>
                                                    <ListItem
                                                        className="list-item"
                                                        key={index.toString()}
                                                    >
                                                        <ListItemSecondaryAction>
                                                            <img className="card-logo" alt="card-logo" src={`${process.env.REACT_APP_BASE_URL}/${card.image}`} />

                                                            <Checkbox
                                                                className={`${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                                                                edge="start"
                                                                onChange={() => { return handleToggle(card.id, card); }}
                                                                checked={checkedIdSet.indexOf(card.id) !== -1}
                                                            />

                                                        </ListItemSecondaryAction>
                                                        <ListItemText
                                                            className={`word-text ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                                                            primary={lwp.word}
                                                            secondary={nwp.word}
                                                        />
                                                    </ListItem>
                                                </ul>
                                            </li>
                                        );
                                    }
                                })}
                            </List>
                        </div>
                    </>
                )
                    : (
                        <div className="loader">
                            <LoaderInner>
                                <RingLoader />
                            </LoaderInner>
                        </div>
                    ) }
            </div>
        </div>
    );
});

export default React.memo(Playlist);
