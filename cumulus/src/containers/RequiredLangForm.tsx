import React, { useContext, useState, useEffect } from 'react';
import ReactGA from 'react-ga';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Select } from 'antd';
import { UpdatableUserAttributes } from '../entities/API';
import { context, Context } from '../context/Context';
import { parseError } from '../utils/Utils';
import usersAPI from '../controllers/usersAPI';

const countriesUS = require('../utils/countries.json');
const countriesJP = require('../utils/countries_ja.json');
const languageCodes = require('../utils/language_codes.json');
const supportedLangs = require('../utils/language_codes_supported.json');

const { Option } = Select;

const RequiredLangForm: React.FC = () => {

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const [tabIndex, setTabIndex] = useState<number>(0);
    const [country, setCountry] = useState<number>();
    const [studyingLanguage, setStudyingLanguage] = useState<Array<string>>();
    const [nativeLanguage, setNativeLanguage] = useState<string>();
    const [formValid, setFormValid] = useState<boolean>(false);
    const history = useHistory();


    const handleFormSubmission = async () => {
        // perform update
        if (appContext.state.userInfo && country && nativeLanguage && studyingLanguage) {
            try {
                const updatedData: UpdatableUserAttributes = {
                    id      : appContext.state.userInfo.id,
                    country,
                    learning: studyingLanguage,
                    native  : nativeLanguage,
                };
                const formResponse = await usersAPI.updateUser(updatedData);
                if (formResponse.status === 204) {
                    appContext.actions.checkUserAuthentication();
                    if (appContext.state.cardData.length === 0) {
                        appContext.actions.fetchAllWords();
                    }
                    setTimeout(
                        () => {
                            history.push('/explore');
                        },
                        1000,
                    );
                }
            } catch (error) {
                appContext.actions.setCallerResource('profile');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setErrorExists(true);
                appContext.actions.setFeedbackOpen(true);
            }
        }
    };
    useEffect(
        () => {
            window.scrollTo(0, 0);
            ReactGA.set({ page: history.location.pathname });
            ReactGA.pageview(history.location.pathname);

            const checkFormValid = () => {
                if (country && studyingLanguage && nativeLanguage) {
                    setFormValid(true);
                } else {
                    setFormValid(false);
                }
            };
            checkFormValid();
        },
        [country, studyingLanguage, nativeLanguage, history.location.pathname],
    );
    return (
        <div className={`outer-form-wrapper ${appContext.state.darkModeOn && 'dark-mode-blue'}`}>
            { appContext.state.userInfo
            && (
                <div className="form-wrapper">
                    {
                        tabIndex === 0
                   && (
                       <div className="generic-tab">
                           <div className="welcome-header">{trans('form.welcome_message', { name: appContext.state.userInfo.name })}</div>
                           <p className="form-details">{trans('form.additional_details')}</p>
                           <div className="control-wrapper-1">
                               <button
                                   className="generic-next-button"
                                   type="button"
                                   onClick={() => { return setTabIndex(tabIndex + 1); }}
                               >{trans('games.generic.next')}
                               </button>
                           </div>
                       </div>
                   )
                    }
                    {
                        tabIndex === 1
                   && (
                       <div className="generic-tab">
                           <div className="where-are-you-from">{trans('form.home_country')}</div>
                           <Select
                               showSearch
                               className="select-input"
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
                                       return <Option className="select-input" key={index.toString()} value={ctry.id}>{ctry.name}</Option>;
                                   })
                                   : countriesJP.map((ctry: any, index: any) => {
                                       return <Option className="select-input" key={index.toString()} value={ctry.id}>{ctry.name}</Option>;
                                   })}
                           </Select>
                           <div className="native-language">{trans('form.native_language')}</div>
                           <Select
                               showSearch
                               className="select-input"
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
                                           <Option className="select-input" value={languageSet.code}>{languageSet.nativeName}</Option>
                                       );
                                   })
                               }
                           </Select>
                           <div className="learning-language">{trans('form.learning_language')}</div>
                           <Select
                               showSearch
                               className="select-input"
                               placeholder={languageCodes.filter((languageSet: any): boolean => {
                                   return languageSet.code === studyingLanguage;
                               }).nativeName}
                               optionFilterProp="children"
                               onChange={(value: string) => {
                                   setStudyingLanguage([value]);
                               }}
                               value={studyingLanguage && studyingLanguage[0]}
                           >
                               {
                                   supportedLangs.map((languageSet: any) => {
                                       return (
                                           <Option className="select-input" value={languageSet.code}>{`${languageSet.nativeName} (${languageSet.name})`}</Option>
                                       );
                                   })
                               }
                           </Select>
                           <div className="control-wrapper-2">
                               <button
                                   className="generic-previous-button"
                                   type="button"
                                   onClick={() => { return setTabIndex(tabIndex - 1); }}
                               >{trans('games.generic.previous')}
                               </button>
                               <button
                                   className="generic-next-button"
                                   type="button"
                                   disabled={!formValid}
                                   onClick={() => { handleFormSubmission(); }}
                               >{trans('form.lets_go')}
                               </button>
                           </div>
                       </div>
                   )
                    }
                    {
                        tabIndex === 2
                   && <div className="generic-tab" />
                    }
                </div>
            ) }
        </div>
    );
};

export default RequiredLangForm;
