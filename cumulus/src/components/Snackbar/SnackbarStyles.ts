import { makeStyles } from '@material-ui/core/styles';

const useSnackbarStyles = makeStyles((theme) => {
    return {
        root: {
            display: 'flex',
        },
        icon: {
            fontSize: 20,
        },
        iconVariant: {
            opacity    : 0.9,
            marginRight: theme.spacing(1),
        },
        success: {
            display   : 'flex',
            alignItems: 'center',
            marginTop : '7vh',
            position  : 'relative',
        },
        error: {
            display   : 'flex',
            alignItems: 'center',
            marginTop : '7vh',
            position  : 'relative',
        },
    };
});

export default useSnackbarStyles;
