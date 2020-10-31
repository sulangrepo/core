import React, { useState, useContext, useEffect } from 'react';
import ReactGA from 'react-ga';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Select } from 'antd';
import Search from 'antd/lib/input/Search';
import { useDebounce } from 'use-debounce/lib';
import { BiShuffle } from 'react-icons/bi';
import { ImStatsBars } from 'react-icons/im';

import {
    WORD_CATEGORIES,
    WORD_TYPES,
    COVERAGE,
} from '../../utils/Constants';
import { Context, context } from '../../context/Context';
import { capitalizeFirst, shuffleArray } from '../../utils/Utils';
import wordsAPI from '../../controllers/wordsAPI';

const { Option } = Select;

export const Toolbar = () => {
    const appContext: Context = useContext(context);
    const [categoryFilter, setCategoryFilter] = useState(appContext.state.currentCategory);
    const [coverageFilter, setCoverageFilter] = useState(appContext.state.currentCoverage);
    const [phraseTypeFilter, setPhraseTypeFilter] = useState(appContext.state.currentPhraseType);
    const [search, setSearch] = useState<string>();
    const [searchTextDebouncedValue] = useDebounce(search, 1100);

    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    const renderFilterHelper = (
        key: string,
        name: string,
        options: Array<any>,
        defaultMessage: string,
        defaultValue: string,
        value: string|undefined,
    ): React.ReactNode => {
        return (
            <>
                <Select
                    className={`select-category-filter ${appContext.state.darkModeOn && 'dark-mode-wrapper-with-outline dark-mode-general-text'}`}
                    showSearch
                    style={{ width: 200 }}
                    placeholder={name}
                    optionFilterProp="children"
                    onChange={(val: string) => {
                        if (key === 'category') {
                            setCategoryFilter(val);
                            appContext.actions.setCurrentCategory(val);
                            appContext.actions.filterCards(false, val, appContext.state.currentCoverage, appContext.state.currentPhraseType);
                        } else if (key === 'coverage') {
                            setCoverageFilter(val);
                            appContext.actions.setCurrentCoverage(val);
                            appContext.actions.filterCards(false, appContext.state.currentCategory, val, appContext.state.currentPhraseType);
                        } else {
                            setPhraseTypeFilter(val);
                            appContext.actions.setCurrentPhraseType(val);
                            appContext.actions.filterCards(false, appContext.state.currentCategory, appContext.state.currentCoverage, val);
                        }
                    }}
                    value={value !== undefined ? value : defaultValue}
                    defaultValue={defaultMessage}
                >
                    <Option
                        className={`select-input ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                        value={defaultValue}
                    >{defaultMessage}
                    </Option>
                    {options.map((option: any, index) => {
                        return (
                            <Option
                                className={`select-input ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard dark-mode-general-text'}`}
                                key={index.toString()}
                                value={(option.attribute)}
                            >{capitalizeFirst(trans(option.key))}
                            </Option>
                        );
                    })}
                </Select>
            </>
        );
    };

    const fetchWordsWithKeyword = async () => {
        if (search && search !== '') {
            if (appContext.state.userInfo && appContext.state.userInfo.native) {
                const fetchResponse = await wordsAPI.fetchWordsWithKeywordSearch(appContext.state.userInfo.native, appContext.state.currentlyStudyingLanguage, search);
                if (fetchResponse.status === 200) {
                    appContext.actions.setfilteredCardData(fetchResponse.data);
                }
            }
        } else if (search === '') {
            appContext.actions.fetchAllWords();
        }
    };

    useEffect(() => {
        fetchWordsWithKeyword();

    }, [searchTextDebouncedValue]);

    return (
        <>
            <div className="filter-section-wrapper">
                {renderFilterHelper(
                    'category',
                    'categoryFilter',
                    WORD_CATEGORIES,
                    trans('slang.all_categories'),
                    '',
                    categoryFilter,
                )}
                {renderFilterHelper(
                    'coverage',
                    'coverageFilter',
                    COVERAGE,
                    trans('slang.all_languages'),
                    '',
                    coverageFilter,
                )}
                {renderFilterHelper(
                    'phrase',
                    'phraseTypeFilter',
                    WORD_TYPES,
                    trans('slang.all_phrases'),
                    '',
                    phraseTypeFilter,
                )}
            </div>
            {
                appContext.state.userInfo && appContext.state.userInfo.premium && (
                    <Search
                        className="search-bar"
                        placeholder={trans('explore.search')}
                        onChange={(e) => { setSearch(e.target.value); }}
                        onSearch={(value) => { setSearch(value); }}
                    />
                )
            }
            { appContext.state.userInfo
            && (
                <div className="events-wrapper">
                    <button
                        type="button"
                        className={appContext.state.userInfo.premium ? 'add-word-button' : 'add-word-button solo'}
                        onClick={() => {
                            ReactGA.event({
                                category: 'New Card',
                                action  : 'User clicked the new card button.',
                            });
                            history.push('/feedback');
                        }}
                    >
                        <span>+</span>
                    </button>
                    <button
                        type="button"
                        className={appContext.state.userInfo.premium ? 'shuffle-button' : 'shuffle-button solo'}
                        onClick={() => {
                            ReactGA.event({
                                category: 'Shuffle',
                                action  : 'User shuffled the deck.',
                            });
                            appContext.actions.shuffleCards();
                        }}
                    >
                        <BiShuffle />
                    </button>
                    <button
                        type="button"
                        className={appContext.state.userInfo.premium ? 'shuffle-button' : 'shuffle-button solo'}
                        onClick={() => {
                            ReactGA.event({
                                category: 'Stats',
                                action  : 'User clicked the stats button.',
                            });
                            history.push("/stats");
                        }}
                    >
                        <ImStatsBars />
                    </button>
                </div>
            ) }
        </>
    );
};

export default Toolbar;
