import 'package:flutter/material.dart';
import 'package:sulang_native/models/ui_state.dart';

class UIBloc extends ChangeNotifier {
  UiState _uiState;

   UiState get uiState => _uiState;

  set uiState(UiState value) {
    _uiState = value;
    notifyListeners();
  }

  handleUIStateChange(UiState value) {
    _uiState = value;
    notifyListeners();
  }
}