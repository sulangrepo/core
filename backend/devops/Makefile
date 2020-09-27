VERSION=UNKNOWN

# api.sulang.io
SULANG_WORKSPACE=server

setup:
	mkdir -p bin

build: build_sulang

build_sulang:
	go build -o ./bin/sulang -ldflags "-X main.version=${VERSION}" ./${SULANG_WORKSPACE}/main

test_sulang:
	go test ./${SULANG_WORKSPACE}/server

test: test_sulang

.PHONY: sulang
