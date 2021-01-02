// To parse this JSON data, do
//
//     final user = userFromJson(jsonString);

import 'dart:convert';

User userFromJson(String str) => User.fromJson(json.decode(str));

String userToJson(User data) => json.encode(data.toJson());

class User {
    User({
        this.id,
        this.fbUserId,
        this.fbAccessToken,
        this.googleUserId,
        this.age,
        this.country,
        this.email,
        this.emailUnsubscribed,
        this.passwordHash,
        this.passwordSerial,
        this.studiesVerified,
        this.premium,
        this.gender,
        this.learning,
        this.native,
        this.nativeUpdated,
        this.name,
        this.username,
        this.s3ProfileImage,
        this.profileImage,
        this.suspended,
        this.wordFlipGamesRemaining,
        this.audioPlays,
        // this.wordActions,
    });

    int id;
    String fbUserId;
    String fbAccessToken;
    String googleUserId;
    int age;
    int country;
    String email;
    bool emailUnsubscribed;
    String passwordHash;
    int passwordSerial;
    bool studiesVerified;
    bool premium;
    String gender;
    List<String> learning;
    String native;
    bool nativeUpdated;
    String name;
    String username;
    bool s3ProfileImage;
    String profileImage;
    bool suspended;
    int wordFlipGamesRemaining;
    AudioPlays audioPlays;
    // List<WordAction> wordActions;

    factory User.fromJson(Map<String, dynamic> json) => User(
        id: json["id"],
        fbUserId: json["fbUserId"],
        fbAccessToken: json["fbAccessToken"],
        googleUserId: json["googleUserId"],
        age: json["age"],
        country: json["country"],
        email: json["email"],
        emailUnsubscribed: json["emailUnsubscribed"],
        studiesVerified: json["studiesVerified"],
        premium: json["premium"],
        gender: json["gender"],
        learning: List<String>.from(json["learning"].map((x) => x)),
        native: json["native"],
        nativeUpdated: json["nativeUpdated"],
        name: json["name"],
        username: json["username"],
        s3ProfileImage: json["s3ProfileImage"],
        profileImage: json["profileImage"],
        suspended: json["suspended"],
        wordFlipGamesRemaining: json["wordFlipGamesRemaining"],
        audioPlays: AudioPlays.fromJson(json["audioPlays"]),
        // wordActions: List<WordAction>.from(json["wordActions"].map((x) => WordAction.fromJson(x))),
    );

    Map<String, dynamic> toJson() => {
        "id": id,
        "fbUserId": fbUserId,
        "fbAccessToken": fbAccessToken,
        "googleUserId": googleUserId,
        "age": age,
        "country": country,
        "email": email,
        "emailUnsubscribed": emailUnsubscribed,
        "passwordHash": passwordHash,
        "passwordSerial": passwordSerial,
        "studiesVerified": studiesVerified,
        "premium": premium,
        "gender": gender,
        "learning": List<String>.from(learning.map((x) => x)),
        "native": native,
        "nativeUpdated": nativeUpdated,
        "name": name,
        "username": username,
        "s3ProfileImage": s3ProfileImage,
        "profileImage": profileImage,
        "suspended": suspended,
        "wordFlipGamesRemaining": wordFlipGamesRemaining,
        "audioPlays": audioPlays.toJson(),
        // "wordActions": List<dynamic>.from(wordActions.map((x) => x.toJson())),
    };
}
class AudioPlays {
    AudioPlays({
        this.plays,
        this.timestamp,
    });

    int plays;
    DateTime timestamp;

    factory AudioPlays.fromJson(Map<String, dynamic> json) => AudioPlays(
        plays: json["plays"],
        timestamp: DateTime.parse(json["timestamp"]),
    );

    Map<String, dynamic> toJson() => {
        "plays": plays,
        "timestamp": timestamp.toIso8601String(),
    };
}

class Timestamp {
    Timestamp({
        this.date,
    });

    DateTime date;

    factory Timestamp.fromJson(Map<String, dynamic> json) => Timestamp(
        date: DateTime.parse(json["\u0024date"]),
    );

    Map<String, dynamic> toJson() => {
        "\u0024date": date.toIso8601String(),
    };
}

class WordAction {
    WordAction({
        this.mastery,
        this.wordId,
        this.favorited,
    });

    int mastery;
    int wordId;
    bool favorited;

    factory WordAction.fromJson(Map<String, dynamic> json) => WordAction(
        mastery: json["mastery"],
        wordId: json["wordId"],
        favorited: json["favorited"],
    );

    Map<String, dynamic> toJson() => {
        "mastery": mastery,
        "wordId": wordId,
        "favorited": favorited,
    };
}
