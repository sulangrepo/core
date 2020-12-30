import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/onboarding_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/bouncing_button.dart';
import 'package:sulang_native/containers/constants.dart';
import 'package:sulang_native/theme/light.dart';

class LangForm extends StatefulWidget {
  @override
  _LangFormState createState() => _LangFormState();
}

class _LangFormState extends State<LangForm> {
  @override
  Widget build(BuildContext context) {
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final OnBoardingBloc onboardingBloc = Provider.of<OnBoardingBloc>(context);
    final String assetName = 'images/living_the_life.svg';
    final Widget sweetTooth = SvgPicture.asset(
      assetName,
      semanticsLabel: 'living_the_life.svg',
    );
    return GestureDetector(onPanUpdate: (details) {
              if (details.delta.dx < 0) {
                // swiping in left direction
                onboardingBloc.handleOnboardingChange(1);
              } else {
                onboardingBloc.handleOnboardingChange(0);
              }
            },
          child:Container(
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
                "${AppLocalizations.of(context).trans('form.home_country')}",
                style: TextStyle(
                    fontFamily: 'Electrolize',
                    fontSize: 40,
                    fontWeight: FontWeight.bold,
                    color: basicTheme().backgroundColor),
                textAlign: TextAlign.center,
              ),
              padding: EdgeInsets.all(50),
            ),
          
   Padding(
              padding: EdgeInsets.only(left: 30.0, right: 30),
              child: Column(
                children: <Widget>[
                  Container(
                    padding: EdgeInsets.all(5),
                    child: Text(
                      AppLocalizations.of(context)
                          .trans('form.additional_details'),
                      style: TextStyle(
                        fontSize: 25,
                        color: basicTheme().backgroundColor,
                        fontFamily: 'Electrolize',
                        fontWeight: FontWeight.w600,
                      ),
                      textAlign: TextAlign.center,
                    ),
                  ),
                ],
              ),
            ),
          Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List<Widget>.generate(3, (int index) {
                return AnimatedContainer(
                    duration: Duration(milliseconds: 300),
                    height: 10,
                    width: (index == onboardingBloc.onboardingIndex) ? 30 : 10,
                    margin: EdgeInsets.symmetric(horizontal: 5, vertical: 30),
                    decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(5),
                        color: (index == onboardingBloc.onboardingIndex)
                            ? basicTheme().accentColor
                            : basicTheme().accentColor.withOpacity(0.5)));
              })),
        ],
      ),
    )
    );
  }
}
