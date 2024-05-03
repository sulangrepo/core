// To parse this JSON data, do
//
//     final facebookStatusResponse = facebookStatusResponseFromJson(jsonString);

import 'dart:convert';

FacebookStatusResponse facebookStatusResponseFromJson(String str) => FacebookStatusResponse.fromJson(json.decode(str));

String facebookStatusResponseToJson(FacebookStatusResponse data) => json.encode(data.toJson());

class FacebookStatusResponse {
    FacebookStatusResponse({
        this.status,
        this.authResponse,
    });

    String status;
    AuthResponse authResponse;

    factory FacebookStatusResponse.fromJson(Map<String, dynamic> json) => FacebookStatusResponse(
        status: json["status"],
        authResponse: AuthResponse.fromJson(json["authResponse"]),
    );

    Map<String, dynamic> toJson() => {
        "status": status,
        "authResponse": authResponse.toJson(),
    };
}

class AuthResponse {
    AuthResponse({
        this.accessToken,
        this.expiresIn,
        this.signedRequest,
        this.userId,
    });

    String accessToken;
    String expiresIn;
    String signedRequest;
    String userId;

    factory AuthResponse.fromJson(Map<String, dynamic> json) => AuthResponse(
        accessToken: json["accessToken"],
        expiresIn: json["expiresIn"],
        signedRequest: json["signedRequest"],
        userId: json["userID"],
    );

    Map<String, dynamic> toJson() => {
        "accessToken": accessToken,
        "expiresIn": expiresIn,
        "signedRequest": signedRequest,
        "userID": userId,
    };
}