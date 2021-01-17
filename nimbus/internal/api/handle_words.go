package api

import (
	"fmt"
	"strconv"
	"strings"

	"sort"

	"github.com/gin-gonic/gin"
	api_helper "github.com/sulangrepo/core/nimbus/internal/api_helper"
	"github.com/sulangrepo/core/nimbus/internal/config"
	"github.com/sulangrepo/core/nimbus/internal/logger"
	"github.com/sulangrepo/core/nimbus/internal/mongodb"
)

type ByPremium []mongodb.Word

func (a ByPremium) Len() int           { return len(a) }
func (a ByPremium) Less(i, j int) bool { return a[i].Premium != a[j].Premium }
func (a ByPremium) Swap(i, j int)      { a[i], a[j] = a[j], a[i] }

// CreateUserWord is an API we aren't exposing yet.
func CreateUserWord(ctx *gin.Context) {
	var params struct {
		English            string `json:"english" binding:"required"`
		Hiragana           string `json:"hiragana" binding:"required"`
		DefinitionEnglish  string `json:"definitionEnglish" binding:"required"`
		DefinitionJapanese string `json:"definitionJapanese" binding:"required"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)
	if !cc.CheckPremiumUser() {
		api_helper.SendErrorResponse(ctx, 403, api_helper.ErrNonPremiumUser)
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()
	w, err := sess.CreateWord(params.English, params.Hiragana, params.DefinitionEnglish, params.DefinitionJapanese)
	if err != nil {
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendCreatedObject(ctx, w, fmt.Sprintf("/words/%d", w.ID))
}

// FindWord exported
func FindWord(ctx *gin.Context) {

	cc := GetClientContext(ctx)

	id, err := strconv.ParseUint(ctx.Param("wordId"), 10, 64)
	if err != nil {
		logger.Error("[API] Failed to lookup word on behalf of user [%d]: (Word ID error) %s", cc.user.ID, err.Error())
		return
	}
	sess := mongodb.NewSession()
	defer sess.Close()

	stdusr := cc.CheckStandardUser()
	if stdusr == nil {
		return
	}

	w, err := sess.FindWord(id)
	if err != nil {
		logger.Error("[API] Failed to lookup word on behalf of user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}
	api_helper.SendRequestedObject(ctx, w)
}

func setLanguageSupport(nl string, mw mongodb.Word, fw mongodb.Word) mongodb.Word {
	switch nl {
	case "en":
		mw.EN = fw.EN
		break
	case "ja":
		mw.JA = fw.JA
		break
	case "ko":
		mw.KO = fw.KO
		break
	case "zh_t":
		mw.ZHT = fw.ZHT
		break
	case "zh_s":
		mw.ZHS = fw.ZHS
		break
	case "es":
		mw.ES = fw.ES
	default:
		mw.EN = fw.EN
	}
	return mw
}

// FindWordsByFilter is the default word fetch handler
func FindWordsByFilter(ctx *gin.Context) {
	var params struct {
		Category       string `form:"category"`
		Classification string `form:"classification"`
		Coverage       string `form:"coverage"`
	}

	if ctx.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(ctx)

	stdusr := cc.CheckStandardUser()
	if stdusr == nil {
		return
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	w, err := sess.FindWordsWithFilters(params.Category, params.Classification, params.Coverage)
	if err != nil {
		logger.Error("[API] Failed to pull words on behalf of user [%d]: %s", cc.user.ID, err.Error())
		api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
		return
	}

	// handles removal of non-premium content
	if !cc.user.Premium {
		adjws := []mongodb.Word{}
		for _, word := range w {
			// mask all supported languages first
			preserved := word
			word.ES = mongodb.DefaultSet{}
			word.JA = mongodb.RomanjiLang{}
			word.KO = mongodb.RomanjiLang{}
			word.ZHS = mongodb.RomanjiLang{}
			word.ZHT = mongodb.RomanjiLang{}
			// populate native language
			word = setLanguageSupport(cc.user.Native, word, preserved)
			// populate single learning language
			if len(cc.user.Learning) == 0 {
				logger.Error("[API] Failed to pull words on behalf of user [%d]: Learning set is empty %s", cc.user.ID, cc.user.Learning)
				api_helper.SendErrorResponse(ctx, 503, api_helper.ErrDatabase)
				return
			}
			word = setLanguageSupport(cc.user.Learning[0], word, preserved)
			// check if word is premium
			if word.Premium {
				switch cc.user.Learning[0] {
				case "en":
					word.EN = mongodb.DefaultSet{}
					break
				case "ja":
					word.JA = mongodb.RomanjiLang{}
					break
				case "ko":
					word.KO = mongodb.RomanjiLang{}
					break
				case "zh_t":
					word.ZHT = mongodb.RomanjiLang{}
					break
				case "zh_s":
					word.ZHS = mongodb.RomanjiLang{}
					break
				case "es":
					word.ES = mongodb.DefaultSet{}
					break
				}
			}
			adjws = append(adjws, word)
		}
		sort.Sort(ByPremium(adjws))
		api_helper.SendRequestedObject(ctx, adjws)
		return
	}
	api_helper.SendRequestedObject(ctx, w)
}

// FindWordsByKeywordSearch is a premium feature for search
func FindWordsByKeywordSearch(c *gin.Context) {
	var params struct {
		NativeLanguage   string `form:"nativeLanguage"`
		LearningLanguage string `form:"learningLanguage"`
		Search           string `form:"search"`
	}

	if c.Bind(&params) != nil {
		return
	}

	cc := GetClientContext(c)

	if !cc.user.Premium {
		api_helper.SendErrorResponse(c, 403, api_helper.ErrNonPremiumUser)
		return
	}

	keywords := strings.TrimSpace(params.Search)

	learningSupported := false
	nativeSupported := false
	for _, lang := range config.GetStringSlice("api.supportedLanguageCodes") {
		if lang == params.LearningLanguage {
			learningSupported = true
		}
		if lang == params.NativeLanguage {
			nativeSupported = true
		}
	}

	if !learningSupported {
		api_helper.SendErrorResponse(c, 403, api_helper.ErrUnsupportedLanguage)
		return
	}

	langSet := []string{params.NativeLanguage, params.LearningLanguage}
	if !nativeSupported {
		langSet = []string{params.LearningLanguage}
	}

	sess := mongodb.NewSession()
	defer sess.Close()

	words, err := sess.FindWordsWithKeywordSearch(langSet, keywords)
	if err != nil {
		api_helper.SendErrorResponse(c, 503, api_helper.ErrDatabase)
		return
	}

	api_helper.SendRequestedObject(c, words)
}
