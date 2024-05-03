// To parse this JSON data, do
//
//     final facebookLoginData = facebookLoginDataFromJson(jsonString);

import 'dart:convert';

FacebookLoginData facebookLoginDataFromJson(String str) => FacebookLoginData.fromJson(json.decode(str));

String facebookLoginDataToJson(FacebookLoginData data) => json.encode(data.toJson());

class FacebookLoginData {
    FacebookLoginData({
        this.status,
        this.accessToken,
        this.dataAccessExpirationTime,
        this.email,
        this.expiresIn,
        this.graphDomain,
        this.id,
        this.name,
        this.picture,
        this.signedRequest,
        this.userId,
    });

    String status;
    String accessToken;
    int dataAccessExpirationTime;
    String email;
    int expiresIn;
    String graphDomain;
    String id;
    String name;
    Picture picture;
    String signedRequest;
    String userId;

    factory FacebookLoginData.fromJson(Map<String, dynamic> json) => FacebookLoginData(
        status: json["status"],
        accessToken: json["accessToken"],
        dataAccessExpirationTime: json["data_access_expiration_time"],
        email: json["email"],
        expiresIn: json["expiresIn"],
        graphDomain: json["graphDomain"],
        id: json["id"],
        name: json["name"],
        picture: Picture.fromJson(json["picture"]),
        signedRequest: json["signedRequest"],
        userId: json["userID"],
    );

    Map<String, dynamic> toJson() => {
        "status": status,
        "accessToken": accessToken,
        "data_access_expiration_time": dataAccessExpirationTime,
        "email": email,
        "expiresIn": expiresIn,
        "graphDomain": graphDomain,
        "id": id,
        "name": name,
        "picture": picture.toJson(),
        "signedRequest": signedRequest,
        "userID": userId,
    };
}

class Picture {
    Picture({
        this.data,
    });

    Data data;

    factory Picture.fromJson(Map<String, dynamic> json) => Picture(
        data: Data.fromJson(json["data"]),
    );

    Map<String, dynamic> toJson() => {
        "data": data.toJson(),
    };
}

class Data {
    Data({
        this.height,
        this.isSilhouette,
        this.url,
        this.width,
    });

    int height;
    bool isSilhouette;
    String url;
    String width;

    factory Data.fromJson(Map<String, dynamic> json) => Data(
        height: json["height"],
        isSilhouette: json["is_silhouette"],
        url: json["url"],
        width: json["width"],
    );

    Map<String, dynamic> toJson() => {
        "height": height,
        "is_silhouette": isSilhouette,
        "url": url,
        "width": width,
    };
}