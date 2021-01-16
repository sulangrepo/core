import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/animations/shared_axis_transition.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/card_data_bloc.dart';
import 'package:sulang_native/blocs/nav_bloc.dart';
import 'package:sulang_native/blocs/onboarding_bloc.dart';
import 'package:sulang_native/blocs/single_card_bloc.dart';
import 'package:sulang_native/blocs/stripe_session_bloc.dart';
import 'package:sulang_native/blocs/ui_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/containers/login.dart';
import 'package:sulang_native/containers/register.dart';
import 'package:sulang_native/routes/route_generator.dart';
import 'package:sulang_native/theme/light.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

void main() {
  runApp(SulangNative());
}

class SulangNative extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    // Hide status bar
    SystemChrome.setEnabledSystemUIOverlays([]);

    return MultiProvider(
        providers: [
          ChangeNotifierProvider<AuthBloc>.value(value: AuthBloc()),
          ChangeNotifierProvider<UserBloc>.value(value: UserBloc()),
          ChangeNotifierProvider<UIBloc>.value(value: UIBloc()),
          ChangeNotifierProvider<CardDataBloc>.value(value: CardDataBloc()),
          ChangeNotifierProvider<NavBloc>.value(
            value: NavBloc(),
          ),
          ChangeNotifierProvider<OnBoardingBloc>.value(
            value: OnBoardingBloc(),
          ),
          ChangeNotifierProvider<SingleCardBloc>.value(
            value: SingleCardBloc(),
          ),
          ChangeNotifierProvider<StripeSessionBloc>.value(
              value: StripeSessionBloc())
        ],
        child: MaterialApp(
          debugShowCheckedModeBanner: false,
          title: 'Sulang',
          theme: basicTheme(),
          home: Register(),
          supportedLocales: [
            Locale('en', 'US'),
            Locale('ja', 'JA'),
            Locale('ko', 'KO'),
            Locale('es', 'MX'),
            Locale('zh', 'Hans'),
          ],
          localizationsDelegates: [
            AppLocalizations.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
          ],
          localeResolutionCallback: (locale, supportedLocales) {
            for (var supportedLocale in supportedLocales) {
              if (supportedLocale.languageCode == locale.languageCode) {
                return supportedLocale;
              }
            }
            return supportedLocales.first;
          },
          onGenerateRoute: RouteGenerator.generateRoute,
        ));
  }
}
