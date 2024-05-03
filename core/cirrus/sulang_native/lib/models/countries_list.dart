// To parse this JSON data, do
//
//     final countriesList = countriesListFromJson(jsonString);

import 'dart:convert';

List<CountriesList> countriesListFromJson(String str) => List<CountriesList>.from(json.decode(str).map((x) => CountriesList.fromJson(x)));

String countriesListToJson(List<CountriesList> data) => json.encode(List<dynamic>.from(data.map((x) => x.toJson())));

class CountriesList {
    CountriesList({
        this.id,
        this.name,
        this.alpha2,
        this.alpha3,
    });

    int id;
    String name;
    String alpha2;
    String alpha3;

    factory CountriesList.fromJson(Map<String, dynamic> json) => CountriesList(
        id: json["id"],
        name: json["name"],
        alpha2: json["alpha2"],
        alpha3: json["alpha3"],
    );

    Map<String, dynamic> toJson() => {
        "id": id,
        "name": name,
        "alpha2": alpha2,
        "alpha3": alpha3,
    };
}
