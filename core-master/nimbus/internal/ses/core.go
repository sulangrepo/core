package ses

import (
	"bytes"
	"context"
	"fmt"
	"html/template"
	"io/ioutil"
	"log"
	"math/rand"
	"net/http"
	"time"

	"github.com/aws/aws-sdk-go/aws"
	"github.com/aws/aws-sdk-go/aws/awserr"
	"github.com/aws/aws-sdk-go/aws/credentials"
	"github.com/aws/aws-sdk-go/aws/session"
	"github.com/aws/aws-sdk-go/service/ses"
	"github.com/gin-gonic/gin"
	"github.com/rakyll/statik/fs"
	"github.com/sulangrepo/core/nimbus/internal/config"
	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
	_ "github.com/sulangrepo/core/nimbus/internal/ses/statik"
)

type (
	settings struct {
		// Email represents the target mailing address.
		Email string `json:"email"`
	}

	email struct {
		Sess            *session.Session
		Settings        settings
		Hostname        string
		FromMailAddress string
	}

	mailTemplateVariables struct {
		Name             string `json:"name"`
		UnsubscribeToken string `json:"unsubscribeTokem"`
	}
)

const (
	welcomeENHeader  = "Welcome to the Sulang community!"
	welcomeESHeader  = "¡Bienvenido a la comunidad de Sulang!"
	welcomeJAHeader  = "Sulangコミュニティへようこそ！"
	welcomeKOHeader  = "Sulang 커뮤니티에 오신 것을 환영합니다!"
	welcomeZHSHeader = "欢迎来到Sulang团队社区！"
	welcomeZHTHeader = "歡迎來到Sulang團隊社區！"
)

var (
	sess               *session.Session
	welcomeENTemplate  *template.Template
	welcomeESTemplate  *template.Template
	welcomeJATemplate  *template.Template
	welcomeKOTemplate  *template.Template
	welcomeZHSTemplate *template.Template
	welcomeZHTTemplate *template.Template
)

func init() {
	rand.Seed(time.Now().UnixNano())
	var cfg *aws.Config

	region := config.GetString("api.aws_region")

	if !config.ProdModeEnabled {
		creds := credentials.NewSharedCredentials("", config.GetString("api.aws_profile"))
		if _, err := creds.Get(); err != nil {
			logger.Error("[TLS] Failed to set up credentials for AWS SecretsManager: %s", err.Error())
			return
		}
		cfg = aws.NewConfig().WithRegion(region).WithCredentials(creds)
	} else {
		logger.Debug("AWS is using IAM role")
		cfg = aws.NewConfig().WithRegion(region)
	}

	sess = session.Must(session.NewSession(cfg))

	statikFS, err := fs.New()
	if err != nil {
		log.Fatal(err)
	}

	welcomeENTemplate = parseTemplate(statikFS, "/templates/welcome_en.html", "welcomeENMail")
	welcomeESTemplate = parseTemplate(statikFS, "/templates/welcome_es.html", "welcomeESMail")
	welcomeJATemplate = parseTemplate(statikFS, "/templates/welcome_ja.html", "welcomeJAMail")
	welcomeKOTemplate = parseTemplate(statikFS, "/templates/welcome_ko.html", "welcomeKOMail")
	welcomeZHSTemplate = parseTemplate(statikFS, "/templates/welcome_zh_s.html", "welcomeZHSMail")
	welcomeZHTTemplate = parseTemplate(statikFS, "/templates/welcome_zh_t.html", "welcomeZHTMail")
}

func parseTemplate(fs http.FileSystem, tplFilePath string, tplName string) *template.Template {
	r, err := fs.Open(tplFilePath)
	if err != nil {
		logger.Fatal("Failed to open the file (%s) from statikFs: %v", tplFilePath, err)
	}
	defer r.Close()

	contents, err := ioutil.ReadAll(r)
	if err != nil {
		logger.Fatal("Failed to read the file (%s) from statikFs: %v", tplFilePath, err)
	}

	return template.Must(template.New(tplName).Parse(string(contents))) // panic if invalid template
}

func drawBody(tpl *template.Template, variables mailTemplateVariables) (string, error) {
	buffer := bytes.NewBuffer([]byte{})

	if err := tpl.Execute(buffer, variables); err != nil {
		return "", err
	}

	return buffer.String(), nil
}

