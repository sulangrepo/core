package logger

import (
	"log/syslog"
	"os"
	"strings"
)

var syslogWriter *syslog.Writer

// InitServiceLogger uses a local syslog daemon to forward to the log server.
func InitServiceLogger(useSyslog bool, level LogLevel, name string) {
	tag := strings.ToUpper(name)

	if useSyslog {
		logWriter, err := syslog.New(syslog.LOG_LOCAL1|syslog.LOG_NOTICE, tag)
		if err == nil {
			// Prefix and timestamp are omitted here, because syslog takes care of those.
			SetDestination(logWriter, "", 0)
			SetOutputFormat(true)
		}
	} else {
		SetDestination(os.Stderr, "["+tag+"] ", LstdFlags)
	}

	SetLogLevel(level)
}