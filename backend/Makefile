# 
# e.g. $ make RELEASE=2.36.0-rc.1 build-bin
#
RELEASE = "UNKNOWN"
DOCKERTAG = v1.1.0
SSHKEY = `cat ~/.ssh/id_rsa`
SERVICES_WO_TMPL := sulang
BUILD_ARGS_WO_TMPL := $(foreach var,$(SERVICES_WO_TMPL), "-f devops/Dockerfile.runtime -t mattthewong/$(subst _,-,$(var)) --build-arg binary=$(var)")
BUILD_ARGS := $(BUILD_ARGS_WO_TMPL) 
BRANCH_NAME = master
BACKEND = _backend
test:
	@for service in $(BUILD_ARGS); do \
		echo $$service; \
	done

# build-conf:	
# 	mkdir -p tmp
# 	git clone --branch $(BRANCH_NAME) git@github.com:sulang/devops.git tmp/devops_git 2> /dev/null || (cd tmp/devops_git ; git pull)
# 	docker build -f devops/Dockerfile.builder.conf -t mattthewong/main-conf-builder --build-arg version=$(RELEASE) .

build-bin:
	go get ./...
	rm -rf tmp 
	mkdir -p tmp
	cp -r ${GOPATH}/pkg/mod tmp/mod
	chmod -R u+w tmp 2> /dev/null
	docker build -f devops/Dockerfile.builder.bin -t mattthewong/main-bin-builder --build-arg version=$(RELEASE) .

build-services:
	for args in $(BUILD_ARGS); do \
		docker build $$args .; \
	done

build: build-services
# build-bin
# build-conf
# build-tmpl
cleanup-builds:
	docker rmi -f `docker images mattthewong/main-* -q`

cleanup-runtime:
	docker rmi -f `docker images mattthewong* -q`

dist:
	for service in $(SERVICES); do \
		docker tag mattthewong/$$service:latest mattthewong/$$service${BACKEND}:${DOCKERTAG}; \
	done
# docker push tinkermode/platform-$$service:${DOCKERTAG};

dist-noversion:
	for service in $(SERVICES); do \
		docker push mattthewonng/$$service; \
	done

cleanup: cleanup-runtime cleanup-builds

.PHONY: cleanup-builds cleanup-runtime

