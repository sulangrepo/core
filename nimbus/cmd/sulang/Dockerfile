# Start from the latest golang base image
FROM golang:1.14 AS builder
ARG VERSION=""
ARG GITHUB_TOKEN
WORKDIR /go/src/github.com/sulangrepo/core
COPY go.mod go.mod
COPY go.sum go.sum
COPY nimbus nimbus
RUN git config --global url."https://git:${GITHUB_TOKEN}@github.com/sulangrepo".insteadOf "https://github.com/sulangrepo"
RUN go generate ./nimbus/...
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags "-X main.version=$VERSION" -o /bin/sulang ./nimbus/cmd/sulang
EXPOSE 8080
CMD [ "/bin/sulang" ]
