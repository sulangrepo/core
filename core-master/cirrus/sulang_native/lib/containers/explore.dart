import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';
import 'package:provider/provider.dart';
import 'package:sulang_native/api/card_api.dart';
import 'package:sulang_native/app_localizations.dart';
import 'package:sulang_native/blocs/auth_bloc.dart';
import 'package:sulang_native/blocs/card_data_bloc.dart';
import 'package:sulang_native/blocs/single_card_bloc.dart';
import 'package:sulang_native/blocs/user_bloc.dart';
import 'package:sulang_native/components/progress_indicator.dart';
import 'package:sulang_native/models/card.dart';
import 'package:sulang_native/models/card_set.dart';
import 'package:sulang_native/theme/light.dart';

class Explore extends StatefulWidget {
  @override
  _ExploreState createState() => _ExploreState();
}

class _ExploreState extends State<Explore> {
  Widget buildListView(dynamic snapshot, String targetCategory) {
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
          if (category == targetCategory) {
            return 
            Hero(
                tag: 'word-card-${snapshot.data[index].id}',
                  child: Card(
                    color: basicTheme().cardColor,
                    child: InkWell(
                      splashColor: Colors.blue.withAlpha(30),
                      onTap: () => {
                        SingleCardBloc()
                            .handleSingleCardChange(snapshot.data[index]),
                        Navigator.pushNamed(context, "/card",
                            arguments: snapshot.data[index])
                      },
                      child: Row(
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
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
                ));
         } else {
            return Container();
          }
        },
      ),
    );
  }

  Widget buildSingleRow(
      dynamic snapshot, String headerTitle, String catagory) {
    return Expanded(
      child: Padding(
        padding: EdgeInsets.all(20),
        child: Row(
          children: [
            Column(
              children: [
                Container(
                  width: 120,
                  child: Text(
                    headerTitle,
                    style: TextStyle(
                        fontFamily: 'Electrolize',
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                        color: basicTheme().backgroundColor),
                  ),
                )
              ],
            ),
            Expanded(
                child: Padding(
                    padding: EdgeInsets.only(top: 30, left: 10, right: 10),
                    child: Column(
                      children: [buildListView(snapshot, catagory)],
                    ))),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final UserBloc userBloc = Provider.of<UserBloc>(context);
    final AuthBloc authBloc = Provider.of<AuthBloc>(context);
    final CardDataBloc cardDataBloc = Provider.of<CardDataBloc>(context);
    final SingleCardBloc singleCardBloc = Provider.of<SingleCardBloc>(context);

    return Scaffold(
      body: cardDataBloc.cardData == null ?
      FutureBuilder(
        future: fetchCards(userBloc.userAuth.xsrf, authBloc.cookie),
        builder: (BuildContext context, AsyncSnapshot snapshot) {
          if (!userBloc.userAuth.user.nativeUpdated) {
            Navigator.pushNamed(context, '/onboarding');
            return Container();
          }
          if (snapshot.connectionState == ConnectionState.done) {
            if (snapshot.data == null) {
              return Container(
                child: Center(
                  child: SulangProgressIndicator(),
                ),
              );
            } else {
              // set data in state
              print('--SHDATA--');
              print(snapshot.data);
              List<CardData> cards = snapshot.data;
              // cardDataBloc.handleCardDataChange(cards);
              return CustomScrollView(slivers: [
                SliverFillRemaining(
                    hasScrollBody: false,
                    child: SizedBox(
                      height: MediaQuery.of(context).size.height * 2.5,
                      child: Container(
                        decoration: BoxDecoration(
                            gradient: new LinearGradient(
                                begin: FractionalOffset.topCenter,
                                end: FractionalOffset.bottomCenter,
                                colors: [
                              basicTheme().dialogBackgroundColor,
                              basicTheme().dialogBackgroundColor
                            ])),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.start,
                          mainAxisSize: MainAxisSize.max,
                          children: [
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.shopping'),
                                "shopping"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.social'),
                                "social_relationships"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.text'),
                                "phrases_text"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.physical'),
                                "physical_appearance"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.personality'),
                                "mental_personality"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.mental'),
                                "mental_emotion"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.technology'),
                                "technology"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.food'),
                                "food"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.work'),
                                "work"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.giongo'),
                                "giongo"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.gitaigo'),
                                "gitaigo"),
                            buildSingleRow(
                                snapshot,
                                AppLocalizations.of(context)
                                    .trans('slang.category.kansai'),
                                "kansai_ben"),
                          ],
                        ),
                      ),
                    )),
              ]);
            }
          } else {
            return SulangProgressIndicator();
          }
        },
      ) : 
      CustomScrollView(slivers: [
                SliverFillRemaining(
                    hasScrollBody: false,
                    child: SizedBox(
                      height: MediaQuery.of(context).size.height * 2.5,
                      child: Container(
                        decoration: BoxDecoration(
                            gradient: new LinearGradient(
                                begin: FractionalOffset.topCenter,
                                end: FractionalOffset.bottomCenter,
                                colors: [
                              basicTheme().dialogBackgroundColor,
                              basicTheme().dialogBackgroundColor
                            ])),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.start,
                          mainAxisSize: MainAxisSize.max,
                          children: [
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.shopping'),
                                "shopping"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.social'),
                                "social_relationships"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.text'),
                                "phrases_text"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.physical'),
                                "physical_appearance"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.personality'),
                                "mental_personality"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.mental'),
                                "mental_emotion"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.technology'),
                                "technology"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.food'),
                                "food"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.work'),
                                "work"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.giongo'),
                                "giongo"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.gitaigo'),
                                "gitaigo"),
                            buildSingleRow(
                                cardDataBloc.cardData,
                                AppLocalizations.of(context)
                                    .trans('slang.category.kansai'),
                                "kansai_ben"),
                          ],
                        ),
                      ),
                    )),
              ]),
    );
  }
}
