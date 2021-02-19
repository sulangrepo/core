import React, {
    useState, useEffect, useContext, createRef,
} from 'react';
import ReactGA from 'react-ga';
import {
    Modal, Button, Input, Select, Form,
    Checkbox, InputNumber,
} from 'antd';
import { CheckCircle, Error } from '@material-ui/icons/';
import { green, red } from '@material-ui/core/colors';
import { useTranslation } from 'react-i18next';
import { useDebounce } from 'use-debounce';
import { useLocation, useHistory } from 'react-router-dom';
import { Context, context } from '../context/Context';
import usersAPI from '../controllers/usersAPI';
import authAPI from '../controllers/authAPI';
import { UpdatableUserAttributes } from '../entities/API';
import { parseError } from '../utils/Utils';
import { ProfileTour, REGEX_PASSWORD } from '../utils/Constants';


const countriesUS = require('../utils/countries.json');
const countriesJP = require('../utils/countries_ja.json');
const languageCodes = require('../utils/language_codes.json');
const languageCodesSupported = require('../utils/language_codes_supported.json');

const { Option } = Select;

const premiumCrown = require('../images/king.png');
const blankImage = require('../images/logo.png');

const layout = {
    labelCol  : { span: 15 },
    wrapperCol: {
        span: 30,
    },
};


