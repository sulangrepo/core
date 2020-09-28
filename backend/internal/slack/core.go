package slack

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/ioutil"
	"net"
	"net/http"
	"time"

	"github.com/sulangrepo/core/backend/internal/logger"
)

var (
	httpTransport = &http.Transport{
		Dial:                  (&net.Dialer{Timeout: 15 * time.Second, KeepAlive: 30 * time.Second}).Dial,
		MaxIdleConnsPerHost:   3,
		TLSHandshakeTimeout:   10 * time.Second,
		ResponseHeaderTimeout: 10 * time.Second,
	}

	httpClient = &http.Client{
		CheckRedirect: checkRedirect,
		Transport:     httpTransport,
		Timeout:       10 * time.Second,
	}
)

func checkRedirect(_ *http.Request, _ []*http.Request) error {
	// Never redirect.
	return errors.New("no redirect")
}

type (
	Client struct {
		webhookURL string
		username   string
		iconEmoji  string
		iconURL    string
	}

	APIError struct {
		statusCode int
	}

	webhookPayload struct {
		Username    string        `json:"username,omitempty"`
		IconEmoji   string        `json:"icon_emoji,omitempty"`
		IconURL     string        `json:"icon_url,omitempty"`
		Channel     string        `json:"channel,omitempty"`
		Text        string        `json:"text"`
		Attachments []*attachment `json:"attachments,omitempty"`
	}

	attachment struct {
		Title string `json:"title"`
		Color string `json:"color,omitempty"`
		Text  string `json:"text"`
	}

	Message struct {
		channel     string
		text        string
		attachments []*attachment
	}
)

func newAPIError(statusCode int) *APIError {
	return &APIError{statusCode: statusCode}
}

func (e *APIError) Error() string {
	return fmt.Sprintf("Slack webhook returned status %d", e.statusCode)
}

func (e *APIError) StatusCode() int {
	return e.statusCode
}

func NewMessage(channel, text string) *Message {
	return &Message{
		channel: channel,
		text:    text,
	}
}

func (m *Message) AttachText(title, color, text string) {
	a := &attachment{
		Title: title,
		Color: color,
		Text:  text,
	}

	m.attachments = append(m.attachments, a)
}

func NewClient(webhookURL, username string) *Client {
	return &Client{webhookURL: webhookURL, username: username}
}

func (c *Client) SetIconEmoji(emoji string) {
	c.iconEmoji = emoji
}

func (c *Client) SetIconURL(url string) {
	c.iconURL = url
}

func (c *Client) callWebhook(m *Message) error {

	payload := &webhookPayload{
		Username:    c.username,
		IconEmoji:   c.iconEmoji,
		IconURL:     c.iconURL,
		Channel:     m.channel,
		Text:        m.text,
		Attachments: m.attachments,
	}

	var reqBody io.Reader

	if jsonBytes, err := json.Marshal(payload); err == nil {
		reqBody = bytes.NewReader(jsonBytes)
	} else {
		logger.Error("[Slack] Failed to encode payload to JSON: %v", err)
		return err
	}

	req, err := http.NewRequest(http.MethodPost, c.webhookURL, reqBody)
	if err != nil {
		logger.Error("[Slack] Failed to set up HTTP request: %v", err)
		return err
	}

	req.Header.Add("Content-Type", "application/json")

	res, err := httpClient.Do(req)
	if err != nil {
		logger.Error("[Slack] Failed to make HTTP request: %v", err)
		return err
	}
	defer res.Body.Close()

	_, err = ioutil.ReadAll(res.Body)
	if err != nil {
		logger.Error("[Slack] Failed to read HTTP response body: %v", err)
		return err
	}

	logger.Debug("[Slack] Received response: HTTP status %d", res.StatusCode)

	if res.StatusCode == http.StatusOK || res.StatusCode == http.StatusCreated || res.StatusCode == http.StatusAccepted || res.StatusCode == http.StatusNoContent {
		return nil
	}

	return newAPIError(res.StatusCode)
}

func (c *Client) SendMessage(channel, text string) error {
	return c.callWebhook(NewMessage(channel, text))
}

func (c *Client) Send(m *Message) error {
	return c.callWebhook(m)
}
