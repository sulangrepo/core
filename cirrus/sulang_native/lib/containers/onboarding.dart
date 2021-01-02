import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/blocs/onboarding_bloc.dart';
import 'package:sulang_native/containers/form_complete.dart';
import 'package:sulang_native/containers/lang_form.dart';
import 'package:sulang_native/containers/test.dart';
import 'package:sulang_native/containers/welcome.dart';

class OnBoardingPages extends StatefulWidget {
  @override
  _OnBoardingPagesState createState() => _OnBoardingPagesState();
}

class _OnBoardingPagesState extends State<OnBoardingPages> {
  final nameController = TextEditingController();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  @override
  Widget build(BuildContext context) {
    final OnBoardingBloc onboardingBloc = Provider.of<OnBoardingBloc>(context);
    final GlobalKey<ScaffoldState> _scaffoldKey =
        new GlobalKey<ScaffoldState>();
    final List<Widget> _children = [Welcome(), LangForm(), FormComplete()];
    return Scaffold(
        key: _scaffoldKey,
        resizeToAvoidBottomPadding: false,
        body: _children[onboardingBloc.onboardingIndex]);
  }
}
