// To parse this JSON data, do
//
//     final updatableUserAttributes = updatableUserAttributesFromJson(jsonString);

import 'dart:convert';

UpdatableUserAttributes updatableUserAttributesFromJson(String str) => UpdatableUserAttributes.fromJson(json.decode(str));

String updatableUserAttributesToJson(UpdatableUserAttributes data) => json.encode(data.toJson());

class UpdatableUserAttributes {
    UpdatableUserAttributes({
        this.id,
        this.increaseAudioPlays,
        this.age,
        this.country,
        this.email,
        this.gender,
        this.premium,
        this.stripeId,
        this.learning,
        this.native,
        this.nativeUpdated,
        this.studiesVerified,
        this.name,
        this.username,
        this.profileImage,
        this.suspended,
        this.userActions,
        this.fbUserId,
        this.wordFlipGamesRemaining,
        this.tourComplete,
    });

    int id;
    bool increaseAudioPlays;
    int age;
    int country;
    String email;
    String gender;
    bool premium;
    String stripeId;
    List<dynamic> learning;
    String native;
    bool nativeUpdated;
    bool studiesVerified;
    String name;
    String username;
    String profileImage;
    bool suspended;
    List<dynamic> userActions;
    String fbUserId;
    int wordFlipGamesRemaining;
    bool tourComplete;

    factory UpdatableUserAttributes.fromJson(Map<String, dynamic> json) => UpdatableUserAttributes(
        id: json["id"],
        increaseAudioPlays: json["increaseAudioPlays"],
        age: json["age"],
        country: json["country"],
        email: json["email"],
        gender: json["gender"],
        premium: json["premium"],
        stripeId: json["stripeId"],
        learning: List<dynamic>.from(json["learning"].map((x) => x)),
        native: json["native"],
        nativeUpdated: json["nativeUpdated"],
        studiesVerified: json["studiesVerified"],
        name: json["name"],
        username: json["username"],
        profileImage: json["profileImage"],
        suspended: json["suspended"],
        userActions: List<dynamic>.from(json["userActions"].map((x) => x)),
        fbUserId: json["fbUserId"],
        wordFlipGamesRemaining: json["wordFlipGamesRemaining"],
        tourComplete: json["tourComplete"],
    );

    Map<String, dynamic> toJson() => {
        "id": id,
        "increaseAudioPlays": increaseAudioPlays,
        "age": age,
        "country": country,
        "email": email,
        "gender": gender,
        "premium": premium,
        "stripeId": stripeId,
        "learning": List<dynamic>.from(learning.map((x) => x)),
        "native": native,
        "nativeUpdated": nativeUpdated,
        "studiesVerified": studiesVerified,
        "name": name,
        "username": username,
        "profileImage": profileImage,
        "suspended": suspended,
        "userActions": List<dynamic>.from(userActions.map((x) => x)),
        "fbUserId": fbUserId,
        "wordFlipGamesRemaining": wordFlipGamesRemaining,
        "tourComplete": tourComplete,
    };
}