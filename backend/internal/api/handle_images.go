package api

import (
	"bytes"
	"encoding/json"
	"fmt"
	"math/rand"
	"strconv"
	"time"

	"github.com/aws/aws-sdk-go/aws"
	"github.com/aws/aws-sdk-go/aws/credentials"
	"github.com/aws/aws-sdk-go/aws/session"
	"github.com/aws/aws-sdk-go/service/s3"
	"github.com/aws/aws-sdk-go/service/s3/s3manager"
	"github.com/gin-gonic/gin"
	"github.com/sulangrepo/core/backend/internal/api_helper"
	"github.com/sulangrepo/core/backend/internal/config"
	"github.com/sulangrepo/core/backend/internal/logger"
	"github.com/sulangrepo/core/backend/internal/mongodb"
)

var (
	s3Service    *s3.S3
	s3Downloader *s3manager.Downloader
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
	sess := session.Must(session.NewSession(cfg))
	s3Downloader = s3manager.NewDownloader(sess)
	svc := s3.New(sess, cfg)
	s3Service = svc
}

// S3Object is a wrapper for creating a new instance of the S3 client with a session
func S3Object(service string) (*session.Session, error) {
	var cfg *aws.Config
	region := config.GetString("api.aws_region")
	cfg = aws.NewConfig().WithRegion(region)
	return session.NewSession(cfg)
}

// UploadImageToS3 handles user images uploads to S3.
func UploadImageToS3(ctx *gin.Context) {
	var params struct {
		ProfileImage string `form:"profileImage" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	id, err := strconv.ParseUint(ctx.Param("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to upload user image: %s", err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	cc := GetClientContext(ctx)

	if cc.user.ID != id {
		logger.Error("[API] Failed to upload user [%d] image. User ID [%d] not the same as context ID [%d].", id, id, cc.user.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInsufficientAuth)
		return
	}

	if params.ProfileImage == "" {
		logger.Error("[API] Failed to upload user [%d] image. Image received is blank.", id)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidImage)
		return
	}

	uploader := s3manager.NewUploaderWithClient(s3Service)

	img, _ := json.Marshal(params.ProfileImage)
	s3params := &s3manager.UploadInput{
		Bucket: aws.String(config.GetString("api.s3_bucket")),        // Bucket to be used
		Key:    aws.String(fmt.Sprintf("user-%d-image", cc.user.ID)), // Name of the file to be saved
		Body:   bytes.NewReader(img),
	}

	_, err = uploader.Upload(s3params, func(u *s3manager.Uploader) {
		u.PartSize = 10 * 1024 * 1024
		u.LeavePartsOnError = false
	})

	if err != nil {
		logger.Error("[API] Failed to upload user [%d] image. Error from S3 uploader: %s", id, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrS3UploadFailed)
		return
	}

	uf := mongodb.UpdateFields{}
	uf.Set("S3ProfileImage", true)
	uf.Set("ProfileImage", "")
	sess.UpdateUser(id, uf)

	if err == mongodb.ErrorDuplicateKey {
		logger.Error("[API] Failed to upload user [%d] image. Duplicate key error: %s", id, err.Error())
		api_helper.SendErrorResponse(ctx, 503, mongodb.ErrorDuplicateKey.Error())
		return
	}

	if err != nil {
		logger.Error("[API] Failed to upload user [%d] image. Database error: %s", id, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendNoContent(ctx)
}

// RetrieveUserImageFromS3 handles retrieval of image data from S3.
func RetrieveUserImageFromS3(ctx *gin.Context) {
	id, err := strconv.ParseUint(ctx.Param("userId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to retrieve user [%d] image. ID parse error: %s", id, err.Error())
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInvalidUserID)
		return
	}
	sess := mongodb.NewSession()
	defer sess.Close()

	cc := GetClientContext(ctx)

	if cc.user.ID != id {
		logger.Error("[API] Failed to retrieve user [%d] image. User ID [%d] not the same as context ID [%d].", id, id, cc.user.ID)
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrInsufficientAuth)
		return
	}

	writer := aws.NewWriteAtBuffer(make([]byte, 0, 1024*512))

	_, err = s3Downloader.Download(writer, &s3.GetObjectInput{
		Bucket: aws.String(config.GetString("api.s3_bucket")),
		Key:    aws.String(fmt.Sprintf("user-%d-image", cc.user.ID)),
	})
	if err != nil {
		logger.Error("[API] Failed to retrieve user [%d] image. Error from S3 Downloader: %s", id, err.Error())
		return
	}
	var pp string
	b := writer.Bytes()
	br := bytes.NewReader(b)

	dec := json.NewDecoder(br)
	if err := dec.Decode(&pp); err != nil {
		logger.Error("[API] Failed to retrieve user [%d] image. Decode error: %s", id, err.Error())
		return
	}

	api_helper.SendRequestedObject(ctx, pp)
}
