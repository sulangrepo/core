import { makeStyles } from '@material-ui/core/styles';

const drawerWidth = 240;

const useDrawerStyles = makeStyles((theme) => {
    return {
        root: {
            [theme.breakpoints.up('lg')]: {
                display: 'none',
            },
            position     : 'absolute',
            left         : '3vw',
            top          : '2.5vh',
            flexDirection: 'column',
            fontFamily   : 'Electrolize',
            overflow     : 'hidden',
            '& hr'       : {
                backgroundColor  : '#1A2B52',
                opacity          : 0.3,
                margin           : theme.spacing(0, 2),
                '&.items-divider': {
                    margin: theme.spacing(1, 2),
                },
            },
            '&.disabled': {
                display: 'none',
            },
        },
        socialMobile: {
            paddingTop   : '1vh',
            display      : 'flex',
            flexDirection: 'column',
        },
        bar: {
            zIndex: 10,
            color : '#FAFCFF',
        },
        appBar: {
            transition: theme.transitions.create(['margin', 'width'], {
                easing  : theme.transitions.easing.sharp,
                duration: theme.transitions.duration.leavingScreen,
            }),
        },
        appBarShift: {
            width     : `calc(100% - ${drawerWidth}px)`,
            marginLeft: drawerWidth,
            transition: theme.transitions.create(['margin', 'width'], {
                easing  : theme.transitions.easing.easeOut,
                duration: theme.transitions.duration.enteringScreen,
            }),
        },
        menuButton: {
            marginRight: theme.spacing(2),
        },
        menuItemList: {
            marginTop      : '8vh',
            backgroundColor: '#94a8f1',
            opacity        : 1.0,
            fontFamily     : 'Electolize',
            overflow       : 'hidden auto',
            flex           : 1,
        },
        menuItem: {
            color                 : '#FAFCFF',
            fontFamily            : 'Electolize',
            padding               : theme.spacing(0, 1),
            '& .menu-item-wrapper': {
                width                    : '100%',
                borderRadius             : 3,
                fontFamily               : 'Electolize',
                padding                  : theme.spacing(0.5, 1),
                display                  : 'flex',
                fontSize                 : '20px',
                zIndex                   : 5,
                alignItems               : 'center',
                '& .MuiListItemText-root': {
                    zIndex                 : 10,
                    fontFamily             : 'Electrolize',
                    '& .MuiTypography-root': {
                        fontFamily: 'Electrolize',
                        fontSize  : '20px',
                        zIndex    : 10,
                        opacity   : 1,
                    },
                },
            },

            '&:disabled': {
                pointerEvents: 'none',
                opacity      : 0.2,
            },
            '&:selected': {
                '& .menu-item-wrapper': {
                    background: '#59d2e2',
                    color     : '#FAFCFF',
                },
            },
        },
        listItemText: {
            textAlign: 'center',
        },
        hide: {
            display: 'none',
        },
        drawer: {
            width     : drawerWidth,
            flexShrink: 0,
        },
        logoImage: {
            top     : '1vh',
            left    : '2vw',
            position: 'absolute',
            maxWidth: '45px',

        },
        drawerPaper: {
            color             : '#FAFCFF',
            background        : '#1A2B52',
            width             : drawerWidth,
            backgroundPosition: 'center center',
            backgroundSize    : 'cover',
            '&::before'       : {
                background: '#1A2B52',
                width     : '100%',
                height    : '100%',
                position  : 'absolute',
                zIndex    : 1,
                top       : 0,
                left      : 0,
            },
        },
        drawerHeader: {
            display        : 'flex',
            backgroundColor: '#fd3168',
            zIndex         : 4,
            alignItems     : 'center',
            padding        : theme.spacing(0, 1),
            ...theme.mixins.toolbar,
            justifyContent : 'flex-end',
        },
        content: {
            flexGrow  : 1,
            padding   : theme.spacing(3),
            transition: theme.transitions.create('margin', {
                easing  : theme.transitions.easing.sharp,
                duration: theme.transitions.duration.leavingScreen,
            }),
            marginLeft: -drawerWidth,
        },
        contentShift: {
            transition: theme.transitions.create('margin', {
                easing  : theme.transitions.easing.easeOut,
                duration: theme.transitions.duration.enteringScreen,
            }),
            marginLeft: 0,
        },
    };
});

export default useDrawerStyles;