const Profile: React.FC = () => {

    const [name, setName] = useState<string>();
    const [age, setAge] = useState<number>();
    const [username, setUsername] = useState<string>();
    const [usernameDebounceValue] = useDebounce(username, 1000);
    const [usernameChangeInvoked, setUsernameChangeInvoked] = useState<boolean>(false);
    const [processingUsernameChange, setProcessingUsernameChange] = useState<boolean>(false);
    const [usernameValidMessage, setUsernameValidMessage] = useState<string>('');
    const [usernameValid, setUsernameValid] = useState<boolean>();
    const [country, setCountry] = useState<number>();
    const [studyingLanguage, setStudyingLanguage] = useState<Array<string>>();
    const [nativeLanguage, setNativeLanguage] = useState<string>();
    const [visible, setVisible] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [updateDisabled, setUpdateDisabled] = useState<boolean>(false);
    const appContext: Context = useContext(context);
    const [image, setImage] = useState(appContext.state.userInfo ? appContext.state.userInfo.profileImage !== '' ? appContext.state.userInfo.profileImage : blankImage : blankImage);
    const [newImage, setNewImage] = useState<string>();
    const [oldPassword, setOldPassword] = useState<string>();
    const [newPassword, setNewPassword] = useState<string>();
    const [confirmNewPassword, setConfirmNewPassword] = useState<string>();
    const [errorPassword, setErrorPassword] = useState<string>('');
    const [passwordChangeValid, setPasswordChangeValid] = useState<boolean>();
    const [updatedLearningLanguageSet, setUpdatedLearningLanguageSet] = useState<Array<string>>();
    const [editingAddLanguage, setEditingAddLanguage] = useState<boolean>(false);
    const fileInput = createRef<HTMLInputElement>();
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const location = useLocation();
    const history = useHistory();

    const loadImage = () => {
        (fileInput.current as HTMLInputElement).click();
    };

    const onFileSelected = (fileSelectEvent: React.FormEvent<HTMLInputElement>) => {

        const selectedFiles = (fileSelectEvent.target as HTMLInputElement).files;

        if (selectedFiles && selectedFiles.length > 0) {
            const fileReader = new FileReader();
            fileReader.onload = async (fileLoadEvent: ProgressEvent) => {
                const fileData = fileLoadEvent.currentTarget
                    ? ((fileLoadEvent.currentTarget as FileReader).result as string)
                    : null;
                if (fileData && fileData.includes('image')) {
                    setNewImage(fileData);
                }
            };
            fileReader.readAsDataURL(selectedFiles[0]);
        }
    };

    const handleDeleteCurrentImage = async () => {

        setLoading(true);

        if (appContext.state.userInfo) {
            try {
                // if storing image on S3, upload blank image
                if (appContext.state.userInfo.s3ProfileImage) {
                    const addImageResponse = await usersAPI.uploadProfileImage({
                        id          : appContext.state.userInfo.id,
                        profileImage: blankImage,
                    });
                    if (addImageResponse.status === 204) {
                        setLoading(false);
                        setVisible(false);
                        appContext.actions.setCallerResource('profile');
                        appContext.actions.setFeedbackMessage('generic.updated');
                        appContext.actions.setFeedbackOpen(true);
                        appContext.actions.setErrorExists(false);
                        appContext.actions.setManualProfileImage(blankImage);
                        setImage(blankImage);
                    }
                } else {
                    // attempting to delete FB/Google Image
                    const updatedData: UpdatableUserAttributes = {
                        id          : appContext.state.userInfo.id,
                        profileImage: blankImage,
                    };
                    const addImageResponse = await usersAPI.updateUser(updatedData);
                    if (addImageResponse.status === 204) {
                        setLoading(false);
                        setVisible(false);
                        setImage(blankImage);
                        appContext.actions.setManualProfileImage(blankImage);
                        appContext.actions.checkUserAuthentication();
                        appContext.actions.setCallerResource('profile');
                        appContext.actions.setFeedbackMessage('generic.updated');
                        appContext.actions.setFeedbackOpen(true);
                        appContext.actions.setErrorExists(false);
                    }
                }
            } catch (error) {
                appContext.actions.setCallerResource('profile');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setErrorExists(true);
                appContext.actions.setFeedbackOpen(true);
                setLoading(false);
            }
        }
    };

    const handleFinalTutorialStep = () => {
        const updated: Array<any> = [];
        updated.push({
            selector: '',
            content : () => {
                return (
                    <>
                        <div>{`🎉🎊${trans('welcome_tutorial.profile.content_5')}🎉🎊`}</div>
                        <button
                            className="tutorial-next-button"
                            type="button"
                            onClick={() => {
                                appContext.actions.closeTour();
                                history.push('/explore');
                            }}
                        >
                            {trans('home.how_it_works.explore.title')}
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
    };

    const handleSaveNewImage = async () => {

        setLoading(true);

        if (newImage) {
            if (appContext.state.userInfo) {
                try {
                    const addImageResponse = await usersAPI.uploadProfileImage({
                        id          : appContext.state.userInfo.id,
                        profileImage: newImage,
                    });
                    if (addImageResponse.status === 204) {
                        setLoading(false);
                        setVisible(false);
                        appContext.actions.setCallerResource('profile');
                        appContext.actions.setFeedbackMessage('generic.updated');
                        appContext.actions.setFeedbackOpen(true);
                        appContext.actions.setErrorExists(false);
                        appContext.actions.checkUserAuthentication();
                        appContext.actions.setManualProfileImage(newImage);
                        setImage(newImage);

                        if (appContext.state.isTourOpen) {
                            handleFinalTutorialStep();
                        }
                    }
                } catch (error) {
                    appContext.actions.setCallerResource('profile');
                    appContext.actions.setFeedbackMessage(parseError(error.message));
                    appContext.actions.setErrorExists(true);
                    appContext.actions.setFeedbackOpen(true);
                    setLoading(false);
                }
            }
            setTimeout(() => {
                setVisible(false);
                setLoading(false);
            }, 3000);
        }

    };

    const handleCancel = () => {
        setVisible(false);
    };

    const updateUserData = async () => {
        if (appContext.state.userInfo) {
            try {
                const updatedData: UpdatableUserAttributes = {
                    id      : appContext.state.userInfo.id,
                    age     : age || appContext.state.userInfo.age,
                    name    : name || appContext.state.userInfo.name,
                    country : country || appContext.state.userInfo.country,
                    learning: studyingLanguage || appContext.state.userInfo.learning,
                    native  : nativeLanguage || appContext.state.userInfo.native,
                    username: username || appContext.state.userInfo.username,
                };
                const addImageResponse = await usersAPI.updateUser(updatedData);
                if (addImageResponse.status === 204) {
                    setLoading(false);
                    setVisible(false);
                    appContext.actions.setCallerResource('profile');
                    appContext.actions.setFeedbackMessage('generic.updated');
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(false);
                    appContext.actions.checkUserAuthentication();
                }
            } catch (error) {
                appContext.actions.setCallerResource('profile');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setErrorExists(true);
                appContext.actions.setFeedbackOpen(true);
            } finally {
                setUsernameChangeInvoked(false);
            }
        }
    };

    const handleNewLanguageAdd = async () => {
        if (appContext.state.userInfo) {
            try {
                const updatedData: UpdatableUserAttributes = {
                    id      : appContext.state.userInfo.id,
                    learning: updatedLearningLanguageSet || appContext.state.userInfo.learning,
                };
                const addImageResponse = await usersAPI.updateUser(updatedData);
                if (addImageResponse.status === 204) {
                    setLoading(false);
                    setVisible(false);
                    appContext.actions.setCallerResource('profile');
                    appContext.actions.setFeedbackMessage('generic.updated');
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(false);
                    appContext.actions.checkUserAuthentication();
                }
            } catch (error) {
                appContext.actions.setCallerResource('profile');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setErrorExists(true);
                appContext.actions.setFeedbackOpen(true);
            } finally {
                setEditingAddLanguage(false);
                setUsernameChangeInvoked(false);
            }
        }
    };

    const checkUsernameAvailibility = async () => {
        if (appContext.state.userInfo && usernameDebounceValue) {
            try {
                const availabilityResponse = await usersAPI.checkUsernameAvailability({ id: appContext.state.userInfo.id, username: usernameDebounceValue });
                if (availabilityResponse.status === 201) {
                    if (availabilityResponse.data.valid) {
                        setUsernameValid(true);
                        setUsernameValidMessage('profile.username_valid');
                        setUpdateDisabled(false);
                    }
                }

            } catch (error) {
                setUsernameValid(false);
                setUsernameValidMessage('profile.username_taken');
                setUpdateDisabled(true);
            } finally {
                setProcessingUsernameChange(false);
            }
        }
    };

    const handleDataInitialization = async () => {
        if (appContext.state.userInfo) {
            setName(appContext.state.userInfo.name);
            setUsername(appContext.state.userInfo.username);
            setCountry(appContext.state.userInfo.country);
            setStudyingLanguage(appContext.state.userInfo.learning);
            setImage(appContext.state.userInfo.profileImage);
            setNativeLanguage(appContext.state.userInfo.native);
        }
    };

    const retrieveUserProfileImage = async () => {
        if (appContext.state.userInfo) {
            try {
                const imageResponse = await usersAPI.retrieveProfileImage({ id: appContext.state.userInfo.id });
                if (imageResponse.data !== '') {
                    setImage(imageResponse.data);
                    appContext.actions.setManualProfileImage(imageResponse.data);
                } else if (appContext.state.userInfo.profileImage === '') {
                    // set to blank
                    setImage(blankImage);
                }
            } catch (error) {
                // ignore
            }
        }
    };

    const updateUserPassword = async () => {
        if (appContext.state.userInfo && oldPassword && newPassword) {
            try {
                const updatePasswordResponse = await authAPI.handleUserPasswordChange({
                    email: appContext.state.userInfo.email,
                    oldPassword,
                    newPassword,
                });
                if (updatePasswordResponse.status === 204) {
                    appContext.actions.setCallerResource('password');
                    appContext.actions.setFeedbackMessage('generic.updated');
                    appContext.actions.setErrorExists(false);
                    appContext.actions.setFeedbackOpen(true);
                }
            } catch (error) {
                appContext.actions.setCallerResource('profile');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setErrorExists(true);
                appContext.actions.setFeedbackOpen(true);
            }
        }
    };

    useEffect(() => {
        if (appContext.state.userInfo) {
            window.scrollTo(0, 0);
            ReactGA.set({ page: history.location.pathname });
            ReactGA.pageview(history.location.pathname);

            handleDataInitialization();
            if (appContext.state.userInfo.profileImage === '') {
                setImage(blankImage);
            }
        }

    }, [appContext.state.userInfo]);

    useEffect(
        () => {
            if ((usernameDebounceValue && username && processingUsernameChange) || usernameChangeInvoked) {
                checkUsernameAvailibility();
                setProcessingUsernameChange(true);
            }
        },
        [usernameDebounceValue],
    );

    useEffect(
        () => {
            if (appContext.state.userInfo && appContext.state.userInfo.s3ProfileImage) {
                retrieveUserProfileImage();
            }
        },
        [appContext.state.userInfo],
    );

    useEffect(
        () => {
            if (newPassword && newPassword !== '' && confirmNewPassword && confirmNewPassword !== '') {
                if (oldPassword && oldPassword !== '' && newPassword === confirmNewPassword) {
                    if (REGEX_PASSWORD.test(newPassword)) {
                        setErrorPassword('');
                        setPasswordChangeValid(true);
                    } else {
                        setErrorPassword('feedback.error.password_validation');
                        setPasswordChangeValid(false);
                    }
                } else {
                    setErrorPassword('feedback.error.passwords_must_match');
                    setPasswordChangeValid(false);
                }
            } else {
                setPasswordChangeValid(false);
            }
        },
        [oldPassword, newPassword, confirmNewPassword],
    );

    useEffect(
        () => {
            if (updatedLearningLanguageSet) {
                handleNewLanguageAdd();
            }
        },
        [updatedLearningLanguageSet],
    );

    useEffect(() => {
        if (appContext.state.userInfo && appContext.state.isTourOpen) {
            const updated = ProfileTour(trans);
            updated.push({
                selector: '',
                content : ({ goTo }: any) => {
                    return (
                        <>
                            <div>{trans('welcome_tutorial.profile.content_5')}</div>
                            <button
                                className="tutorial-next-button"
                                type="button"
                                onClick={() => {
                                    appContext.actions.closeTour();
                                    history.push('/explore');
                                }}
                            >
                                {trans('home.how_it_works.explore.title')}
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
            <div className={`profile-wrapper ${appContext.state.darkModeOn ? 'dark-mode-blue' : 'light-mode-background'}`}>
                <Modal
                    visible={visible}
                    title={trans('profile.lets_get_cool')}
                    onCancel={handleCancel}
                    footer={[
                        <Button className="cancel-button" key="back" onClick={handleCancel}>
                            {trans('profile.cancel')}
                        </Button>,
                        <Button
                            disabled={image === blankImage}
                            className="delete-button"
                            key="delete"
                            onClick={handleDeleteCurrentImage}
                        >
                            {trans('profile.delete_current_photo')}
                        </Button>,
                        <Button
                            className="save-new-image-button"
                            disabled={!newImage}
                            key="submit"
                            type="primary"
                            loading={loading}
                            onClick={handleSaveNewImage}
                        >
                            {trans('profile.save')}
                        </Button>,
                    ]}
                >
                    <img
                        className="upload-image-placeholder"
                        src={newImage || image}
                        alt="alt-profile"
                    />
                    <button
                        type="button"
                        className="upload-image-button"
                        onClick={() => {
                            loadImage();
                        }}
                    >
                        {trans('profile.upload_image')}
                    </button>
                </Modal>
                <div className={`user-info-wrapper ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline' : 'light-mode-wrapper-standard'}`}>
                    { !location.pathname.includes('settings')
                                    && (
                                        <div className="floated-left-data">
                                            {
                                                appContext.state.userInfo && appContext.state.userInfo.premium
                                && <img className="crown-image" src={premiumCrown} alt="crown" />
                                            }
                                            <button
                                                type="button"
                                                className={`upload-button ${appContext.state.darkModeOn ? 'dark-mode-wrapper-standard' : 'light-mode-background'}`}
                                                onClick={() => {
                                                    setVisible(true);
                                                }}
                                            />
                                            <input
                                                ref={fileInput}
                                                type="file"
                                                style={{ display: 'none' }}
                                                id="fileInput"
                                                onChange={onFileSelected}
                                            />
                                            <div className="overlay">
                                                <img
                                                    className="profile-image"
                                                    src={image}
                                                    alt="alt-profile"
                                                    onClick={() => { return setVisible(true); }}
                                                />
                                            </div>
                                            {
                                                appContext.state.userInfo && appContext.state.userInfo.premium
                                                    && <div className="fancy-premium-title">{trans('premium.premium_user')}</div>
                                            }
                                            <div className="language-section">
                                                {
                                                    appContext.state.userInfo && !appContext.state.userInfo.premium
                                                && (
                                                    appContext.state.userInfo.learning.map((languageCode: string) => {
                                                        return (
                                                            languageCodesSupported.filter((languageSet: any): boolean => {
                                                                if (appContext.state.userInfo && appContext.state.userInfo.learning[0]) {
                                                                    return languageSet.code === languageCode;
                                                                }
                                                                return false;
                                                            })[0].nativeName
                                                        );
                                                    })
                                                )
                                                }
                                                <div className="added-lang-wrapper">
                                                    {
                                                        appContext.state.userInfo && appContext.state.userInfo.premium
                                                && (
                                                    <>
                                                        { appContext.state.currentlyStudyingLanguage && appContext.state.userInfo.learning
                                                            && appContext.state.userInfo.learning.map((languageCode: string) => {
                                                                return (
                                                                    languageCodesSupported.map((languageSet: any) => {
                                                                        if (languageSet.code === languageCode) {
                                                                            return (
                                                                                <Checkbox
                                                                                    className={appContext.state.darkModeOn ? 'dark-mode-general-text' : ''}
                                                                                    checked={appContext.state.currentlyStudyingLanguage === languageSet.code}
                                                                                    onChange={() => {
                                                                                        // preserve this language preference in local storage on page refresh
                                                                                        localStorage.setItem('learning_lang_pref', languageSet.code);
                                                                                        appContext.actions.setCurrentlyStudyingLanguage(languageSet.code);
                                                                                        appContext.actions.setCallerResource('language');
                                                                                        appContext.actions.setFeedbackMessage('generic.updated');
                                                                                        appContext.actions.setErrorExists(false);
                                                                                        appContext.actions.setFeedbackOpen(true);
                                                                                        setTimeout(
                                                                                            () => {
                                                                                                appContext.actions.setFeedbackOpen(true);
                                                                                            },
                                                                                            500,
                                                                                        );
                                                                                    }}
                                                                                >
                                                                                    {languageSet.nativeName}
                                                                                </Checkbox>
                                                                            );
                                                                        }
                                                                    })
                                                                );
                                                            })}
                                                    </>
                                                )
                                                    }
                                                </div>

                                            </div>
                                        </div>
                                    )}
                    {appContext.state.userInfo && (
                        <>
                            { !location.pathname.includes('settings')
                            && (
                                <button
                                    type="button"
                                    className={
                                        updateDisabled ? 'update-button-disabled' : 'update-button'
                                    }
                                    disabled={updateDisabled}
                                    onClick={() => {
                                        updateUserData();
                                    }}
                                >
                                    {trans('profile.update_user_info')}
                                </button>
                            ) }
                            <div className={!location.pathname.includes('settings') ? 'user-data-form-wrapper' : `user-setting-form-wrapper ${appContext.state.darkModeOn && 'dark-mode-wrapper-with-outline dark-mode-general-text'}`}>
                                { !location.pathname.includes('settings')
                                    ? (
                                        <>
                                            <div
                                                className={`user-label ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                            >{trans('profile.name')}
                                            </div>
                                            <div className="user-data">
                                                <Input
                                                    className={`user-field ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-dropdown-text' : 'light-mode-general-text'}`}
                                                    placeholder={appContext.state.userInfo.name}
                                                    value={name}
                                                    onChange={(e) => {
                                                        setName(e.target.value);
                                                    }}
                                                />
                                            </div>
                                            <div
                                                className={`user-label ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                            >{trans('profile.username')}
                                            </div>
                                            <div className="user-data-3">
                                                <Input
                                                    className={`user-field ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-dropdown-text' : 'light-mode-general-text'}`}
                                                    placeholder={appContext.state.userInfo.username}
                                                    value={username}
                                                    onChange={(e) => {
                                                        setUsernameChangeInvoked(true);
                                                        setUsername(e.target.value);
                                                    }}
                                                />
                                                {
                                                    processingUsernameChange
                                                        ? (
                                                            <div className="sk-chase">
                                                                <div className="sk-chase-dot" />
                                                                <div className="sk-chase-dot" />
                                                                <div className="sk-chase-dot" />
                                                                <div className="sk-chase-dot" />
                                                                <div className="sk-chase-dot" />
                                                                <div className="sk-chase-dot" />
                                                            </div>
                                                        )
                                                        : usernameDebounceValue && usernameChangeInvoked
                                                            ? (
                                                                <div className={usernameValid ? 'username-valid' : 'username-invalid'}>
                                                                    {
                                                                        usernameValid
                                                                            ? <CheckCircle fontSize="small" style={{ color: green[500], marginRight: '5px' }} />
                                                                            : <Error fontSize="small" style={{ color: red[500], marginRight: '5px' }} />

                                                                    }
                                                                    {trans(usernameValidMessage)}
                                                                </div>
                                                            )
                                                            : <div />
                                                }
                                            </div>
                                            <div
                                                className={`user-label ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                            >{trans('profile.age')}
                                            </div>
                                            <div className="user-data-3">
                                                <InputNumber
                                                    className={`user-field ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-dropdown-text' : 'light-mode-general-text'}`}
                                                    type="number"
                                                    placeholder={appContext.state.userInfo.age.toString()}
                                                    onChange={(value) => {
                                                        if (value) {
                                                            setAge(parseInt(value.toString(), 10));
                                                        }
                                                    }}
                                                />
                                            </div>
                                            <div
                                                className={`user-label ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                            >{trans('profile.country')}
                                            </div>
                                            <div className="user-data-2">
                                                <Select
                                                    showSearch
                                                    className={`select-input ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-general-text' : 'light-mode-wrapper-standard'}`}
                                                    value={
                                                        country ? appContext.state.currentLanguage.code === 'en'
                                                            ? countriesUS.filter((cty: any) => {
                                                                return cty.id === country;
                                                            })[0].name
                                                            : countriesJP.filter((cty: any) => {
                                                                return cty.id === country;
                                                            })[0].name

                                                            : ''
                                                    }
                                                    onChange={(value: any) => {
                                                        setCountry(value);
                                                    }}
                                                    optionFilterProp="children"
                                                >
                                                    { appContext.state.currentLanguage.code === 'en'
                                                        ? countriesUS.map((ctry: any, index: any) => {
                                                            return (
                                                                <Option
                                                                    className={`select-input ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                                                                    key={index.toString()}
                                                                    value={ctry.id}
                                                                >{ctry.name}
                                                                </Option>
                                                            );
                                                        })
                                                        : countriesJP.map((ctry: any, index: any) => {
                                                            return (
                                                                <Option
                                                                    className={`select-input ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                                                                    key={index.toString()}
                                                                    value={ctry.id}
                                                                >{ctry.name}
                                                                </Option>
                                                            );
                                                        })}
                                                </Select>
                                            </div>
                                            <div
                                                className={`user-label ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                                            >{trans('profile.native_language')}
                                            </div>
                                            <div className="user-data-2">
                                                <Select
                                                    showSearch
                                                    disabled
                                                    className={`select-input ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-general-text' : 'light-mode-wrapper-standard'}`}
                                                    placeholder={languageCodes.filter((languageSet: any): boolean => {
                                                        return languageSet.code === nativeLanguage;
                                                    }).nativeName}
                                                    optionFilterProp="children"
                                                    onChange={(value: string) => {
                                                        setNativeLanguage(value);
                                                    }}
                                                    value={nativeLanguage}
                                                >
                                                    {
                                                        languageCodes.map((languageSet: any) => {
                                                            return (
                                                                <Option
                                                                    className={`select-input ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                                                                    value={languageSet.code}
                                                                >{languageSet.nativeName}
                                                                </Option>
                                                            );
                                                        })
                                                    }
                                                </Select>
                                            </div>
                                            { appContext.state.userInfo.premium && !editingAddLanguage
                                                ? (
                                                    <button
                                                        onClick={() => { setEditingAddLanguage(true); }}
                                                        className={`add-language-button ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-red-button light-mode-wrapper-standard'}`}
                                                        type="button"
                                                    >
                                                        {trans('generic.add_new_learning_langauge')}
                                                    </button>
                                                )
                                                : (
                                                    <div className="user-data-2">
                                                        { appContext.state.userInfo.premium
                                                        && (
                                                            <Select
                                                                showSearch
                                                                placeholder={trans('generic.add_new_learning_langauge')}
                                                                className={`${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-general-text' : 'light-mode-wrapper-standard'}`}
                                                                optionFilterProp="children"
                                                                onChange={(value: string) => {
                                                                    if (appContext.state.userInfo) {
                                                                        if (appContext.state.userInfo.learning) {
                                                                            const updatedLanguageSet = [...appContext.state.userInfo.learning, value];
                                                                            setUpdatedLearningLanguageSet(updatedLanguageSet);
                                                                        } else {
                                                                            setUpdatedLearningLanguageSet([value]);
                                                                        }
                                                                    }
                                                                }}
                                                            >
                                                                {
                                                                    languageCodesSupported.map((languageSet: any) => {
                                                                        if (appContext.state.userInfo && appContext.state.userInfo.learning && !appContext.state.userInfo.learning.includes(languageSet.code)) {
                                                                            return (
                                                                                <Option
                                                                                    className={`select-input ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                                                                                    value={languageSet.code}
                                                                                >{languageSet.nativeName}
                                                                                </Option>
                                                                            );
                                                                        }
                                                                    })
                                                                }
                                                            </Select>
                                                        ) }
                                                    </div>
                                                )}
                                            { appContext.state.userInfo && !appContext.state.userInfo.premium
                                            && (
                                                <div className={`${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-stripe-button'} learning-languages`}>{
                                                    languageCodesSupported.filter((languageSet: any): boolean => {
                                                        if (appContext.state.userInfo && appContext.state.userInfo.learning[0]) {
                                                            return languageSet.code === appContext.state.userInfo.learning[0];
                                                        }
                                                        return false;
                                                    })[0].nativeName
                                                }
                                                </div>
                                            ) }
                                        </>
                                    )
                                    : (
                                        <Form
                                            {...layout}
                                            name="basic"
                                        >
                                            <Form.Item
                                                className={`password-label ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}
                                                label={trans('settings.old_password')}
                                            >
                                                <Input
                                                    className="password-field"
                                                    value={oldPassword}
                                                    type="password"
                                                    onChange={(e) => {
                                                        setOldPassword(e.target.value);
                                                    }}
                                                />
                                            </Form.Item>
                                            <Form.Item
                                                className={`password-label ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}
                                                label={trans('settings.new_password')}
                                            >
                                                <Input
                                                    className="password-field"
                                                    type="password"
                                                    value={newPassword}
                                                    onChange={(e) => {
                                                        setNewPassword(e.target.value);
                                                    }}
                                                />
                                            </Form.Item>
                                            <Form.Item
                                                className={`password-label ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}
                                                label={trans('settings.confirm_password')}
                                            >
                                                <Input
                                                    className="password-field"
                                                    type="password"
                                                    value={confirmNewPassword}
                                                    onChange={(e) => {
                                                        setConfirmNewPassword(e.target.value);
                                                    }}
                                                />
                                            </Form.Item>
                                            <Form.Item
                                                className="test"
                                            >
                                                <button
                                                    type="button"
                                                    className={
                                                        !passwordChangeValid ? 'update-password-button-disabled' : 'update-password-button'
                                                    }
                                                    disabled={!passwordChangeValid}
                                                    onClick={() => {
                                                        updateUserPassword();
                                                    }}
                                                >
                                                    {trans('settings.update_password')}
                                                </button>
                                                <div className="valid-password-error">{trans(errorPassword)}</div>
                                            </Form.Item>
                                        </Form>
                                    ) }
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
};

export default Profile;
