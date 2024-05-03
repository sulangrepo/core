// To parse this JSON data, do
//
//     final uiState = uiStateFromJson(jsonString);

import 'dart:convert';

UiState uiStateFromJson(String str) => UiState.fromJson(json.decode(str));

String uiStateToJson(UiState data) => json.encode(data.toJson());

class UiState {
  UiState(
      {this.isLoggedIn,
      this.currentCategory,
      this.currentCoverage,
      this.currentPhraseType,
      this.currentlyStudyingLanguage,
      this.darkModeOn,
      this.feedbackMessage,
      this.feedbackOpen,
      this.errorExists,
      this.callerResource,
      this.isTourOpen,
      this.currentTourSteps,
      this.audioPlayed});

  bool isLoggedIn;
  String currentCategory;
  String currentCoverage;
  String currentPhraseType;
  String currentlyStudyingLanguage;
  bool darkModeOn;
  String feedbackMessage;
  bool feedbackOpen;
  bool errorExists;
  String callerResource;
  bool isTourOpen;
  CurrentTourSteps currentTourSteps;
  bool audioPlayed;

  factory UiState.fromJson(Map<String, dynamic> json) => UiState(
      isLoggedIn: json["isLoggedIn"],
      currentCategory: json["currentCategory"],
      currentCoverage: json["currentCoverage"],
      currentPhraseType: json["currentPhraseType"],
      currentlyStudyingLanguage: json["currentlyStudyingLanguage"],
      darkModeOn: json["darkModeOn"],
      feedbackMessage: json["feedbackMessage"],
      feedbackOpen: json["feedbackOpen"],
      errorExists: json["errorExists"],
      callerResource: json["callerResource"],
      isTourOpen: json["isTourOpen"],
      currentTourSteps: CurrentTourSteps.fromJson(json["currentTourSteps"]),
      audioPlayed: false);

  Map<String, dynamic> toJson() => {
        "isLoggedIn": isLoggedIn,
        "currentCategory": currentCategory,
        "currentCoverage": currentCoverage,
        "currentPhraseType": currentPhraseType,
        "currentlyStudyingLanguage": currentlyStudyingLanguage,
        "darkModeOn": darkModeOn,
        "feedbackMessage": feedbackMessage,
        "feedbackOpen": feedbackOpen,
        "errorExists": errorExists,
        "callerResource": callerResource,
        "isTourOpen": isTourOpen,
        "currentTourSteps": currentTourSteps.toJson(),
        "audioPlayed": audioPlayed
      };
}

class CurrentTourSteps {
  CurrentTourSteps();

  factory CurrentTourSteps.fromJson(Map<String, dynamic> json) =>
      CurrentTourSteps();

  Map<String, dynamic> toJson() => {};
}
