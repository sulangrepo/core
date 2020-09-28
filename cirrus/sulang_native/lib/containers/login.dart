import 'package:flutter/material.dart';
import 'package:sulang_native/theme/light.dart';

class Login extends StatefulWidget {
  @override
  _LoginState createState() => _LoginState();
}

class _LoginState extends State<Login> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      resizeToAvoidBottomPadding: false,
      backgroundColor: basicTheme().backgroundColor,
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: <Widget>[
          Container(
            height: 110,
            child: Text(
              'Welcome Back,',
              style: TextStyle(
                fontFamily: 'Electrolize', 
                fontSize: 40,
                fontWeight: FontWeight.bold,
                color: basicTheme().secondaryHeaderColor
                ),
              ),
            padding: EdgeInsets.only(top: 50),
          ),
          Container(
            height: 200,
            child: Text(
              'Sulanger',
              style: TextStyle(
                fontFamily: 'Electrolize', 
                fontSize: 40,
                fontWeight: FontWeight.bold,
                color: basicTheme().secondaryHeaderColor
                ),
              ),
            padding: EdgeInsets.only(bottom: 30),
          ),
          Padding(
            padding: EdgeInsets.all(30.0),
            child: Column(children: <Widget>[
              Container(
                padding: EdgeInsets.all(5),
                decoration: BoxDecoration(
                 color: Colors.white,
                 boxShadow: [
                   BoxShadow(
                   color: Color.fromRGBO(143, 148, 251, 0.2),
                   blurRadius: 20.0,
                   offset: Offset(0, 10)
                   )
                 ]
                ),
                child: TextField(
                  decoration: InputDecoration(
                    border: InputBorder.none,
                    hintText: "Email or Phone Number",
                    
                    hintStyle: TextStyle(
                      color: Colors.grey[400],
                      fontFamily: 'Electrolize'
                      )
                  ),
                ),
              ),
              Container(
                padding: EdgeInsets.all(8.0 ),
                decoration: BoxDecoration(
                 color: Colors.white,
                 boxShadow: [
                   BoxShadow(
                   color: Color.fromRGBO(143, 148, 251, 0.2),
                   blurRadius: 20.0,
                   offset: Offset(0, 10)
                   )
                 ]
                ),
                child: TextField(
                  decoration: InputDecoration(
                    border: InputBorder.none,
                    hintText: "Password",
                    hintStyle: TextStyle(
                      color: Colors.grey[400],
                      fontFamily: 'Electrolize')
                  ),
                ),
              ),
              SizedBox(height: 30,),
              Container(
                height: 50,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(10),
                  gradient: LinearGradient(
                    colors: [
                      Color.fromRGBO(143, 148, 251, 1),
                      Color.fromRGBO(143, 148, 251, 0.6)
                    ]
                  )
                ),
                child: Center(
                  child: Text("Login",
                  style: TextStyle(
                    fontSize: 22,
                    color: Colors.white,
                    fontFamily: 'Electrolize',
                    ),
                  ),
                )
              )
            ],),    
          )
        ],
      ),
    );
  }
}