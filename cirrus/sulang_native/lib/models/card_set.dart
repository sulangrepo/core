// To parse this JSON data, do
//
//     final cardSet = cardSetFromJson(jsonString);

import 'dart:convert';

import 'dart:ffi';

List<CardSet> cardSetFromJson(String str) => List<CardSet>.from(json.decode(str).map((x) => CardSet.fromJson(x)));

String cardSetToJson(List<CardSet> data) => json.encode(List<dynamic>.from(data.map((x) => x.toJson())));

class CardSet {
    CardSet({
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

    int id;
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
    int favorites;
    bool premium;

    factory CardSet.fromJson(Map<String, dynamic> json) => CardSet(
        id: json["id"],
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
        favorites: json["favorites"],
        premium: json["premium"],
    );

    Map<String, dynamic> toJson() => {
        "id": id,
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
        "favorites": favorites,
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
        word: json["word"] == null ? null : json["word"],
        alt: json["alt"] == null ? null : json["alt"],
        definition: json["definition"] == null ? null : json["definition"],
        rom: json["rom"] == null ? null : json["rom"],
    );

    Map<String, dynamic> toJson() => {
        "word": word == null ? null : word,
        "alt": alt == null ? null : alt,
        "definition": definition == null ? null : definition,
        "rom": rom == null ? null : rom,
    };
}