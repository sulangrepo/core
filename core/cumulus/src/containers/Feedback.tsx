import React, { useContext, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Form, Input,
} from 'antd';
import feedbackAPI from '../controllers/feedbackAPI';
import { Context, context } from '../context/Context';
import { parseError } from '../utils/Utils';

const Feedback: React.FC = () => {
    const [form] = Form.useForm();
    const [newWord, setNewWord] = useState<string>();
    const [newWordDefinition, setNewWordDefinition] = useState<string>();

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    const handleFeedbackSubmitAttempt = async () => {
        try {
            if (newWord && newWordDefinition && appContext.state.userInfo) {
                const feedbackSubmissionResponse = await feedbackAPI.createNewWordFeedback({
                    userId            : appContext.state.userInfo.id,
                    suggestedWord     : newWord,
                    suggestedDefNative: newWordDefinition,
                });
                if (feedbackSubmissionResponse.status === 201) {
                    appContext.actions.setCallerResource('feedback');
                    appContext.actions.setFeedbackMessage(trans('generic.created', { field_name: trans('user_feedback.name') }));
                    appContext.actions.setErrorExists(false);
                    appContext.actions.setFeedbackOpen(true);
                }
            }
        } catch (error) {
            appContext.actions.setCallerResource('feedback');
            appContext.actions.setFeedbackMessage(parseError(error.message));
            appContext.actions.setErrorExists(true);
            appContext.actions.setFeedbackOpen(true);
        }
    };

    return (
        <div className={`${appContext.state.darkModeOn ? 'dark-mode-blue' : 'light-mode-background'} feedback-submit-wrapper`}>
            <div className={`${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline' : 'light-mode-wrapper-standard'} new-word-form-wrapper`}>
                <button
                    type="button"
                    className="back-to-explore"
                    onClick={() => { history.push('/explore'); }}
                >X
                </button>
                <div className="new-word-title">{trans('user_feedback.new_word')}</div>
                <Form
                    layout="vertical"
                    form={form}
                    initialValues={{ layout: 'vertical' }}
                >
                    <Form.Item
                        className="form-label"
                    >
                        <Input
                            placeholder={trans('user_feedback.new_word')}
                            className="word-feedback-input-word"
                            onChange={(e) => { setNewWord(e.target.value); }}
                        />
                    </Form.Item>
                    <Form.Item
                        className="form-label"
                    >
                        <Input.TextArea
                            placeholder={trans('user_feedback.new_word_definition')}
                            className="word-feedback-input-definition"
                            onChange={(e) => { setNewWordDefinition(e.target.value); }}
                        />
                    </Form.Item>
                    <Form.Item
                        className="submit-wrapper"
                    >
                        <button
                            className="submit-new-word-button"
                            type="button"
                            disabled={!newWord || !newWordDefinition || newWord === '' || newWordDefinition === ''}
                            onClick={() => { handleFeedbackSubmitAttempt(); }}
                        >
                            {trans('user_feedback.submit')}
                        </button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    );
};

export default Feedback;
