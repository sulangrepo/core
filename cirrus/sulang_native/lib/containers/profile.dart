import 'dart:convert';
import 'dart:typed_data';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:sulang_native/api/profile_api.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/bottom_navigation_bar.dart';
import 'package:sulang_native/components/image_uploader.dart';
import 'package:image/image.dart' as imageUtils;
import 'package:sulang_native/theme/light.dart';
import 'package:provider/provider.dart';

class Profile extends StatefulWidget {
  @override
  _ProfileState createState() => _ProfileState();
}

class _ProfileState extends State<Profile> {
  PickedFile _imageFile;

  Future<void> _pickImage(
      ImageSource source, String xsrf, cookie, int userId) async {
    PickedFile selected = await ImagePicker().getImage(source: source);

    uploadProfileImage(xsrf, cookie, selected, userId);
    setState(() {
      _imageFile = selected;
    });
  }

  @override
  Widget build(BuildContext context) {
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    final UserBloc userBloc = Provider.of<UserBloc>(context);

    Size _goldenRatio(BoxConstraints constraints) {
      double ratio = 13.0 / 8.0;
      if (constraints.maxHeight / constraints.maxWidth > ratio) {
        double height = constraints.maxWidth * ratio;
        return Size(constraints.maxWidth, height);
      } else {
        double width = constraints.maxHeight / ratio;
        return Size(width, constraints.maxHeight);
      }
    }

    Widget _centeredLayout({Widget child}) {
      return LayoutBuilder(builder: (content, constraints) {
        Size size = _goldenRatio(constraints);
        return Center(
          child: Container(
            constraints: BoxConstraints(
              maxWidth: size.width,
              maxHeight: size.height,
            ),
            child: child,
          ),
        );
      });
    }

    return Scaffold(
        body: FutureBuilder(
      future: retrieveProfileImage(
          userBloc.userAuth.xsrf, authBloc.cookie, userBloc.userAuth.user.id),
      builder: (BuildContext context, AsyncSnapshot snapshot) {
        if (snapshot.hasData) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                flex: 1,
                child: Container(
                  padding: EdgeInsets.only(top: 30),
                  constraints: BoxConstraints.expand(),
                  color: basicTheme().backgroundColor,
                  child: Column(children: [
                    Row(
                      mainAxisSize: MainAxisSize.max,
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        Text(
                          'Profile',
                          style: TextStyle(
                              fontSize: 25.0,
                              color: basicTheme().secondaryHeaderColor,
                              fontFamily: 'Electrolize'),
                        ),
                      ],
                    ),
                    Row(
                      mainAxisSize: MainAxisSize.max,
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        GestureDetector(
                          onTap: () {
                            _pickImage(
                                ImageSource.gallery,
                                userBloc.userAuth.xsrf,
                                authBloc.cookie,
                                userBloc.userAuth.user.id);
                          },
                          child: CircleAvatar(
                            radius: 40,
                            backgroundColor: Colors.white,
                            child: ClipOval(
                              child: SizedBox(
                                  width: 70,
                                  height: 70,
                                  child: _imageFile != null &&
                                          _imageFile.path != null
                                      ? Image.file(File(_imageFile.path),
                                          fit: BoxFit.fill)
                                      : Image.memory(
                                          snapshot.data,
                                          fit: BoxFit.fill,
                                        )),
                            ),
                          ),
                        ),
                      ],
                    ),
                    Container(
                      padding: EdgeInsets.only(top: 15),
                      child: Row(
                        mainAxisSize: MainAxisSize.max,
                        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          Text(
                            userBloc.userAuth.user.username != ""
                                ? userBloc.userAuth.user.username
                                : "Username not created",
                            style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                                fontFamily: 'Electrolize'),
                          ),
                          Text(
                            userBloc.userAuth.user.email,
                            style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                                fontFamily: 'Electrolize'),
                          ),
                          Text(
                            userBloc.userAuth.user.username != null
                                ? userBloc.userAuth.user.username
                                : '',
                            style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                                fontFamily: 'Electrolize'),
                          ),
                          Text(
                            userBloc.userAuth.user.learning[0] != null
                                ? "${userBloc.userAuth.user.native} > ${userBloc.userAuth.user.learning[0]}"
                                : '',
                            style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                                fontFamily: 'Electrolize'),
                          ),
                        ],
                      ),
                    )
                  ]),
                ),
              ),
              Divider(
                color: Color(0xffFAFAFA),
                height: 10,
                thickness: 10,
              ),
              // User Action Items
              Expanded(
                flex: 2,
                child: Column(
                  children: [
                    Expanded(
                      flex: 1,
                      child: Container(
                          constraints: BoxConstraints.expand(),
                          color: basicTheme().backgroundColor,
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                            mainAxisSize: MainAxisSize.max,
                            crossAxisAlignment: CrossAxisAlignment.center,
                            children: [
                              Column(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceEvenly,
                                mainAxisSize: MainAxisSize.max,
                                crossAxisAlignment: CrossAxisAlignment.center,
                                children: [
                                  // Playlist data
                                  Icon(
                                    Icons.playlist_play,
                                    size: 20,
                                    color: Colors.black,
                                  ),
                                  Center(
                                    child: Text(
                                      '10',
                                      style: TextStyle(
                                        fontFamily: 'Electrolize',
                                        color:
                                            basicTheme().secondaryHeaderColor,
                                      ),
                                    ),
                                  )
                                ],
                              ),
                              Column(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceEvenly,
                                mainAxisSize: MainAxisSize.max,
                                crossAxisAlignment: CrossAxisAlignment.center,
                                children: [
                                  // Favorites data
                                  Icon(
                                    Icons.favorite,
                                    size: 20,
                                    color: Colors.black,
                                  ),
                                  Center(
                                    child: Text(
                                      '15',
                                      style: TextStyle(
                                        fontFamily: 'Electrolize',
                                        color:
                                            basicTheme().secondaryHeaderColor,
                                      ),
                                    ),
                                  )
                                ],
                              ),
                              Column(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceEvenly,
                                mainAxisSize: MainAxisSize.max,
                                crossAxisAlignment: CrossAxisAlignment.center,
                                children: [
                                  // Comments data
                                  Icon(
                                    Icons.comment,
                                    size: 20,
                                    color: Colors.black,
                                  ),
                                  Center(
                                    child: Text(
                                      '2',
                                      style: TextStyle(
                                        fontFamily: 'Electrolize',
                                        color:
                                            basicTheme().secondaryHeaderColor,
                                      ),
                                    ),
                                  )
                                ],
                              ),
                              Column(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceEvenly,
                                mainAxisSize: MainAxisSize.max,
                                crossAxisAlignment: CrossAxisAlignment.center,
                                children: [
                                  // Audio Plays data
                                  Icon(
                                    Icons.library_music,
                                    size: 20,
                                    color: Colors.black,
                                  ),
                                  Center(
                                    child: Text(
                                      '13',
                                      style: TextStyle(
                                        fontFamily: 'Electrolize',
                                        color:
                                            basicTheme().secondaryHeaderColor,
                                      ),
                                    ),
                                  )
                                ],
                              )
                            ],
                          )),
                    ),
                    // Navigation Items
                    Divider(
                      color: Color(0xffFAFAFA),
                      height: 10,
                      thickness: 10,
                    ),
                    Expanded(
                      flex: 5,
                      child: Column(
                        mainAxisSize: MainAxisSize.max,
                        children: [
                          Expanded(
                            flex: 2,
                            child: Container(
                                constraints: BoxConstraints.expand(),
                                color: basicTheme().backgroundColor,
                                child: GestureDetector(
                                  onTap: () => {print('invoking')},
                                  behavior: HitTestBehavior.translucent,
                                  child: Row(
                                    mainAxisAlignment:
                                        MainAxisAlignment.spaceBetween,
                                    mainAxisSize: MainAxisSize.max,
                                    crossAxisAlignment:
                                        CrossAxisAlignment.center,
                                    children: [
                                      Row(
                                        children: [
                                          Padding(
                                            padding: EdgeInsets.only(
                                                left: 10, right: 10),
                                            child: Icon(Icons.star),
                                          ),
                                          Text(
                                            'Sulang Premium Upgrade',
                                            style: TextStyle(
                                                fontFamily: 'Electrolize',
                                                fontSize: 18.0,
                                                color: Colors.black),
                                          ),
                                        ],
                                      ),
                                      Padding(
                                        padding: EdgeInsets.only(right: 10),
                                        child: Icon(
                                          Icons.arrow_forward_ios,
                                          size: 12,
                                        ),
                                      ),
                                    ],
                                  ),
                                )),
                          ),
                          Padding(
                            padding: EdgeInsets.only(left: 10, right: 10),
                            child: Divider(
                              color: Color(0xffFFFF),
                              height: 3,
                              thickness: 2,
                            ),
                          ),
                          Expanded(
                            flex: 2,
                            child: Container(
                              constraints: BoxConstraints.expand(),
                              color: basicTheme().backgroundColor,
                              child: GestureDetector(
                                onTap: () => {print('invoking')},
                                behavior: HitTestBehavior.translucent,
                                child: Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  mainAxisSize: MainAxisSize.max,
                                  crossAxisAlignment: CrossAxisAlignment.center,
                                  children: [
                                    Row(
                                      children: [
                                        Padding(
                                          padding: EdgeInsets.only(
                                              left: 10, right: 10),
                                          child: Icon(Icons.favorite),
                                        ),
                                        Text(
                                          'Favorites',
                                          style: TextStyle(
                                              fontFamily: 'Electrolize',
                                              fontSize: 18.0,
                                              color: Colors.black),
                                        ),
                                      ],
                                    ),
                                    Padding(
                                      padding: EdgeInsets.only(right: 10),
                                      child: Icon(
                                        Icons.arrow_forward_ios,
                                        size: 12,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                          Padding(
                            padding: EdgeInsets.only(left: 10, right: 10),
                            child: Divider(
                              color: Color(0xffFFFF),
                              height: 3,
                              thickness: 2,
                            ),
                          ),
                          Expanded(
                            flex: 2,
                            child: Container(
                              constraints: BoxConstraints.expand(),
                              color: basicTheme().backgroundColor,
                              child: GestureDetector(
                                onTap: () => {print('invoking')},
                                behavior: HitTestBehavior.translucent,
                                child: Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  mainAxisSize: MainAxisSize.max,
                                  crossAxisAlignment: CrossAxisAlignment.center,
                                  children: [
                                    Row(children: [
                                      Padding(
                                        padding: EdgeInsets.only(
                                            left: 10, right: 10),
                                        child: Icon(Icons.playlist_play),
                                      ),
                                      Text(
                                        'Playlists',
                                        style: TextStyle(
                                            fontFamily: 'Electrolize',
                                            fontSize: 18.0,
                                            color: Colors.black),
                                      ),
                                    ]),
                                    Padding(
                                      padding: EdgeInsets.only(right: 10),
                                      child: Icon(
                                        Icons.arrow_forward_ios,
                                        size: 12,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                          Padding(
                            padding: EdgeInsets.only(left: 10, right: 10),
                            child: Divider(
                              color: Color(0xffFFFF),
                              height: 3,
                              thickness: 2,
                            ),
                          ),
                          Expanded(
                            flex: 2,
                            child: Container(
                              constraints: BoxConstraints.expand(),
                              color: basicTheme().backgroundColor,
                              child: GestureDetector(
                                onTap: () => {print('invoking')},
                                behavior: HitTestBehavior.translucent,
                                child: Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  mainAxisSize: MainAxisSize.max,
                                  crossAxisAlignment: CrossAxisAlignment.center,
                                  children: [
                                    Row(
                                      children: [
                                        Padding(
                                          padding: EdgeInsets.only(
                                              left: 10, right: 10),
                                          child: Icon(Icons.share),
                                        ),
                                        Text(
                                          'Recommend Sulang',
                                          style: TextStyle(
                                              fontFamily: 'Electrolize',
                                              fontSize: 18.0,
                                              color: Colors.black),
                                        ),
                                      ],
                                    ),
                                    Padding(
                                      padding: EdgeInsets.only(right: 10),
                                      child: Icon(
                                        Icons.arrow_forward_ios,
                                        size: 12,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                          Padding(
                            padding: EdgeInsets.only(left: 10, right: 10),
                            child: Divider(
                              color: Color(0xffFFFF),
                              height: 3,
                              thickness: 2,
                            ),
                          ),
                          Expanded(
                            flex: 2,
                            child: Container(
                              constraints: BoxConstraints.expand(),
                              color: basicTheme().backgroundColor,
                              child: GestureDetector(
                                  onTap: () => {print('invoking')},
                                  behavior: HitTestBehavior.translucent,
                                  child: Row(
                                    mainAxisAlignment:
                                        MainAxisAlignment.spaceBetween,
                                    mainAxisSize: MainAxisSize.max,
                                    crossAxisAlignment:
                                        CrossAxisAlignment.center,
                                    children: [
                                      Row(
                                        children: [
                                          Padding(
                                            padding: EdgeInsets.only(
                                                left: 10, right: 10),
                                            child: Icon(Icons.settings),
                                          ),
                                          Text(
                                            'Settings',
                                            style: TextStyle(
                                                fontFamily: 'Electrolize',
                                                fontSize: 18.0,
                                                color: Colors.black),
                                          ),
                                        ],
                                      ),
                                      Positioned(
                                          right: 8,
                                          child: Padding(
                                            padding: EdgeInsets.only(right: 10),
                                            child: Icon(
                                              Icons.arrow_forward_ios,
                                              size: 12,
                                            ),
                                          )),
                                    ],
                                  )),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          );
        } else {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                flex: 4,
                child: Container(
                  padding: EdgeInsets.only(left: 10, top: 20),
                  constraints: BoxConstraints.expand(),
                  color: basicTheme().backgroundColor,
                  child: Column(children: [
                    Text(
                      'Profile',
                      style: TextStyle(
                          fontSize: 25.0,
                          color: basicTheme().secondaryHeaderColor,
                          fontFamily: 'Electrolize'),
                    ),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        _centeredLayout(child: ImageCapture(snapshot.data)),
                        Column(
                          children: [
                            Text(
                              userBloc.userAuth.user.email,
                              style: TextStyle(fontFamily: 'Electrolize'),
                            ),
                            Text(userBloc.userAuth.user.username != null
                                ? userBloc.userAuth.user.username
                                : ''),
                            Text(userBloc.userAuth.user.learning[0] != null
                                ? userBloc.userAuth.user.learning[0]
                                : ''),
                          ],
                        )
                      ],
                    ),
                  ]),
                ),
              ),
              Expanded(
                flex: 5,
                child: Column(
                  children: [
                    Expanded(
                      flex: 5,
                      child: Container(
                        constraints: BoxConstraints.expand(),
                        color: Colors.indigo,
                        child: Center(
                          child: Text(
                            '5',
                            style:
                                TextStyle(fontSize: 32.0, color: Colors.white),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      flex: 3,
                      child: Column(
                        children: [
                          Expanded(
                            flex: 2,
                            child: Row(
                              children: [
                                Expanded(
                                  flex: 1,
                                  child: Column(
                                    children: [
                                      Expanded(
                                        flex: 1,
                                        child: Container(
                                          constraints: BoxConstraints.expand(),
                                          color: Colors.green,
                                          child: Center(
                                            child: Text(
                                              '1',
                                              style: TextStyle(
                                                  fontSize: 32.0,
                                                  color: Colors.white),
                                            ),
                                          ),
                                        ),
                                      ),
                                      Expanded(
                                        flex: 1,
                                        child: Container(
                                          constraints: BoxConstraints.expand(),
                                          color: Colors.green,
                                          child: Center(
                                            child: Text(
                                              '1',
                                              style: TextStyle(
                                                  fontSize: 32.0,
                                                  color: Colors.white),
                                            ),
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                Expanded(
                                  flex: 2,
                                  child: Container(
                                    constraints: BoxConstraints.expand(),
                                    color: Colors.green,
                                    child: Center(
                                      child: Text(
                                        '2',
                                        style: TextStyle(
                                            fontSize: 32.0,
                                            color: Colors.white),
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Expanded(
                            flex: 3,
                            child: Container(
                              constraints: BoxConstraints.expand(),
                              color: Colors.green,
                              child: Center(
                                child: Text(
                                  '3',
                                  style: TextStyle(
                                      fontSize: 32.0, color: Colors.white),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          );
        }
      },
    ));
  }
}
