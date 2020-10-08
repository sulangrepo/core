import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:sulang_native/api/auth_api.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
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

    return Scaffold(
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
            Container(
              height: 200,
              child: Center(
                  child: Text(
                'Welcome To Sulang!',
                style: TextStyle(
                    fontFamily: 'Electrolize',
                    fontSize: 40,
                    fontWeight: FontWeight.bold,
                    color: basicTheme().backgroundColor),
              )),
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
                          hintText: "Name",
                          hintStyle: TextStyle(
                              color: Colors.grey[400],
                              fontFamily: 'Electrolize')),
                      controller: nameController,
                    ),
                  ),
                  SizedBox(
                    height: 10,
                  ),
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
                          hintText: "Email",
                          hintStyle: TextStyle(
                              color: Colors.grey[400],
                              fontFamily: 'Electrolize')),
                      controller: emailController,
                    ),
                  ),
                  SizedBox(
                    height: 10,
                  ),
                  Container(
                    padding: EdgeInsets.all(8.0),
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
                          hintText: "Password",
                          hintStyle: TextStyle(
                              color: Colors.grey[400],
                              fontFamily: 'Electrolize')),
                      controller: passwordController,
                      obscureText: true,
                    ),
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
                            "Register",
                            style: TextStyle(
                              fontSize: 22,
                              color: Colors.white,
                              fontFamily: 'Electrolize',
                            ),
                          ),
                        )),
                    autofocus: true,
                    onPressed: () => {
                      registerUser(nameController.value, emailController.value,
                              passwordController.value)
                          .then((response) => {
                                if (response != null)
                                  {
                                    userBloc.handleUserAuthChange(
                                        UserAuth.fromJson(
                                            jsonDecode(response.body))),
                                    authBloc.updateCookie(response),
                                    Navigator.pushNamed(context, '/home')
                                  }
                              })
                    },
                  ),
                  FlatButton(
                    clipBehavior: Clip.antiAlias,
                    child: Container(
                        child: Center(
                      child: Text(
                        "Already have an account? Go here.",
                        style: TextStyle(
                          fontSize: 15,
                          color: basicTheme().secondaryHeaderColor,
                          fontWeight: FontWeight.w500,
                          fontFamily: 'Electrolize',
                        ),
                      ),
                    )),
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
