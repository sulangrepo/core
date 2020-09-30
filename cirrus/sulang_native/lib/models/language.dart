// To parse this JSON data, do
//
//     final language = languageFromJson(jsonString);

import 'dart:convert';

Language languageFromJson(String str) => Language.fromJson(json.decode(str));

String languageToJson(Language data) => json.encode(data.toJson());

class Language {
    Language({
        this.name,
        this.shortName,
        this.nativeName,
    });

    String name;
    String shortName;
    String nativeName;

    factory Language.fromJson(Map<String, dynamic> json) => Language(
        name: json["name"],
        shortName: json["shortName"],
        nativeName: json["nativeName"],
    );

    Map<String, dynamic> toJson() => {
        "name": name,
        "shortName": shortName,
        "nativeName": nativeName,
    };
}