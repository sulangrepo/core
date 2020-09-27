package logger

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"os"
	"reflect"
)

type (
	// LogFlag shadows the stdlib log flag
	LogFlag int
	// LogLevel provides type safety for the values of log levels
	LogLevel uint
	// Logger is the MODE standard logger which should be used in all production code.
	// Internally, it binds to a stdlib log.Logger which can be configured using the
	// methods available in this package
	// The log levels and whether/not to generate JSON logs are also configurable
	Logger struct {
		destination *log.Logger
		logLevel    LogLevel
		useJSON     bool
	}

	logData struct {
		Category string   `json:"c"`
		Level    LogLevel `json:"l"`
		Message  string   `json:"m"`
	}
)

// Log levels
const (
	LogLevelFatal LogLevel = iota // 0
	LogLevelError
	LogLevelWarn
	LogLevelInfo
	LogLevelDebug // 4
)

// LogFlags
const (
	Ldate         LogFlag         = 1 << iota // the date in the local time zone: 2009/01/23
	Ltime                                     // the time in the local time zone: 01:23:23
	Lmicroseconds                             // microsecond resolution: 01:23:23.123123.  assumes Ltime.
	Llongfile                                 // full file name and line number: /a/b/c/d.go:23
	Lshortfile                                // final file name element and line number: d.go:23. overrides Llongfile
	LUTC                                      // if Ldate or Ltime is set, use UTC rather than the local time zone
	Lmsgprefix                                // move the "prefix" from the beginning of the line to before the message
	LstdFlags     = Ldate | Ltime             // initial values for the standard logger
)

var (
	defaultDest   = log.New(os.Stderr, "", log.LstdFlags)
	defaultLogger = New()
)

// New  returns a ready-to-use logger instance (DEBUG-level logging to STDOUT)
func New() *Logger {
	return &Logger{
		destination: defaultDest,
		logLevel:    LogLevelDebug,
		useJSON:     false,
	}
}

// SetDestination is used to configure the various parameters of the logger
func (l *Logger) SetDestination(out io.Writer, prefix string, logFlags LogFlag) {
	l.destination = log.New(out, prefix, int(logFlags))
}

// SetLogLevel allows for the configuration of the logging level
func (l *Logger) SetLogLevel(level LogLevel) {
	l.logLevel = level
}

// SetOutputFormat allows for the configuration of JSON output
// TODO: allow for different output formats or change the method name to SetOutputJSON
func (l *Logger) SetOutputFormat(useJSON bool) {
	l.useJSON = useJSON
}

// Debug prints a logging line at DEBUG level
func (l *Logger) Debug(format interface{}, values ...interface{}) {
	l.output(LogLevelDebug, format, values...)
}

// Info prints a logging line at INFO level
func (l *Logger) Info(format interface{}, values ...interface{}) {
	l.output(LogLevelInfo, format, values...)
}

// Warn prints a logging line at WARN level
func (l *Logger) Warn(format interface{}, values ...interface{}) {
	l.output(LogLevelWarn, format, values...)
}

// Error prints a logging line at ERROR level
func (l *Logger) Error(format interface{}, values ...interface{}) {
	l.output(LogLevelError, format, values...)
}

// Fatal prints a logging line at FATAL level and calls os.Exit(1), terminating the application
func (l *Logger) Fatal(format interface{}, values ...interface{}) {
	l.output(LogLevelFatal, format, values...)
	os.Exit(1)
}

func (l *Logger) output(level LogLevel, format interface{}, values ...interface{}) {
	if level > l.logLevel {
		return
	}

	var msg string
	if len(values) > 0 {
		formatValue := reflect.ValueOf(format)

		if formatValue.Kind() == reflect.String {
			msg = fmt.Sprintf(formatValue.String(), values...)
		} else {
			msg = fmt.Sprintf("logger error: format must be a string; got %s", formatValue.Kind().String())
		}
	} else {
		// Single argument
		msg = fmt.Sprint(format)
	}

	if l.useJSON {
		buf, err := json.Marshal(&logData{
			Category: "msg",
			Level:    level,
			Message:  msg,
		})

		if err == nil {
			l.destination.Output(2, string(buf))
		}
	} else {
		var levelTag string
		switch level {
		case LogLevelFatal:
			levelTag = "FATAL"
		case LogLevelError:
			levelTag = "ERROR"
		case LogLevelWarn:
			levelTag = "WARN"
		case LogLevelInfo:
			levelTag = "INFO"
		case LogLevelDebug:
			levelTag = "DEBUG"
		default:
			levelTag = "UNKNOWN"
		}

		l.destination.Println("|", levelTag, "|", msg)
	}
}

// SetLogLevel allows for the configuration of the logging level of the default logger
func SetLogLevel(level LogLevel) {
	defaultLogger.SetLogLevel(level)
}

// SetDestination allows for the configuration of the logging destination of the default logger
func SetDestination(out io.Writer, prefix string, logFlags LogFlag) {
	defaultLogger.SetDestination(out, prefix, logFlags)
}

// SetOutputFormat allows for the configuration of the output format (JSON?) of the default logger
func SetOutputFormat(useJSON bool) {
	defaultLogger.SetOutputFormat(useJSON)
}

// Debug prints a log line at the DEBUG level using the defaultLogger
func Debug(format interface{}, values ...interface{}) {
	defaultLogger.Debug(format, values...)
}

// Info prints a log line at the INFO level using the defaultLogger
func Info(format interface{}, values ...interface{}) {
	defaultLogger.Info(format, values...)
}

// Warn prints a log line at the WARN level using the defaultLogger
func Warn(format interface{}, values ...interface{}) {
	defaultLogger.Warn(format, values...)
}

// Error prints a log line at the ERROR level using the defaultLogger
func Error(format interface{}, values ...interface{}) {
	defaultLogger.Error(format, values...)
}

// Fatal prints a log line at the FATAL level using the defaultLogger
// Warning: this implicitly calls os.Exit(1), so calling this method terminates the calling application
func Fatal(format interface{}, values ...interface{}) {
	defaultLogger.Fatal(format, values...)
}
