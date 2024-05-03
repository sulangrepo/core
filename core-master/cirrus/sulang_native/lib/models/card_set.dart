// To parse this JSON data, do
//
//     final cardSet = cardSetFromJson(jsonString);

import 'dart:convert';

import 'dart:ffi';

import 'package:sulang_native/models/card.dart';

List<CardData> cardSetFromJson(String str) => List<CardData>.from(json.decode(str).map((x) => CardData.fromJson(x)));

String cardSetToJson(List<CardData> data) => json.encode(List<dynamic>.from(data.map((x) => x.toJson())));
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
