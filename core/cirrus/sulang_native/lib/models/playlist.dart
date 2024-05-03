import 'dart:convert';

// To parse this JSON data, do
//
//     final playlist = playlistFromJson(jsonString);

Playlist playlistFromJson(String str) => Playlist.fromJson(json.decode(str));

String playlistToJson(Playlist data) => json.encode(data.toJson());

class Playlist {
    Playlist({
        this.id,
        this.userId,
        this.name,
        this.wordSet,
        this.totalFcAttempts,
        this.totalMcAttempts,
        this.totalWfAttempts,
        this.avgFcAccuracy,
        this.avgMcAccuracy,
        this.public,
        this.tags,
    });

    Id id;
    Id userId;
    String name;
    List<WordSet> wordSet;
    Id totalFcAttempts;
    Id totalMcAttempts;
    Id totalWfAttempts;
    int avgFcAccuracy;
    int avgMcAccuracy;
    bool public;
    dynamic tags;

    factory Playlist.fromJson(Map<String, dynamic> json) => Playlist(
        id: Id.fromJson(json["_id"]),
        userId: Id.fromJson(json["userId"]),
        name: json["name"],
        wordSet: List<WordSet>.from(json["wordSet"].map((x) => WordSet.fromJson(x))),
        totalFcAttempts: Id.fromJson(json["totalFCAttempts"]),
        totalMcAttempts: Id.fromJson(json["totalMCAttempts"]),
        totalWfAttempts: Id.fromJson(json["totalWFAttempts"]),
        avgFcAccuracy: json["avgFCAccuracy"],
        avgMcAccuracy: json["avgMCAccuracy"],
        public: json["public"],
        tags: json["tags"],
    );

    Map<String, dynamic> toJson() => {
        "_id": id.toJson(),
        "userId": userId.toJson(),
        "name": name,
        "wordSet": List<dynamic>.from(wordSet.map((x) => x.toJson())),
        "totalFCAttempts": totalFcAttempts.toJson(),
        "totalMCAttempts": totalMcAttempts.toJson(),
        "totalWFAttempts": totalWfAttempts.toJson(),
        "avgFCAccuracy": avgFcAccuracy,
        "avgMCAccuracy": avgMcAccuracy,
        "public": public,
        "tags": tags,
    };
}

class Id {
    Id({
        this.numberLong,
    });

    String numberLong;

    factory Id.fromJson(Map<String, dynamic> json) => Id(
        numberLong: json["\u0024numberLong"],
    );

    Map<String, dynamic> toJson() => {
        "\u0024numberLong": numberLong,
    };
}

class WordSet {
    WordSet({
        this.id,
        this.en,
        this.es,
        this.ko,
        this.zhT,
        this.zhS,
        this.ja,
        this.origin,
        this.category,
        this.classification,
        this.image,
        this.favorites,
        this.premium,
    });

    Id id;
    En en;
    En es;
    En ko;
    En zhT;
    En zhS;
    En ja;
    String origin;
    String category;
    String classification;
    String image;
    Id favorites;
    bool premium;

    factory WordSet.fromJson(Map<String, dynamic> json) => WordSet(
        id: Id.fromJson(json["_id"]),
        en: En.fromJson(json["en"]),
        es: En.fromJson(json["es"]),
        ko: En.fromJson(json["ko"]),
        zhT: En.fromJson(json["zh_t"]),
        zhS: En.fromJson(json["zh_s"]),
        ja: En.fromJson(json["ja"]),
        origin: json["origin"],
        category: json["category"],
        classification: json["classification"],
        image: json["image"],
        favorites: Id.fromJson(json["favorites"]),
        premium: json["premium"],
    );

    Map<String, dynamic> toJson() => {
        "_id": id.toJson(),
        "en": en.toJson(),
        "es": es.toJson(),
        "ko": ko.toJson(),
        "zh_t": zhT.toJson(),
        "zh_s": zhS.toJson(),
        "ja": ja.toJson(),
        "origin": origin,
        "category": category,
        "classification": classification,
        "image": image,
        "favorites": favorites.toJson(),
        "premium": premium,
    };
}

class En {
    En({
        this.word,
        this.alt,
        this.definition,
        this.rom,
    });

    String word;
    String alt;
    String definition;
    String rom;

    factory En.fromJson(Map<String, dynamic> json) => En(
        word: json["word"],
        alt: json["alt"],
        definition: json["definition"],
        rom: json["rom"] == null ? null : json["rom"],
    );

    Map<String, dynamic> toJson() => {
        "word": word,
        "alt": alt,
        "definition": definition,
        "rom": rom == null ? null : rom,
    };
}