import { makeStyles, Theme } from '@material-ui/core/styles';

export const useLanguageSelectorStyle = makeStyles((theme: Theme) => {
    return {
        menu: {
            minWidth  : '8em',
            textAlign : 'center',
            fontFamily: 'Electrolize',
        },

        languageName: {
            paddingLeft  : theme.spacing(0.5),
            fontSize     : '0.69rem',
            textTransform: 'uppercase',
            fontWeight   : 800,
            fontFamily   : 'Electrolize',

            [theme.breakpoints.down('sm')]: {
                display: 'none',
            },
        },
    };
});
