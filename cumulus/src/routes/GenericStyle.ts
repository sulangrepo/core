import { makeStyles } from '@material-ui/core/styles';

const genericStyle = makeStyles((theme) => {
    return {
        container: {
            display       : 'flex',
            flexWrap      : 'wrap',
            justifyContent: 'space-between',
            flexBasis     : 'flex-start',
        },
        close: {
            padding: theme.spacing(0.5),
        },
        formControl: {
            margin  : theme.spacing(1),
            minWidth: 100,
            maxWidth: 200,
        },
        textField: {
            marginBottom: theme.spacing(5),
            marginLeft  : theme.spacing(1),
            marginRight : theme.spacing(1),
            width       : 200,
        },
        longer: {
            marginBottom: theme.spacing(5),
            marginLeft  : theme.spacing(1),
            marginRight : theme.spacing(1),
            width       : 130,
        },
        dense: {
            marginTop: 19,
        },
        menu: {
            width: 200,
        },
        extendedIcon: {
            marginRight: theme.spacing(1),
        },
        margin: {
            margin: theme.spacing(0),
        },
        error: {
            backgroundColor: theme.palette.error.dark,
        },
        info: {
            backgroundColor: theme.palette.primary.main,
        },
        icon: {
            fontSize: 20,
        },
        iconVariant: {
            opacity    : 0.9,
            marginRight: theme.spacing(1),
        },
        message: {
            display   : 'flex',
            alignItems: 'center',
        },
        root: {
            width          : '100%',
            maxWidth       : 360,
            backgroundColor: theme.palette.background.paper,
            display        : 'flex',
            flexDirection  : 'column-reverse',
        },
        listRoot: {
            width    : '100%',
            zIndex   : 3,
            boxShadow: 'rgba(125, 125, 125, 0.19) -1px 3px 7px 0px',
            position : 'relative',
            overflow : 'auto',
            maxHeight: 100,
        },
        listSection: {
            backgroundColor: '#FAFCFF',
            zIndex         : 3,
        },
        ul: {
            backgroundColor: 'inherit',
            zIndex         : 3,
            padding        : 0,
        },
    };
});

export default genericStyle;
