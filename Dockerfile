# Start from the latest golang base image
FROM golang:1.14 AS builder
ARG VERSION="v1.0.3-rc-2"
WORKDIR /go/src/github.com/sulangrepo/core
COPY . .
RUN go mod download
EXPOSE 8080
RUN go generate ./...
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags "-X main.Version=$VERSION" -o /bin/sulang ./nimbus/cmd/sulang
CMD [ "/bin/sulang" ]