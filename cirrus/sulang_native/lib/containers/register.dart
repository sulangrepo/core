import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:sulang_native/api/auth_api.dart';
import 'package:sulang_native/api/request.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/error_widget.dart';
import 'package:sulang_native/containers/helpers.dart';
import 'package:sulang_native/models/user_auth.dart';
import 'package:sulang_native/theme/light.dart';
import 'package:provider/provider.dart';

class Register extends StatefulWidget {
  @override
  _Register createState() => _Register();
}

class _Register extends State<Register> {
  final nameController = TextEditingController();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();

  @override
  void dispose() {
    // Clean up the controller when the widget is disposed.
    nameController.dispose();
    emailController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final GlobalKey<ScaffoldState> _scaffoldKey =
        new GlobalKey<ScaffoldState>();
    return Scaffold(
      key: _scaffoldKey,
      resizeToAvoidBottomPadding: false,
      body: Container(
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
              child: Hero(
                tag: 'su-logo',
                child: Material(
                    color: Colors.transparent,
                    child: CircleAvatar(
                      radius: 60,
                      backgroundColor: basicTheme().backgroundColor,
                      child: ClipOval(
                        child: SizedBox(
                          width: 100,
                          height: 100,
                          child: Image.asset('images/logo.png'),
                        ),
                      ),
                    )),
              ),
            ),
            Container(
              height: 200,
              child: Text(
                AppLocalizations.of(context).trans('register.welcome_header'),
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
              padding: EdgeInsets.all(30.0),
              child: Column(
                children: <Widget>[
                  Container(
                    padding: EdgeInsets.all(5),
                    decoration: BoxDecoration(color: Colors.white, boxShadow: [
                      BoxShadow(
                          color: Color.fromRGBO(143, 148, 251, 0.2),
                          blurRadius: 20.0,
                          offset: Offset(0, 10))
                    ]),
                    child: TextFormField(
                      decoration: InputDecoration(
                          contentPadding: EdgeInsets.only(left: 10),
                          border: InputBorder.none,
                          hintText: AppLocalizations.of(context)
                              .trans('profile.name'),
                          hintStyle: TextStyle(
                            color: basicTheme().scaffoldBackgroundColor,
                            fontFamily: 'Electrolize',
                            fontSize: 20,
                            fontWeight: FontWeight.w600,
                          )),
                      style: TextStyle(
                        color: basicTheme().scaffoldBackgroundColor,
                        fontFamily: 'Electrolize',
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                      ),
                      controller: nameController,
                    ),
                  ),
                  SizedBox(
                    height: 10,
                  ),
                  Hero(
                    tag: 'email-field',
                    child: Material(
                      color: Colors.transparent,
                      child: Container(
                        padding: EdgeInsets.all(5),
                        decoration:
                            BoxDecoration(color: Colors.white, boxShadow: [
                          BoxShadow(
                              color: Color.fromRGBO(143, 148, 251, 0.2),
                              blurRadius: 20.0,
                              offset: Offset(0, 10))
                        ]),
                        child: TextFormField(
                          decoration: InputDecoration(
                              contentPadding: EdgeInsets.only(left: 10),
                              border: InputBorder.none,
                              hintText: AppLocalizations.of(context)
                                  .trans('label.email'),
                              hintStyle: TextStyle(
                                color: basicTheme().scaffoldBackgroundColor,
                                fontFamily: 'Electrolize',
                                fontSize: 20,
                                fontWeight: FontWeight.w600,
                              )),
                          style: TextStyle(
                            color: basicTheme().scaffoldBackgroundColor,
                            fontFamily: 'Electrolize',
                            fontSize: 20,
                            fontWeight: FontWeight.w600,
                          ),
                          controller: emailController,
                        ),
                      ),
                    ),
                  ),
                  SizedBox(
                    height: 10,
                  ),
                  Hero(
                    tag: 'password-field',
                    child: Material(
                        color: Colors.transparent,
                        child: Container(
                          padding: EdgeInsets.all(8.0),
                          decoration:
                              BoxDecoration(color: Colors.white, boxShadow: [
                            BoxShadow(
                                color: Color.fromRGBO(143, 148, 251, 0.2),
                                blurRadius: 20.0,
                                offset: Offset(0, 10))
                          ]),
                          child: TextFormField(
                              decoration: InputDecoration(
                                contentPadding: EdgeInsets.only(left: 10),
                                border: InputBorder.none,
                                hintText: AppLocalizations.of(context)
                                    .trans('label.password'),
                                hintStyle: TextStyle(
                                  color: basicTheme().scaffoldBackgroundColor,
                                  fontFamily: 'Electrolize',
                                  fontSize: 20,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              style: TextStyle(
                                color: basicTheme().scaffoldBackgroundColor,
                                fontFamily: 'Electrolize',
                                fontSize: 20,
                                fontWeight: FontWeight.w600,
                              ),
                              controller: passwordController,
                              obscureText: true,
                              validator: (val) {
                                if (val.length < 6) {
                                  _scaffoldKey.currentState.showSnackBar(
                                      SnackBar(
                                          backgroundColor:
                                              basicTheme().accentColor,
                                          content: ErrWidget(
                                            errMessage:
                                                'feedback.error.password_validation',
                                          ),
                                          duration: new Duration(seconds: 5)));
                                  return 'feedback.error.password_validation';
                                } else {
                                  return null;
                                }
                              }),
                        )),
                  ),
                  SizedBox(
                    height: 30,
                  ),
                  FlatButton(
                    // height: 50,
                    clipBehavior: Clip.antiAlias,
                    child: Container(
                        padding: EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          gradient: new LinearGradient(
                            begin: FractionalOffset.topCenter,
                            end: FractionalOffset.bottomCenter,
                            colors: [
                              Color.fromRGBO(254, 213, 212, 1),
                              Color.fromRGBO(254, 213, 212, 0.6)
                            ],
                          ),
                        ),
                        child: Center(
                          child: Text(
                            AppLocalizations.of(context).trans('form.lets_go'),
                            style: TextStyle(
                              fontSize: 22,
                              color: Colors.white,
                              fontFamily: 'Electrolize',
                            ),
                          ),
                        )),
                    autofocus: true,
                    onPressed: () => {
                      if (nameController.text.length == 0)
                        {
                          _scaffoldKey.currentState.showSnackBar(SnackBar(
                              backgroundColor: basicTheme().accentColor,
                              content: ErrWidget(
                                errMessage: 'feedback.error.name_validation',
                              ),
                              duration: new Duration(seconds: 5)))
                        }
                      else if (!isEmail(emailController.text))
                        {
                          _scaffoldKey.currentState.showSnackBar(SnackBar(
                              backgroundColor: basicTheme().accentColor,
                              content: ErrWidget(
                                errMessage: 'feedback.error.email_validation',
                              ),
                              duration: new Duration(seconds: 5)))
                        }
                      else if (passwordController.text.length < 6)
                        {
                          _scaffoldKey.currentState.showSnackBar(SnackBar(
                              backgroundColor: basicTheme().accentColor,
                              content: ErrWidget(
                                errMessage:
                                    'feedback.error.password_validation',
                              ),
                              duration: new Duration(seconds: 5)))
                        }
                      else
                        {
                          registerUser(
                                  nameController.value,
                                  emailController.value,
                                  passwordController.value)
                              .then((response) => {
                                    if (response.statusCode == 201)
                                      {
                                        userBloc.handleUserAuthChange(
                                            UserAuth.fromJson(
                                                jsonDecode(response.body))),
                                        authBloc.updateCookie(response),
                                        Navigator.pushReplacementNamed(
                                            context, '/onboarding')
                                      }
                                    else
                                      {
                                        _scaffoldKey.currentState.showSnackBar(
                                            SnackBar(
                                                backgroundColor:
                                                    basicTheme().accentColor,
                                                content: ErrWidget(
                                                  errMessage:
                                                      errorHandler(response),
                                                ),
                                                duration:
                                                    new Duration(seconds: 5)))
                                      }
                                  })
                        }
                    },
                  ),
                  FlatButton(
                    clipBehavior: Clip.antiAlias,
                    child: Container(
                      child: Padding(
                          padding: EdgeInsets.only(top: 10),
                          child: Center(
                            child: Text(
                              '${AppLocalizations.of(context).trans('register.already_have_account')} ${AppLocalizations.of(context).trans('register.sign_in_here')}',
                              style: TextStyle(
                                fontSize: 20,
                                color: basicTheme().backgroundColor,
                                fontWeight: FontWeight.w500,
                                fontFamily: 'Electrolize',
                              ),
                              textAlign: TextAlign.center,
                            ),
                          )),
                    ),
                    autofocus: true,
                    onPressed: () => {Navigator.pushNamed(context, '/login')},
                  )
                ],
              ),
            )
          ],
        ),
      ),
    );
  }
}
