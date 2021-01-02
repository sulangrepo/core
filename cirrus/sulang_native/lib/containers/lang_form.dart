import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/onboarding_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/error_widget.dart';
import 'package:sulang_native/components/progress_indicator.dart';
import 'package:sulang_native/containers/helpers.dart';
import 'package:sulang_native/models/countries_list.dart';
import 'package:sulang_native/models/languages_list.dart';
import 'package:sulang_native/models/user_auth.dart';
import 'package:sulang_native/theme/light.dart';

class LangForm extends StatefulWidget {
  @override
  _LangFormState createState() => _LangFormState();
}

handleCountryUpdate(int countryCode, dynamic handleChange, UserAuth userAuth) {
  userAuth.user.country = countryCode;
  handleChange(userAuth);
}

class _LangFormState extends State<LangForm> {
  int _countryCode = 0;
  String _nativeLanguage = '';
  String _learningLanguage = '';

  bool validateForm() {
    if (_countryCode != 0 && _nativeLanguage != '' && _learningLanguage != '') {
      return true;
    }
    return false;
  }

  @override
  Widget build(BuildContext context) {
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final OnBoardingBloc onboardingBloc = Provider.of<OnBoardingBloc>(context);
    final String assetName = 'images/living_the_life.svg';
    final Widget sweetTooth = SvgPicture.asset(
      assetName,
      semanticsLabel: 'living_the_life.svg',
    );
    final GlobalKey<ScaffoldState> _scaffoldKey =
        new GlobalKey<ScaffoldState>();
    return Scaffold(
        key: _scaffoldKey,
        body: FutureBuilder(
            future: Future.wait([
              generateCountriesList(context),
              generateNativeLanguagesList(context),
              generateSupportedLanguagesList(context),
            ]),
            builder: (BuildContext context, AsyncSnapshot snapshot) {
              if (snapshot.connectionState == ConnectionState.done) {
                List<CountriesList> countriesList = snapshot.data[0];
                List<LanguagesList> nativeLangList = snapshot.data[1];
                List<LanguagesList> supportedLangList = snapshot.data[2];
                return Container(
                  child: GestureDetector(
                      onPanUpdate: (details) {
                        if (details.delta.dx < 0) {
                          if (validateForm()) {
                            // swiping in left direction
                            onboardingBloc.handleOnboardingChange(1);
                          }
                          else {
                            var errMsg = 'feedback.error.missing_country';
                            if (_nativeLanguage == '') {
                              errMsg = 'feedback.error.missing_native_language';
                            } else if (_learningLanguage == '') {
                             errMsg = 'feedback.error.missing_learning_language'; 
                            }
                             _scaffoldKey.currentState.showSnackBar(SnackBar(
                              backgroundColor: basicTheme().accentColor,
                              content: ErrWidget(
                                errMessage: errMsg,                                 
                              ),
                              duration: new Duration(seconds: 5)));
                          }
                        } else {
                          onboardingBloc.handleOnboardingChange(0);
                        }
                      },
                      child: Container(
                        decoration: BoxDecoration(
                          gradient: new LinearGradient(
                              begin: FractionalOffset.topCenter,
                              end: FractionalOffset.bottomCenter,
                              colors: [
                                basicTheme().scaffoldBackgroundColor,
                                basicTheme().primaryColor,
                              ]),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.center,
                          children: <Widget>[
                            Padding(
                              padding: EdgeInsets.only(top: 50),
                              child: Center(
                                  child: Container(
                                child: sweetTooth,
                                width: 70,
                                height: 70,
                              )),
                            ),
                            Container(
                              height: 200,
                              child: Text(
                                "${AppLocalizations.of(context).trans('form.tell_us_about_you')}",
                                style: TextStyle(
                                    fontFamily: 'Electrolize',
                                    fontSize: 30,
                                    fontWeight: FontWeight.bold,
                                    color: basicTheme().backgroundColor),
                                textAlign: TextAlign.center,
                              ),
                              padding: EdgeInsets.all(50),
                            ),
                            Padding(
                              padding: EdgeInsets.all(10),
                              child: Text(
                                  AppLocalizations.of(context)
                                      .trans('form.home_country'),
                                  style: TextStyle(
                                      fontFamily: 'Electrolize',
                                      fontSize: 20,
                                      fontWeight: FontWeight.bold,
                                      color: basicTheme().backgroundColor)),
                            ),
                            Padding(
                              padding: EdgeInsets.only(left: 30.0, right: 30),
                              child: FormField(
                                builder: (FormFieldState<int> state) {
                                  return InputDecorator(
                                    decoration: InputDecoration(
                                        border: OutlineInputBorder(
                                            borderRadius:
                                                BorderRadius.circular(5.0))),
                                    child: DropdownButtonHideUnderline(
                                      child: DropdownButton<int>(
                                        hint: Center(
                                            child: Text(
                                          AppLocalizations.of(context)
                                              .trans('profile.country'),
                                          style: TextStyle(
                                            fontFamily: 'Electrolize',
                                            fontSize: 20,
                                            fontWeight: FontWeight.bold,
                                            color: basicTheme().backgroundColor,
                                          ),
                                          textAlign: TextAlign.center,
                                        )),
                                        value: _countryCode == 0
                                            ? null
                                            : _countryCode,
                                        isDense: true,
                                        isExpanded: true,
                                        items: countriesList
                                            .map((CountriesList country) {
                                          return DropdownMenuItem<int>(
                                            value: country.id,
                                            child: Center(
                                                child: Text(
                                              country.name,
                                              textAlign: TextAlign.center,
                                              style: TextStyle(
                                                  color: basicTheme()
                                                      .backgroundColor),
                                            )),
                                          );
                                        }).toList(),
                                        dropdownColor: basicTheme()
                                            .scaffoldBackgroundColor,
                                        onChanged: (int country) => {
                                          state.didChange(country),
                                          setState(() {
                                            _countryCode = country;
                                          }),
                                        },
                                        style: TextStyle(
                                          fontFamily: 'Electrolize',
                                          fontSize: 20,
                                          fontWeight: FontWeight.bold,
                                          color: basicTheme()
                                              .scaffoldBackgroundColor,
                                        ),
                                      ),
                                    ),
                                  );
                                },
                              ),
                            ),
                            Padding(
                              padding: EdgeInsets.all(10),
                              child: Text(
                                  AppLocalizations.of(context)
                                      .trans('form.native_language'),
                                  style: TextStyle(
                                      fontFamily: 'Electrolize',
                                      fontSize: 20,
                                      fontWeight: FontWeight.bold,
                                      color: basicTheme().backgroundColor)),
                            ),
                            Padding(
                              padding: EdgeInsets.only(
                                  top: 10, left: 30.0, right: 30),
                              child: FormField(
                                  builder: (FormFieldState<String> state) {
                                return InputDecorator(
                                  decoration: InputDecoration(
                                      border: OutlineInputBorder(
                                          borderRadius:
                                              BorderRadius.circular(5.0))),
                                  child: DropdownButtonHideUnderline(
                                    child: DropdownButton<String>(
                                      hint: Center(
                                          child: Text(
                                        AppLocalizations.of(context)
                                            .trans('profile.native_language'),
                                        style: TextStyle(
                                          fontFamily: 'Electrolize',
                                          fontSize: 20,
                                          fontWeight: FontWeight.bold,
                                          color: basicTheme().backgroundColor,
                                        ),
                                        textAlign: TextAlign.center,
                                      )),
                                      value: _nativeLanguage == ''
                                          ? null
                                          : _nativeLanguage,
                                      isDense: true,
                                      isExpanded: true,
                                      items: nativeLangList
                                          .map((LanguagesList language) {
                                        return DropdownMenuItem<String>(
                                          value: language.code,
                                          child: Center(
                                              child: Text(
                                            language.name,
                                            textAlign: TextAlign.center,
                                            style: TextStyle(
                                                color: basicTheme()
                                                    .backgroundColor),
                                          )),
                                        );
                                      }).toList(),
                                      dropdownColor:
                                          basicTheme().scaffoldBackgroundColor,
                                      onChanged: (String language) => {
                                        state.didChange(language),
                                        setState(() {
                                          _nativeLanguage = language;
                                        }),
                                      },
                                      style: TextStyle(
                                        fontFamily: 'Electrolize',
                                        fontSize: 20,
                                        fontWeight: FontWeight.bold,
                                        color: basicTheme()
                                            .scaffoldBackgroundColor,
                                      ),
                                    ),
                                  ),
                                );
                              }),
                            ),
                            Padding(
                              padding: EdgeInsets.all(10),
                              child: Text(
                                  AppLocalizations.of(context)
                                      .trans('form.learning_language'),
                                  style: TextStyle(
                                      fontFamily: 'Electrolize',
                                      fontSize: 20,
                                      fontWeight: FontWeight.bold,
                                      color: basicTheme().backgroundColor)),
                            ),
                            Padding(
                              padding: EdgeInsets.only(
                                  top: 10, left: 30.0, right: 30),
                              child: FormField(
                                  builder: (FormFieldState<String> state) {
                                return InputDecorator(
                                  decoration: InputDecoration(
                                      border: OutlineInputBorder(
                                          borderRadius:
                                              BorderRadius.circular(5.0))),
                                  child: DropdownButtonHideUnderline(
                                    child: DropdownButton<String>(
                                      hint: Center(
                                          child: Text(
                                        AppLocalizations.of(context)
                                            .trans('profile.learning_language'),
                                        style: TextStyle(
                                          fontFamily: 'Electrolize',
                                          fontSize: 20,
                                          fontWeight: FontWeight.bold,
                                          color: basicTheme().backgroundColor,
                                        ),
                                        textAlign: TextAlign.center,
                                      )),
                                      value: _learningLanguage == ''
                                          ? null
                                          : _learningLanguage,
                                      isDense: true,
                                      isExpanded: true,
                                      items: supportedLangList
                                          .map((LanguagesList language) {
                                        return DropdownMenuItem<String>(
                                          value: language.code,
                                          child: Center(
                                              child: Text(
                                            language.name,
                                            textAlign: TextAlign.center,
                                            style: TextStyle(
                                                color: basicTheme()
                                                    .backgroundColor),
                                          )),
                                        );
                                      }).toList(),
                                      dropdownColor:
                                          basicTheme().scaffoldBackgroundColor,
                                      onChanged: (String language) => {
                                        state.didChange(language),
                                        setState(() {
                                          _learningLanguage = language;
                                        }),
                                      },
                                      style: TextStyle(
                                        fontFamily: 'Electrolize',
                                        fontSize: 20,
                                        fontWeight: FontWeight.bold,
                                        color: basicTheme()
                                            .scaffoldBackgroundColor,
                                      ),
                                    ),
                                  ),
                                );
                              }),
                            ),
                            Row(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: List<Widget>.generate(3, (int index) {
                                  return AnimatedContainer(
                                      duration: Duration(milliseconds: 300),
                                      height: 10,
                                      width: (index ==
                                              onboardingBloc.onboardingIndex)
                                          ? 30
                                          : 10,
                                      margin: EdgeInsets.symmetric(
                                          horizontal: 5, vertical: 30),
                                      decoration: BoxDecoration(
                                          borderRadius:
                                              BorderRadius.circular(5),
                                          color: (index ==
                                                  onboardingBloc
                                                      .onboardingIndex)
                                              ? basicTheme().accentColor
                                              : basicTheme()
                                                  .accentColor
                                                  .withOpacity(0.5)));
                                })),
                          ],
                        ),
                      )),
                );
              } else {
                return SulangProgressIndicator();
              }
            }));
  }
}
