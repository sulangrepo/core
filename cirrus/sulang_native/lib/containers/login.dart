import 'package:flutter/material.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/auth_block.dart';
import 'package:sulang_native/blocs/user_block.dart';
import 'package:sulang_native/theme/light.dart';
import 'package:provider/provider.dart';

class Login extends StatefulWidget {
  @override
  _LoginState createState() => _LoginState();
}

class _LoginState extends State<Login> {
  final usernameController = TextEditingController();
  final passwordController = TextEditingController();

  @override
  void dispose() {
    // Clean up the controller when the widget is disposed.
    usernameController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AuthBlock authBlock = Provider.of<AuthBlock>(context);
    final UserBlock userBlock = Provider.of<UserBlock>(context);

    return Scaffold(
      resizeToAvoidBottomPadding: false,
      backgroundColor: basicTheme().backgroundColor,
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: <Widget>[
          Container(
            height: 150,
            child: Text(
              AppLocalizations.of(context).trans('login.header'),
              textAlign: TextAlign.center,
              style: TextStyle(
                  fontFamily: 'Electrolize',
                  fontSize: 40,
                  fontWeight: FontWeight.bold,
                  color: basicTheme().secondaryHeaderColor),
            ),
            padding: EdgeInsets.only(top: 50),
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
                        border: InputBorder.none,
                        hintText: AppLocalizations.of(context).trans('label.email'),
                        hintStyle: TextStyle(
                            color: Colors.grey[400],
                            fontFamily: 'Electrolize')),
                    controller: usernameController,
                    onChanged: (value) => {
                      authBlock.handleEmailChange(value)
                    },
                    // TODO: Adjust validator
                    validator: (val) => val.length < 6 ? 'Email too short.' : null,
                  ),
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
                        border: InputBorder.none,
                        hintText: AppLocalizations.of(context).trans('label.password'),
                        hintStyle: TextStyle(
                            color: Colors.grey[400],
                            fontFamily: 'Electrolize')),
                    controller: passwordController,
                     onChanged: (value) => {
                      authBlock.handlePasswordChange(value)
                    },
                    // TODO: Adjust validator
                    validator: (val) => val.length < 6 ? 'Password too short.' : null,
                    obscureText: true,
                  ),
                ),
                SizedBox(
                  height: 30,
                ),
                FlatButton(
                  clipBehavior: Clip.antiAlias,
                  child: Container(
                      padding: EdgeInsets.all(10),
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          colors: <Color>[
                            Color.fromRGBO(254, 213, 212, 1),
                            Color.fromRGBO(254, 213, 212, 0.6)
                          ],
                        ),
                      ),
                      child: Center(
                        child: Text(
                           AppLocalizations.of(context).trans('login.title'),
                          style: TextStyle(
                            fontSize: 22,
                            color: Colors.white,
                            fontFamily: 'Electrolize',
                          ),
                        ),
                      )),
                  autofocus: true,
                  onPressed: () => {
                    authBlock.handleLogin().then((result) => {
                      if (result != null) {
                        userBlock.handleUserAuthChange(result),
                        Navigator.pushNamed(context, '/explore')
                      }
                    })
                  },
                ),
                FlatButton(
                  clipBehavior: Clip.antiAlias,
                  child: Container(
                      child: Center(
                        child: Text(
                          AppLocalizations.of(context).trans('register.already_have_account'),
                          style: TextStyle(
                            fontSize: 15,
                            color: basicTheme().secondaryHeaderColor,
                            fontFamily: 'Electrolize',
                          ),
                        ),
                      )),
                  autofocus: true,
                  onPressed: () => {
                    Navigator.pushNamed(context, '/register')
                  },
                )
              ],
            ),
          )
        ],
      ),
    );
  }
}
