import 'package:flutter/material.dart';

class OnBoardingBloc extends ChangeNotifier {
  int _onboardingIndex = 0;

  int get onboardingIndex => _onboardingIndex;

  set onboardingIndex(int value) {
    _onboardingIndex = value;
    notifyListeners();
  }

  handleOnboardingChange(int value) {
    _onboardingIndex = value;
    notifyListeners();
  }
}
