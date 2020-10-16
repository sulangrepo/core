<h1 align="center">
  <br>
  <img src="./cumulus/public/images/head.png" alt="sulang" width="150"></img>
  <br>
  Sulang
  <br>
</h1>

<h4 align="center">Sulang is a service built for language learners interested in becoming native in a language by focusing on content not taught in traditional textbooks. The sulang repository contains all source code, deploy scripts, and utils proprietary to <a href="https://sulang.io/" target="_blank">Sulang, LLC</a>.</h4> 

<h5 align="center">This code is proprietary and subject to the terms and conditions defined in Company's Terms & Conditions.</h5>

The following content acts as a guide for developers working on web services, native apps, or other internal tools :us::jp::kr::cn::es:

<img src="./cumulus/public/images/explore.png" width="850" alt="explore">

## Contents

- [Prerequisites](#prerequisites)
- [Sulang Web Application Quick Start](#sulang-web-application-quick-start)
    - [Frontend Setup](#frontend-setup)
    - [Frontend Development Guidelines](#frontend-development-guidelines)
    - [Backend Setup](#backend-setup)
    - [Backend Development Guidelines](#backend-development-guidelines)
    - [Database Setup](#database-setup)
    - [TODOS](#todos)
- [Author](#author)

## Prerequisites

Before developing locally, you must first perform the following instructions (if not already done).

**React Developers**

- If you don't already have node installed, you will need to install Node. The application works with `Node 8.16.0` or `Node 10.16.0` or later version on your local development machine. If you don't already have node, please navigate [here](https://nodejs.org/en/download/) to download the source code compatible with your machine. `NPM is distributed with Node.js`, which means that when you downlaod Node.js, you automatically get npm installed on your computer.

**Flutter Developers**
- If you don't already have flutter installed, you will need to install Flutter. If you don't already have Flutter, please navigate [here](https://flutter.dev/docs/get-started/install) to download the source code compatible with your machine.

**[All] Developers**
 - Download the Golang distribution. Our backend is build in Go, so you will need to download the latest distribution if you haven't already installed it (link [here](https://golang.org/doc/install)). We run a single backend server for processing requests coming from the React AND Flutter app.

## Sulang Web Application Quick Start

**Assuming you have met the previously mentioned prerequisites**, follow these steps to get up and running in minutes. :rocket:

### Frontend Setup

```bash
cd ./cumulus
npm i && npm start
```

After performing these commands in the terminal, the necessary dependencies will be installed, and the frontend server will be launched at `http://localhost:3000`.

### Frontend Development Guidelines

***Eslint & Stylelint***
  - The frontend of the sulang web application is built with React-Typescript. We use `stylelint` to auto-beautify our files, therefore it will be necessary for all frontend developers to install the `stylelint` + `estlint` extensions in VSCode.
  - After installation of both extensions, please navigate to the top menu of VSCode and select `Code` => `Preferences` => `Settings` => type in `stylelint`, navigate to `Stylelint: Config Overrides: A partial stylelint config whose properties override the existing ones`, and click **Edit in settings.json**. Make sure you add the following lines:

```JSON
"editor.codeActionsOnSave": {
        "source.fixAll": true,
    },
    "eslint.enable": true,
    "eslint.validate": [
        { "language": "typescript", "autoFix": true },
        { "language": "typescriptreact", "autoFix": true },
        { "language": "javascript", "autoFix": true },
        { "language": "javascriptreact", "autoFix": true }
    ],
    "stylelint.enable": true,
```

These lines will configure stylelint and eslint to automatically beautify React-Typescript code `on save`.

***Hooks and Functional Components***

- The frontend contains a number of components that are built as lightweight, reusable React functional component hooks. If you have no good reason to develop new code as class components, please follow this design. For a refresher on hooks, please see [this link](https://reactjs.org/docs/hooks-intro.html). :fishing_pole_and_fish:

***Flux Architecture***
- The application is moving toward following a flux architecture (thunk actions + data/ui dispatcher), and code should be developed this way moving forward. :arrows_clockwise:

***Directory Structure***

```
├── README.md
├── cirrus - Flutter app
│   └── sulang_native
│       ├── README.md
│       ├── android
│       ├── build
│       ├── fonts - fonts
│       ├── i18n - translations
│       ├── images - images
│       ├── ios
│       ├── lib
|       |   |── api - API handlers
│       |   ├── app_localizations.dart - localization logic
│       |   ├── blocs - bloC change notifiers
│       |   ├── components - shared components across containers
│       |   ├── containers - individual pages (mostly)
│       |   ├── main.dart - entrypoint
│       |   ├── models - various data structures used in the app
│       |   ├── routes - route handler
│       |   └── theme - theme (WIP)
│       ├── log
│       ├── pubspec.lock
│       ├── pubspec.yaml
│       ├── sulang_native.iml
│       └── test
├── cumulus - Web Frontend
│   ├── README.md
│   ├── TODO.txt
│   ├── deploy.sh
│   ├── package-lock.json
│   ├── package.json
│   ├── public
│   │   ├── favicon.ico
│   │   ├── images
│   │   ├── index.html
│   │   └── manifest.json
│   ├── scripts
│   │   └── translationRunner.js
│   ├── src
│   │   ├── App.test.tsx
│   │   ├── App.tsx
│   │   ├── components
│   │   ├── containers
│   │   ├── context
│   │   ├── controllers
│   │   ├── css
│   │   ├── entities
│   │   ├── i18n
│   │   ├── images
│   │   ├── index.tsx
│   │   ├── locale.ts
│   │   ├── react-app-env.d.ts
│   │   ├── registerServiceWorker.js
│   │   ├── registerServiceWorker.ts
│   │   ├── routes
│   │   ├── serviceWorker.ts
│   │   ├── styles
│   │   ├── translations
│   │   └── utils
│   ├── tsconfig.json
│   └── tsconfig.prod.json
├── go.mod
├── go.sum
└── nimbus - Golang Backend
    ├── TODO.txt
    ├── cmd
    │   ├── duolinger
    │   └── sulang
    └── internal
        ├── api
        ├── api_helper
        ├── authtoken
        ├── config
        ├── crypto
        ├── logger
        ├── mongodb
        ├── server
        ├── ses
        ├── slack
        └── utils - misc. internal utils
```

### Backend Setup

- Go to `nimbus/internal/config/defaults.go` and change the `prodMode` flag to `false`.

- Then, enter the following into your terminal:
```bash
cd ./nimbus/cmd/sulang
go get ./...
go build -o sulang main.go
./sulang
```

After performing these commands in the terminal, the necessary dependencies will be installed and the backend server will be launched at `http://localhost:8080`.

### Backend Development Guidelines

The backend of the sulang web application is built with Golang. We organize `/sulangrepo/core/backend` in the following way:

New packages can be added under internal for feature additions.

### Database Setup
In order to start developing locally, it will also be necessary to seed the database with the slang content we have developed. We have an executable called `duolinger` which takes care of this type of stuff (as well as other internal things), and can be invoked by running the following at the root of the project:

```
cd ./nimbus/cmd/duolinger
go build -o duolinger main.go
./duolinger
```

This will inject data into the database locally.

### Native Setup

- To run the native app using the IOS device simulator, make sure you've installed the latest updates from XCode, and launch the `Simulator` on your mac.

- Once this is done execute the following commands from the root of the project:

```bash
cd cirrus/sulang_native && flutter run
```

This will launch the application.

- Before you're fully ready to explore, there is one last thing you will need to do, and that's create a test user. Once the UI loads, you can navigate the the "Register" page by clicking the 'No account?' link.

- Make an account that you can use for future logins and then head over to `auth/auth_api.dart`. You will see that credentials are hard-coded to make the hotreload process a lot less painful. There's probably a better way to do this, and feel free to provide a suggestion for this if you have one.

- Hit explore and you should see something like this:
<div align="center">
<img src="./cirrus/sulang_native/images/native_view.png" style="max-width: 200px">
</div>

### TODOS
It's worth mentioning that all services (cumulus, nimbus, and cirrus) each have a TODO.txt file in their respective directories. This needs to be ported to something like Asana or Trello, but we are not large enough of a team to use something like this, yet.

## Author
| [![Matt](./cumulus/src/images/matt.png)](https://www.linkedin.com/in/mattthewong) 	|
|:---------------------------------------------------------------------------------------------------------:	|
|                                            **Matt Wong**                                            	|