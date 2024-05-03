import React, { useState } from 'react';
import {
    Snackbar, SnackbarContent, Icon, IconButton,
} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import { useTranslation } from 'react-i18next';
import useSnackbarStyles from './SnackbarStyles';

interface SnackbarProps {
    message: string|undefined,
    type: string
}
const SnackbarComponent = (props: SnackbarProps) => {
    const [feedbackOpen, setFeedbackOpen] = useState<boolean>(true);
    const { t: trans } = useTranslation();
    const classes = useSnackbarStyles();

    return (
        <Snackbar
            anchorOrigin={{
                vertical  : 'top',
                horizontal: 'center',
            }}
            open={feedbackOpen && props.message !== undefined}
            autoHideDuration={6000}
            onClose={() => { return setFeedbackOpen(false); }}
        >
            <SnackbarContent
                aria-describedby="client-snackbar"
                message={(
                    <span id="client-snackbar" className={props.type === 'message' ? classes.success : classes.error}>
                        <Icon className={classes.iconVariant} />
                        {props.message ? trans(props.message) : 'TEST'}
                    </span>
                )}
                action={[
                    <IconButton
                        key="close"
                        aria-label="close"
                        color="inherit"
                        onClick={() => { return setFeedbackOpen(false); }}
                    >
                        <CloseIcon className={classes.icon} />
                    </IconButton>,
                ]}
            />
        </Snackbar>
    );
};

export default SnackbarComponent;
