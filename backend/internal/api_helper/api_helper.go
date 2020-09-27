package api_helper

import "github.com/gin-gonic/gin"

const (
	AuthScheme = "MattWong"
)

// Send an HTTP error response with the specified status code. The reason
// string is returned as a field in the returned error object.
func SendErrorResponseWithData(c *gin.Context, code int, reason string, data gin.H) {
	if code == 401 {
		c.Writer.Header().Set("WWW-Authenticate", AuthScheme+` realm="restricted"`)
	}

	if data == nil {
		c.JSON(code, gin.H{"reason": reason})
	} else {
		c.JSON(code, gin.H{"reason": reason, "data": data})
	}
}

func SendErrorResponse(c *gin.Context, code int, reason string) {
	SendErrorResponseWithData(c, code, reason, nil)
}

// Send an HTTP status 201 response along with a newly created object.
// The objURI is used in the Location header.
func SendCreatedObject(gc *gin.Context, obj interface{}, objURI string) {
	gc.Writer.Header().Set("Location", objURI)
	gc.JSON(201, obj)
}

// Send an HTTP status 200 response along with the requested object.
func SendRequestedObject(gc *gin.Context, obj interface{}) {
	gc.JSON(200, obj)
}

// Send an HTTP status 204 response. Use this when request has been successfully
// processed and no content is needed to be returned.
func SendNoContent(gc *gin.Context) {
	gc.Writer.WriteHeader(204)
}
