# Start from the latest golang base image
FROM golang:1.14 AS builder
ARG VERSION="v1.0.0-rc-1"
WORKDIR /go/src/github.com/sulangrepo/core/backend
COPY . .
RUN go mod download
EXPOSE 8080
RUN go generate ./cmd/sulang/...
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags "-X main.Version=$VERSION" -o /bin/sulang ./cmd/sulang
CMD [ "/bin/sulang" ]