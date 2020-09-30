// To parse this JSON data, do
//
//     final feedback = feedbackFromJson(jsonString);

import 'dart:convert';

Feedback feedbackFromJson(String str) => Feedback.fromJson(json.decode(str));

String feedbackToJson(Feedback data) => json.encode(data.toJson());

class Feedback {
    Feedback({
        this.id,
        this.wordId,
        this.userId,
        this.suggestedWord,
        this.suggestedDefNative,
        this.suggestedDefEn,
    });

    Id id;
    Id wordId;
    Id userId;
    String suggestedWord;
    String suggestedDefNative;
    String suggestedDefEn;

    factory Feedback.fromJson(Map<String, dynamic> json) => Feedback(
        id: Id.fromJson(json["_id"]),
        wordId: Id.fromJson(json["wordId"]),
        userId: Id.fromJson(json["userId"]),
        suggestedWord: json["suggestedWord"],
        suggestedDefNative: json["suggestedDefNative"],
        suggestedDefEn: json["suggestedDefEn"],
    );

    Map<String, dynamic> toJson() => {
        "_id": id.toJson(),
        "wordId": wordId.toJson(),
        "userId": userId.toJson(),
        "suggestedWord": suggestedWord,
        "suggestedDefNative": suggestedDefNative,
        "suggestedDefEn": suggestedDefEn,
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