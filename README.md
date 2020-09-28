<h1 align="center">
  <br>
  <img src="./client/public/images/head.png" alt="sulang" width="150"></img>
  <br>
  Sulang
  <br>
</h1>

<h4 align="center">Sulang is a web application built for language learners interested in becoming native in a language by focusing on content not taught in traditional textbooks. The sulang repository contains all source code, deploy scripts, and utils proprietary to <a href="https://sulang.io/" target="_blank">sulang.io</a>.</h4> 

For running the application locally, please follow these instructions. :us::jp::kr::cn::es:

<img src="./client/public/images/explore.png" width="850" alt="explore">

## Contents

- [Prerequisites](#prerequisites)
- [Sulang Web Application Quick Start](#sulang-web-application-quick-start)
    - [Frontend Setup](#frontend-setup)
    - [Frontend Development Guidelines](#frontend-development-guidelines)
    - [Backend Setup](#backend-setup)
    - [Backend Development Guidelines](#backend-development-guidelines)
    - [Database Setup](#database-setup)
- [Author](#author)

## Prerequisites

Before developing locally, you must first perform the following instructions (if not already done).

1. If you don't already have node installed, you will need to install Node. The application works with `Node 8.16.0` or `Node 10.16.0` or later version on your local development machine. If you don't already have node, please navigate [here](https://nodejs.org/en/download/) to download the source code compatible with your machine. `NPM is distributed with Node.js`, which means that when you downlaod Node.js, you automatically get npm installed on your computer.

2. Download the Golang distribution. Our backend is build in Go, so you will need to download the latest distribution if not already installed (link [here](https://golang.org/doc/install)).

## Sulang Web Application Quick Start

**Assuming you have met the previously mentioned prerequisites**, follow these steps to get up and running in minutes. :rocket:

### Frontend Setup

```bash
cd ./client
npm i
npm start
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
├── .dockerignore = files for Docker to ignore
├── .env = environment variables
├── .eslintrc.json = config for eslint
├── .gitignore = files for git to ignore
├── .stylelintrc.json = config forr stylelint
├── node_modules = dependencies
├── package-lock.json
├── package.json
├── public
│   ├── favicon.ico
│   ├── images
│   ├── index.html
│   └── manifest.json
├── README.md
├── scripts = util scripts
├── src = core application code
│   ├── App.test.tsx
│   ├── App.tsx
│   ├── components = small, shared components
│   │   ├── BreadcrumbBar
│   │   ├── Card
│   │   ├── Drawer
│   │   ├── Footer
│   │   ├── Games
│   │   ├── Header
│   │   ├── LanguageSelector
│   │   ├── RingLoader
│   │   ├── Snackbar
│   │   ├── StripeForm
│   │   ├── Toolbar
│   │   ├── TranslationProvider
│   ├── containers = application pages
│   ├── context = global context
│   ├── controllers = api-related handlers
│   ├── css = generated css
│   ├── entities = interfaces
│   ├── i18n = translation code
│   ├── images
│   ├── index.tsx
│   ├── locale.ts
│   ├── react-app-env.d.ts
│   ├── registerServiceWorker.js
│   ├── registerServiceWorker.ts
│   ├── routes
│   ├── serviceWorker.ts
│   ├── styles = sass code
│   ├── translations = raw translation data
│   │   └── locales
│   └── utils = various util functions
├── TODO.txt
├── tsconfig.json
└── tsconfig.prod.json
```



### Backend Setup

```bash
cd ./backend/cmd
go get ./...
go run main.go
```

After performing these commands in the terminal, the necessary dependencies will be installed and the backend server will be launched at `http://localhost:8080`.

### Backend Development Guidelines

The backend of the sulang web application is built with Golang. We organize `/sulangrepo/core/backend` in the following way:

```
├── Dockerfile = base docker file
├── Makefile = not used currently
├── cmd = main execution point
│   └── main.go
├── devops = not used currently
├── go.mod = module's module path
├── go.sum = cryptographic hashes of dependencies
└── internal = internal packages
    ├── api = api handlers
    │ 
    ├── api_helper = api util
    │  
    ├── authtoken = authentication
    │  
    ├── config = default env config
    │   
    ├── crypto = password hashing
    │  
    ├── mongodb = database
    │   
    ├── server = server
    │   
    └── utils = misc. utils
```

New packages can be added under internal for feature additions.

### Database Setup
In order to start developing locally, it will also be necessary to seed the database with the slang content we hav developed. We have a go package called `utils`, which contains `seedWords()`. This method can be invoked a number of ways, but one way can be to place it in the health check endpoint in `server.go`.

```go
	r.GET("/", func(c *gin.Context) {
		utils.SeedWords()
		c.JSON(http.StatusOK, gin.H{"server": "sulang-backend", "version": version})
	})
````

Once added, run the server and go to `http://localhost:8080` in the browser, which is the port the server is listening on. This will invoke the method, and the database will be seeded. You can check the output in the terminal to see that data was successfully inserted. Once completed, uncomment the seed method, and re-run the server normally.


## Author
| [![Matt](https://media-exp1.licdn.com/dms/image/C4E03AQHieDuu1JBMTw/profile-displayphoto-shrink_800_800/0?e=1598486400&v=beta&t=DxtCtWeCJc8Y_HgFHKqZ614xVSJdsQjTrM0hflWc4vU)](https://www.linkedin.com/in/mattthewong) 	|
|:---------------------------------------------------------------------------------------------------------:	|
|                                            **Matt Wong**                                            	|