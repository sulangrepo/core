// To parse this JSON data, do
//
//     final userAuth = userAuthFromJson(jsonString);

import 'dart:convert';

import 'package:sulang_native/models/user.dart';

UserAuth userAuthFromJson(String str) => UserAuth.fromJson(json.decode(str));

String userAuthToJson(UserAuth data) => json.encode(data.toJson());

class UserAuth {
    UserAuth({
        this.user,
        this.xsrf,
    });

    User user;
    String xsrf;

    factory UserAuth.fromJson(Map<String, dynamic> json) => UserAuth(
        user: User.fromJson(json["user"]),
        xsrf: json["xsrf"],
    );

    Map<String, dynamic> toJson() => {
        "user": user.toJson(),
        "xsrf": xsrf,
    };
}

// class User {
//     User({
//         this.id,
//         this.stripeId,
//         this.fbUserId,
//         this.fbAccessToken,
//         this.googleUserId,
//         this.age,
//         this.country,
//         this.email,
//         this.emaemailUnsubscribedil,
//         this.studiesVerified,
//         this.premium,
//         this.gender,
//         this.learning,
//         this.native,
//         this.nativeUpdated,
//         this.name,
//         this.username,
//         this.s3ProfileImage,
//         this.profileImage,
//         this.suspended,
//         this.wordFlipGamesRemaining,
//         this.audioPlays,
//     });

//     int id;
//     String stripeId;
//     String fbUserId;
//     String fbAccessToken;
//     String googleUserId;
//     int age;
//     int country;
//     String email;
//     bool emaemailUnsubscribedil;
//     bool studiesVerified;
//     bool premium;
//     String gender;
//     List<String> learning;
//     String native;
//     bool nativeUpdated;
//     String name;
//     String username;
//     bool s3ProfileImage;
//     String profileImage;
//     bool suspended;
//     int wordFlipGamesRemaining;
//     AudioPlays audioPlays;

//     factory User.fromJson(Map<String, dynamic> json) => User(
//         id: json["id"],
//         stripeId: json["stripeId"],
//         fbUserId: json["fbUserId"],
//         fbAccessToken: json["fbAccessToken"],
//         googleUserId: json["googleUserId"],
//         age: json["age"],
//         country: json["country"],
//         email: json["email"],
//         emaemailUnsubscribedil: json["emaemailUnsubscribedil"],
//         studiesVerified: json["studiesVerified"],
//         premium: json["premium"],
//         gender: json["gender"],
//         learning: List<String>.from(json["learning"].map((x) => x)),
//         native: json["native"],
//         nativeUpdated: json["nativeUpdated"],
//         name: json["name"],
//         username: json["username"],
//         s3ProfileImage: json["s3ProfileImage"],
//         profileImage: json["profileImage"],
//         suspended: json["suspended"],
//         wordFlipGamesRemaining: json["wordFlipGamesRemaining"],
//         audioPlays: AudioPlays.fromJson(json["audioPlays"]),
//     );

//     Map<String, dynamic> toJson() => {
//         "id": id,
//         "stripeId": stripeId,
//         "fbUserId": fbUserId,
//         "fbAccessToken": fbAccessToken,
//         "googleUserId": googleUserId,
//         "age": age,
//         "country": country,
//         "email": email,
//         "emaemailUnsubscribedil": emaemailUnsubscribedil,
//         "studiesVerified": studiesVerified,
//         "premium": premium,
//         "gender": gender,
//         "learning": List<dynamic>.from(learning.map((x) => x)),
//         "native": native,
//         "nativeUpdated": nativeUpdated,
//         "name": name,
//         "username": username,
//         "s3ProfileImage": s3ProfileImage,
//         "profileImage": profileImage,
//         "suspended": suspended,
//         "wordFlipGamesRemaining": wordFlipGamesRemaining,
//         "audioPlays": audioPlays.toJson(),
//     };
// }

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
