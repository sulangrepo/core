import React, { useContext, useState, useEffect } from 'react';
import { IconButton, Menu, MenuItem } from '@material-ui/core';
import Translate from '@material-ui/icons/Translate';
import KeyboardArrowDown from '@material-ui/icons/KeyboardArrowDown';
import { useTranslation } from 'react-i18next';
import { Context, context } from '../../context/Context';
import { useLanguageSelectorStyle } from './LanguageSelectorStyle';
import { LANGUAGE_SET } from '../../utils/Constants';
import { Language } from '../../entities/API';
/**
 * This is the Language dropdown selector component which can be used any where in the app. To use the component, add this to the
 * template <LanguageSelector />
 */
const LanguageSelector: React.FC = () => {

    const appContext = useContext<Context>(context);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

    // Use the selected project ID as translation namespace is there is one selected
    const namespace = appContext.state.currentLanguage.code;
    const { t: trans } = useTranslation(namespace);
    const open = Boolean(anchorEl);
    const classes = useLanguageSelectorStyle();

    const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const setLanguage = (language: Language) => {
        // store preference inn local storage
        localStorage.setItem('lang_pref', language.code);
        if (language.code !== appContext.state.currentLanguage.code) {
            appContext.actions.setCurrentLanguage(language);
        }
    };

    useEffect(
        () => {
            // listen for changes to app current language
        },
        [appContext.state.currentLanguage],
    );

    return (
        <div>
            <IconButton
                style={{ backgroundColor: 'transparent' }}
                onClick={handleMenu}
                color="inherit"
            >
                <Translate />
                <span className={`lang-label ${classes.languageName}`}>
                    {trans(appContext.state.currentLanguage.name)}
                </span>
                <KeyboardArrowDown />
            </IconButton>
            <Menu
                anchorEl={anchorEl}
                anchorOrigin={{
                    vertical  : 'top',
                    horizontal: 'right',
                }}
                keepMounted
                transformOrigin={{
                    vertical  : 'top',
                    horizontal: 'right',
                }}
                open={open}
                onClose={handleClose}
            >
                {LANGUAGE_SET.map(
                    (language: Language): JSX.Element => {
                        return (
                            <MenuItem
                                className={classes.menu}
                                key={language.code}
                                onClick={() => {
                                    handleClose();
                                    setLanguage(language);
                                }}
                                selected={
                                    language.code === appContext.state.currentLanguage.code
                                }
                            >
                                {language.nativeName}
                            </MenuItem>
                        );
                    },
                )}
            </Menu>
        </div>
    );
};

export default LanguageSelector;
