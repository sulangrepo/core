import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/api/card_api.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/card_data_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/theme/light.dart';

class Explore extends StatefulWidget {
  @override
  _ExploreState createState() => _ExploreState();
}

class _ExploreState extends State<Explore> {
  Widget buildListView(AsyncSnapshot snapshot, String targetCategory) {
    return Expanded(
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: 100,
        shrinkWrap: true,
        itemBuilder: (BuildContext context, int index) {
          final category = snapshot.data[index].classification;
          final String imagePath = snapshot.data[index].image.split("/")[2];
          final String assetName = 'images/$imagePath';
          final Widget svg = SvgPicture.asset(
            assetName,
            semanticsLabel: imagePath,
          );
          if (category != targetCategory) {}
          if (category == targetCategory)
            return Card(
              color: basicTheme().cardColor,
              child: InkWell(
                splashColor: Colors.blue.withAlpha(30),
                onTap: () => {
                  Navigator.pushNamed(
                      context, "/explore/${snapshot.data[index].id}")
                },
                child: Row(mainAxisAlignment: MainAxisAlignment.end, children: [
                  Row(
                    children: [
                      Container(
                          width: 100,
                          child: Center(
                            child: Text(
                              snapshot.data[index].en.word,
                              overflow: TextOverflow.fade,
                              style: TextStyle(
                                fontFamily: 'Electrolize',
                                color: basicTheme().backgroundColor,
                              ),
                            ),
                          )),
                    ],
                  ),
                  Row(
                    mainAxisSize: MainAxisSize.max,
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Container(
                        child: svg,
                        width: 20,
                      ),
                    ],
                  ),
                ]),
              ),
            );
          else {
            return Container();
          }
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    final CardDataBloc cardDataBloc = Provider.of<CardDataBloc>(context);

    if (cardDataBloc.cardData == null) {
      return Scaffold(
        body: FutureBuilder(
          future: fetchCards(userBloc.userAuth.xsrf, authBloc.cookie),
          builder: (BuildContext context, AsyncSnapshot snapshot) {
            if (snapshot.connectionState == ConnectionState.done) {
              if (snapshot.data == null) {
                return Container(
                  child: Center(
                    child: CircularProgressIndicator(),
                  ),
                );
              }
              if (!userBloc.userAuth.user.nativeUpdated) {
                return Container();
              } else {
                return CustomScrollView(slivers: [
                  SliverFillRemaining(
                    hasScrollBody: false,
                    child: SizedBox(
                      height: MediaQuery.of(context).size.height*1.3,
                      child: Container(
                        decoration: BoxDecoration(
                          gradient: new LinearGradient(
                            begin: FractionalOffset.topCenter,
                            end: FractionalOffset.bottomCenter,
                            colors: [
                            basicTheme().scaffoldBackgroundColor,
                            basicTheme().primaryColor,
                          ])
                        ),
                        child: Column(
                        mainAxisAlignment: MainAxisAlignment.start,
                        mainAxisSize: MainAxisSize.max,
                        children: [
                          Expanded(
                            child: Padding(
                              padding: EdgeInsets.all(20),
                              child: Row(
                                mainAxisSize: MainAxisSize.max,
                                children: [
                                  Column(
                                    children: [
                                      Container(
                                      width: 100,
                                      child: 
                                      Text(
                                        "Shopping",
                                        style: TextStyle(
                                            fontFamily: 'Electrolize',
                                            fontSize: 20,
                                            fontWeight: FontWeight.w600,
                                            color: basicTheme().backgroundColor
                                            ),
                                      ),
                                      )
                                    ],
                                  ),
                                  Expanded(
                                      child: Padding(
                                          padding: EdgeInsets.only(
                                              top: 30, left: 10, right: 10),
                                          child: Column(
                                            children: [
                                              buildListView(
                                                  snapshot, "shopping")
                                            ],
                                          )))
                                ],
                              ),
                            ),
                          ),
                          Expanded(
                            child: Padding(
                              padding: EdgeInsets.all(20),
                              child: Row(
                                children: [
                                  Column(
                                    children: [
                                      Container(
                                        width: 100,
                                        child: 
                                      Text(
                                        "Social",
                                        style: TextStyle(
                                            fontFamily: 'Electrolize',
                                            fontSize: 20,
                                            fontWeight: FontWeight.w600,
                                            color: basicTheme().backgroundColor
                                            ),
                                      ),                                                                                
                                      )
                                    ],
                                  ),
                                  Expanded(
                                      child: Padding(
                                          padding: EdgeInsets.only(
                                              top: 30, left: 10, right: 10),
                                          child: Column(
                                            children: [
                                              buildListView(snapshot,
                                                  "social_relationships")
                                            ],
                                          )))
                                ],
                              ),
                            ),
                          ),
                          Expanded(
                            child: Padding(
                                padding: EdgeInsets.all(20),
                                child: Row(
                                  children: [
                                    Column(
                                      children: [
                                        Container(width: 100,
                                        child: Text(
                                          "Tech",
                                          style: TextStyle(
                                              fontFamily: 'Electrolize',
                                              fontSize: 20,
                                              fontWeight: FontWeight.w600,
                                              color: basicTheme().backgroundColor
                                              ),
                                        ),
                                        
                                        )
                                      ],
                                    ),
                                    Expanded(
                                        child: Padding(
                                            padding: EdgeInsets.only(
                                                top: 30, left: 10, right: 10),
                                            child: Column(
                                              children: [
                                                buildListView(
                                                    snapshot, "technology")
                                              ],
                                            )))
                                  ],
                                )),
                          ),
                          Expanded(
                            child: Padding(
                              padding: EdgeInsets.all(20),
                              child: Row(
                                children: [
                                  Column(
                                    children: [
                                      Container(width: 100,
                                      child:
                                      Text(
                                        "Food",
                                        style: TextStyle(
                                            fontFamily: 'Electrolize',
                                            fontSize: 20,
                                            fontWeight: FontWeight.w600,
                                            color: basicTheme().backgroundColor
                                            ),
                                      ),
                                      )
                                    ],
                                  ),
                                  Expanded(
                                      child: Padding(
                                          padding: EdgeInsets.only(
                                              top: 30, left: 10, right: 10),
                                          child: Column(
                                            children: [
                                              buildListView(snapshot, "food")
                                            ],
                                          ))),
                                ],
                              ),
                            ),
                          ),
                          Expanded(
                            child: Padding(
                              padding: EdgeInsets.all(20),
                              child: Row(
                                children: [
                                  Column(
                                    children: [
                                      Container(width: 100,
                                      child: Text(
                                        "Text Phrases",
                                        style: TextStyle(
                                            fontFamily: 'Electrolize',
                                            fontSize: 20,
                                            fontWeight: FontWeight.w600,
                                            color: basicTheme().backgroundColor
                                            ),
                                      ),
                                      
                                      )
                                    ],
                                  ),
                                  Expanded(
                                      child: Padding(
                                          padding: EdgeInsets.only(
                                              top: 30, left: 10, right: 10),
                                          child: Column(
                                            children: [
                                              buildListView(
                                                  snapshot, "phrases_text")
                                            ],
                                          ))),
                                ],
                              ),
                            ),
                          ),
                          Expanded(
                            child: Padding(
                              padding: EdgeInsets.all(20),
                              child: Row(
                                children: [
                                  Column(
                                    children: [
                                      Container(
                                        width: 100,
                                      child: Text(
                                        "Mental",
                                        style: TextStyle(
                                            fontFamily: 'Electrolize',
                                            fontSize: 20,
                                            color: basicTheme().backgroundColor,
                                            fontWeight: FontWeight.w600
                                            ),
                                      ),

                                      )
                                    ],
                                  ),
                                  Expanded(
                                      child: Padding(
                                          padding: EdgeInsets.only(
                                              top: 30, left: 10, right: 10),
                                          child: Column(
                                            children: [
                                              buildListView(snapshot,
                                                  "mental_personality")
                                            ],
                                          ))),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  )
                  ),
                ]);
              }
            } else {
              return CircularProgressIndicator();
            }
          },
        ),
      );
    } else {
      return Container();
    }
  }
}
