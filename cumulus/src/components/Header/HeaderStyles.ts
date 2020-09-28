import { fade, makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles((theme) => {
    return {
        grow: {
            flexGrow: 1,
        },
        profileImage: {
            maxWidth    : '35px',
            borderRadius: '50%',
            border      : '2px solid #353d45',
        },
        menuButton: {
            marginRight: theme.spacing(2),
            color      : '#FAFAFA',
            marginLeft : '2em',
            width      : '70px',
            marginTop  : '20px',
        },
        closedButton: {
            marginRight: theme.spacing(2),
            visibility : 'hidden',
        },
        title: {
            display                     : 'none',
            [theme.breakpoints.up('sm')]: {
                display: 'block',
            },
        },
        adminTitle: {
            display                     : 'none',
            [theme.breakpoints.up('sm')]: {
                display: 'block',
            },
            '&:disabled': {
                color: '#FF0000',
            },
        },
        search: {
            position       : 'relative',
            borderRadius   : theme.shape.borderRadius,
            backgroundColor: fade(theme.palette.common.white, 0.15),
            '&:hover'      : {
                backgroundColor: fade(theme.palette.common.white, 0.25),
            },
            marginRight                 : theme.spacing(2),
            marginLeft                  : 0,
            width                       : '100%',
            [theme.breakpoints.up('sm')]: {
                marginLeft: theme.spacing(3),
                width     : 'auto',
            },
        },
        searchIcon: {
            width         : theme.spacing(7),
            height        : '100%',
            position      : 'absolute',
            pointerEvents : 'none',
            display       : 'flex',
            alignItems    : 'center',
            justifyContent: 'center',
        },
        inputRoot: {
            color: 'inherit',
        },
        inputInput: {
            padding                     : theme.spacing(1, 1, 1, 7),
            transition                  : theme.transitions.create('width'),
            width                       : '100%',
            [theme.breakpoints.up('md')]: {
                width: 200,
            },
        },
        sectionDesktop: {
            display                     : 'none',
            [theme.breakpoints.up('md')]: {
                display: 'flex',
            },
        },
        sectionMobile: {
            display                     : 'flex',
            [theme.breakpoints.up('md')]: {
                display: 'none',
            },
        },
    };
});

export default useStyles;
