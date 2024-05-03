import React, { useContext, useState, useEffect } from 'react';
import ReactGA from 'react-ga';
import { useTranslation } from 'react-i18next';
import { useHistory } from 'react-router-dom';
import { Dropdown, Menu } from 'antd';
import {
    DialogTitle, Dialog, Button, DialogActions, DialogContent, DialogContentText, makeStyles,
} from '@material-ui/core';
import { context, Context } from '../context/Context';
import playlistsAPI from '../controllers/playlistsAPI';
import { WordPlaylist } from '../entities/API';
import { capitalizeFirst, parseError } from '../utils/Utils';
import { PracticeTour } from '../utils/Constants';

const modalStyle = makeStyles((theme) => {
    return {
        root: {
            fontSize               : '30px',
            fontFamily             : 'Electrolize',
            color                  : '#FAFAFA',
            '& .MuiTypography-root': {
                fontSize  : '30px',
                fontFamily: 'Electrolize',
            },
        },
        title: {
            fontSize       : '25px',
            fontFamily     : 'Electrolize',
            backgroundColor: '#fd3168',
        },
        content: {
            fontFamily     : 'Electrolize',
            backgroundColor: '#fd3168',
        },
        actions: {
            fontSize       : '25px',
            fontFamily     : 'Electrolize',
            backgroundColor: '#fd3168',
        },
        text: {
            fontSize  : '25px',
            fontFamily: 'Electrolize',
            color     : '#FAFAFA',
        },
        button: {
            fontFamily     : 'Electrolize',
            backgroundColor: '#FAFAFA',
            color          : '#fd3168',
            '&:hover'      : {
                backgroundColor: '#1A2B52',
                opacity        : 1,
                color          : '#FAFAFA',
            },
        },
    };
});

const Practice: React.FC = () => {

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const [deleteModalVisible, setDeleteModalVisible] = useState<boolean>(false);
    const [deletionHoverInvoked, setDeletionHoverInvoked] = useState<boolean>(false);
    const [selectedPlaylist, setSelectedPlaylist] = useState<WordPlaylist>();
    const modalClasses = modalStyle();
    const history = useHistory();

    useEffect(() => {
        window.scrollTo(0, 0);
        ReactGA.set({ page: history.location.pathname });
        ReactGA.pageview(history.location.pathname);

        if (appContext.state.userInfo && !appContext.state.userPlaylists) {
            appContext.actions.fetchUserPlaylists(appContext.state.userInfo.id);
        }

    }, [appContext.actions, history.location.pathname, appContext.state.userInfo, appContext.state.userPlaylists]);

    useEffect(() => {
        if (appContext.state.userInfo) {
            appContext.actions.setCurrentTourSteps(PracticeTour(trans));
        }
    }, []);

    const PlaylistMenu = (
        <Menu className="profile-panel">
            <Menu.Item>
                <div
                    className="delete-playlist-text"
                    onClick={() => { setDeleteModalVisible(true); }}
                >{trans('practice.delete_playlist')}
                </div>
            </Menu.Item>
        </Menu>
    );

    const handleDeletePlaylist = async () => {
        if (selectedPlaylist) {
            try {
                const playlistDeleteResponse = await playlistsAPI.deletePlaylist({ id: selectedPlaylist.id });
                if (playlistDeleteResponse.status === 204) {
                    appContext.actions.setCallerResource('playlist');
                    appContext.actions.setFeedbackMessage('generic.deleted');
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(false);
                }
            } catch (error) {
                appContext.actions.setCallerResource('playlist');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setFeedbackOpen(true);
                appContext.actions.setErrorExists(true);
            } finally {
                setDeleteModalVisible(false);
                setDeletionHoverInvoked(false);
                if (appContext.state.userInfo) {
                    appContext.actions.fetchUserPlaylists(appContext.state.userInfo.id);
                    window.scrollTo(0, 0);
                }
            }
        }
    };

    return (
        <div className={`practice-container ${appContext.state.darkModeOn ? 'dark-mode-blue' : 'light-mode-background'}`}>
            {
                deleteModalVisible && (
                    <Dialog
                        className={modalClasses.root}
                        style={{ position: 'absolute' }}
                        open={deleteModalVisible}
                        onClose={() => {
                            setDeletionHoverInvoked(false);
                            setDeleteModalVisible(false);
                        }}
                        aria-labelledby="draggable-dialog-title"
                    >
                        <DialogTitle
                            className={modalClasses.title}
                            style={{ cursor: 'move' }}
                            id="draggable-dialog-title"
                        >
                            {trans('generic.are_you_sure', { field_name: trans('resource.playlist') })}
                        </DialogTitle>
                        <DialogContent
                            className={modalClasses.content}
                        >
                            <DialogContentText
                                className={modalClasses.text}
                            >
                                {trans('generic.cannot_be_undone')}
                            </DialogContentText>
                        </DialogContent>
                        <DialogActions
                            className={modalClasses.actions}
                        >
                            <Button
                                onClick={() => {
                                    setDeletionHoverInvoked(false);
                                    setDeleteModalVisible(false);
                                }}
                                className={modalClasses.button}
                            >
                                {capitalizeFirst(trans('profile.cancel'))}
                            </Button>
                            <Button
                                className={modalClasses.button}
                                onClick={() => { return handleDeletePlaylist(); }}
                            >
                                {trans('practice.delete_playlist')}
                            </Button>
                        </DialogActions>
                    </Dialog>
                )
            }
            <div
                className={`playlist-holder hvr-grow ${appContext.state.darkModeOn
                    ? 'dark-mode-wrapper-with-outline dark-mode-general-text' : 'light-mode-background light-mode-wrapper-standard'}`}
                onClick={() => {
                    return history.push('/practice/playlists/create');
                }}
            >
                <div className="big-plus">+</div>
                <div className="playlist-create">{trans('practice.create_playlist')}</div>
            </div>
            <>
                {appContext.state.userPlaylists
                        && appContext.state.userPlaylists.map((playlist: WordPlaylist) => {
                            return (
                                <div
                                    className={`playlist-holder hvr-grow ${appContext.state.darkModeOn
                                        ? 'dark-mode-wrapper-with-outline dark-mode-general-text' : 'light-mode-background light-mode-wrapper-standard'}`}
                                    onClick={() => {
                                        return !deleteModalVisible && !deletionHoverInvoked ? history.push(`/practice/playlists/${playlist.id}`) : '';
                                    }}
                                    onMouseEnter={() => { setSelectedPlaylist(playlist); }}
                                >
                                    <div className="playlist-title">
                                        {playlist.name}
                                        <Dropdown
                                            onVisibleChange={(e: any) => {
                                                if (e) {
                                                    setDeletionHoverInvoked(true);
                                                } else {
                                                    setDeletionHoverInvoked(false);

                                                }
                                            }}
                                            overlay={PlaylistMenu}
                                            placement="bottomCenter"
                                        >
                                            <button
                                                type="button"
                                                className="delete-playlist-button"
                                            >...
                                            </button>
                                        </Dropdown>
                                    </div>
                                    <div className="image-set-wrapper" />
                                    <div className="playlist-word-count">{trans('practice.playlist_words', { count: playlist.wordSet.length })}</div>
                                </div>
                            );
                        })}
            </>
        </div>
    );
};

export default Practice;