// SendMail is the main handler for sending a generic email
func (e email) SendMail(ctx context.Context, subject, textBody, htmlBody string) error {
	// Create an SES session.
	svc := ses.New(e.Sess)

	// Assemble the email.
	input := &ses.SendEmailInput{
		Destination: &ses.Destination{
			CcAddresses: []*string{},
			ToAddresses: []*string{
				aws.String(e.Settings.Email),
			},
		},
		Message: &ses.Message{
			Body: &ses.Body{
				Html: &ses.Content{
					Charset: aws.String("UTF-8"),
					Data:    aws.String(htmlBody),
				},
				Text: &ses.Content{
					Charset: aws.String("UTF-8"),
					Data:    aws.String(textBody),
				},
			},
			Subject: &ses.Content{
				Charset: aws.String("UTF-8"),
				Data:    aws.String(subject),
			},
		},
		Source: aws.String(e.FromMailAddress),
	}
	// Attempt to send the email.
	result, err := svc.SendEmail(input)
	// Display error messages if they occur.
	if err != nil {
		if aerr, ok := err.(awserr.Error); ok {
			switch aerr.Code() {
			case ses.ErrCodeMessageRejected:
				logger.Error("[SES]: Failed to send email: %s (%s).", ses.ErrCodeMessageRejected, aerr.Error())
			case ses.ErrCodeMailFromDomainNotVerifiedException:
				logger.Error("[SES]: Failed to send email: %s (%s).", ses.ErrCodeMailFromDomainNotVerifiedException, aerr.Error())
			case ses.ErrCodeConfigurationSetDoesNotExistException:
				logger.Error("[SES]: Failed to send email: %s (%s).", ses.ErrCodeConfigurationSetDoesNotExistException, aerr.Error())
			default:
				logger.Error("[SES]: Failed to send email: (%s).", aerr.Error())
			}
		} else {
			logger.Error("[SES]: Failed to send email: (%s).", aerr.Error())
		}
		return err
	}

	logger.Info("[SES]: Email successfully sent to %s (message ID %s).", e.Settings.Email, *result.MessageId)
	return nil
}

// SendWelcomeEmail is the main handler for sending welcome emails to newly registered users.
func SendWelcomeEmail(ctx *gin.Context, mgoSess *mongodb.Session, language string, u *mongodb.User) error {

	template := welcomeENTemplate
	header := welcomeENHeader
	textBody := fmt.Sprintf("Welcome to the Sulang community, %s! We hope you enjoy the journey, and find us helpful. Best, The Sulang Team", u.Name)

	switch language {
	case "es":
		template = welcomeESTemplate
		header = welcomeESHeader
		textBody = fmt.Sprintf("¡Bienvenido a la comunidad de Sulang, %s! Esperamos que disfrute del viaje y nos encuentre útiles. Saludos, El equipo de Sulang", u.Name)

	case "ja":
		template = welcomeJATemplate
		header = welcomeJAHeader
		textBody = fmt.Sprintf("%s-さん、Sulangコミュニティ、へようこそ！旅を楽しんでいただければ幸いです。ベスト、Sulangチーム", u.Name)

	case "ko":
		template = welcomeKOTemplate
		header = welcomeKOHeader
		textBody = fmt.Sprintf("Sulang 커뮤니티에 오신 것을 환영합니다, %s! 여행을 즐기시고 도움이 되었기를 바랍니다. 최고, Sulang 팀", u.Name)

	case "zh_s":
		template = welcomeZHSTemplate
		header = welcomeZHSHeader
		textBody = fmt.Sprintf("欢迎来到Sulang社区，%s！希望您喜欢这个旅程，对我们有所帮助。最好，苏朗团队", u.Name)

	case "zh_t":
		template = welcomeZHTTemplate
		header = welcomeZHTHeader
		textBody = fmt.Sprintf("歡迎來到Sulang社區，%s！希望您喜歡這個旅程，對我們有所幫助。最好，蘇朗團隊", u.Name)

	default:
		template = welcomeENTemplate
		header = welcomeENHeader
	}
	// may need to remove this for now...
	// causing a bug on email send occassionally.
	// nonce, err := mgoSess.MakeUserEmailNonce(u)
	// if err != nil {
	// 	return err
	// }

	htmlBody, err := drawBody(template, mailTemplateVariables{
		Name: u.Name,
		// UnsubscribeToken: EncodeVerificationTokenForEmail(u.Email, nonce),
	})
	if err != nil {
		return err
	}

	e := email{
		Sess: sess,
		Settings: settings{
			Email: u.Email,
		},
		Hostname:        config.GetString("ses.hostname"),
		FromMailAddress: config.GetString("ses.fromEmailAddress"),
	}

	if err := e.SendMail(ctx, header, textBody, htmlBody); err != nil {
		return err
	}
	return nil
}
