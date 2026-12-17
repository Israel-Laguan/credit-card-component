<p align="center">
  <img src="https://img.icons8.com/fluent/48/000000/bank-cards.png" alt="Bank cards icon" />
</p>

# Credit Card Component

A credit card checkout form built with React. It detects the card network (Visa, MasterCard, American Express, Diners Club) live as you type.

> [!NOTE]
> **This repository is archived.** It's read-only and kept as a reference or portfolio piece, and it's no longer maintained. Issues and pull requests aren't accepted, but you're welcome to fork it.

[![Status: archived][badge-archived]](#)
[![React 18][badge-react]][react-url]
[![JavaScript][badge-javascript]][javascript-url]
[![CSS][badge-css]][css-url]
[![Jest][badge-jest]][jest-url]
[![License: Apache 2.0][badge-apache]](LICENSE)

## Demo

**[credit-card-component.surge.sh](http://credit-card-component.surge.sh/)**

> The hosted demo isn't maintained anymore and may be offline. The screenshots below show the component, and you can always [run it locally](#running-locally).

![Credit card component screenshot](docs/credit-card-component.png)

![Credit card component in action](docs/credit-card.gif)

## About

This project started as a coding challenge (see [`docs/Challenge.md`](docs/Challenge.md)): port a Ruby card-network detector to React and build a polished checkout form around it.

The card network is detected from the [Issuer Identification Number (IIN)](https://en.wikipedia.org/wiki/Payment_card_number), the first digits of the card number:

| Network          | IIN prefix         | Length     |
| ---------------- | ------------------ | ---------- |
| American Express | 34, 37             | 15         |
| Diners Club      | 38, 39             | 14         |
| Visa             | 4                  | 13, 16, 19 |
| MasterCard       | 51–55              | 16         |

The detection logic is in [`src/CreditCard/checkIIN.js`](src/CreditCard/checkIIN.js). It makes a quick prefix-based guess while the user is still typing, then confirms it with a full regex check once the number is long enough. Unit tests are in [`checkIIN.test.js`](src/CreditCard/checkIIN.test.js).

Client-side detection improves the user experience: the card styling updates on the fly and invalid input is caught early. It doesn't replace server-side validation.

## Features

- Live card-network detection while typing
- Masked expiry-date input (`MM/YY`)
- Inline validation messages for name, number, date and code
- Plain CSS with a neumorphism-inspired design, with no UI framework
- Mobile-friendly layout
- Unit tests with Jest and React Testing Library

## Tech stack

- [React 18](https://react.dev/) and [React Router 7](https://reactrouter.com/)
- [Create React App](https://create-react-app.dev/) (`react-scripts` 5)
- [react-input-mask](https://github.com/sanniassin/react-input-mask) and [react-icons](https://react-icons.github.io/react-icons/)
- [Jest](https://jestjs.io/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Hygen](https://www.hygen.io/) for component scaffolding

## Running locally

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (LTS recommended)
- npm (included with Node.js)

### Setup

```bash
git clone https://github.com/Israel-Laguan/credit-card-component.git
cd credit-card-component
npm install
npm start
```

Or [download the source as a zip](https://github.com/Israel-Laguan/credit-card-component/archive/refs/heads/master.zip).

The app runs at <http://localhost:3000>.

### Scripts

| Command                 | Description                                                         |
| ----------------------- | ------------------------------------------------------------------- |
| `npm start`             | Starts the development server with hot reload.                      |
| `npm test`              | Runs the test suite in interactive watch mode.                      |
| `npm run build`         | Creates an optimized production build in `build/`.                  |
| `npm run publish`       | Builds and deploys to `credit-card-component.surge.sh` (needs a Surge account). |
| `npm run new:component` | Scaffolds a new component with Hygen (templates in `.hygen/`).      |

![Running the tests](docs/tests.gif)

## Project structure

```text
src/
├── CreditCard/      # Form, IIN detection (checkIIN.js) and loading state
├── MessagesCard/    # Completed / incomplete card messages
├── MessagesError/   # Field-level validation errors
├── Completed/       # Checkout success view
├── shoppingCar/     # Cart summary
├── App.js
└── index.js
```

## Notes for forks

- **Create React App is deprecated.** If you fork this project to keep working on it, migrate to [Vite](https://vite.dev/) or a React framework. See the [React docs on starting a new project](https://react.dev/learn/creating-a-react-app).
- Dependencies are frozen as of the archive date. Run `npm audit` and update them before deploying anywhere.

## Author

**Israel Laguan**

- Website: [israel-laguan.github.io](https://israel-laguan.github.io/)
- GitHub: [@Israel-Laguan](https://github.com/Israel-Laguan)
- LinkedIn: [israellaguan](https://www.linkedin.com/in/israellaguan/)

## Acknowledgements

- Original idea: [this gist](https://gist.github.com/andreamiranda019/8f768ce78ae6a1095d7c42218c168c34)
- Regular expressions adapted from [w3resource](https://www.w3resource.com/javascript/form/credit-card-validation.php)
- Design inspiration: [Daily UI Challenge 002 on Dribbble](https://dribbble.com/shots/11991452-Daily-UI-Challenge-002-Credit-Card-Checkout-Neumorphism)
- Icons by [Icons8](https://icons8.com)

## License

Licensed under the [Apache License 2.0](LICENSE).

<!-- Badges -->

[badge-archived]: https://img.shields.io/badge/status-archived-lightgrey?style=for-the-badge
[badge-react]: https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white
[badge-javascript]: https://img.shields.io/badge/JavaScript-ES2015%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black
[badge-css]: https://img.shields.io/badge/CSS-plain-1572B6?style=for-the-badge&logo=css3&logoColor=white
[badge-jest]: https://img.shields.io/badge/tested_with-Jest-C21325?style=for-the-badge&logo=jest&logoColor=white
[badge-apache]: https://img.shields.io/badge/License-Apache_2.0-blue?style=for-the-badge
[react-url]: https://react.dev/
[javascript-url]: https://developer.mozilla.org/docs/Web/JavaScript
[css-url]: https://developer.mozilla.org/docs/Web/CSS
[jest-url]: https://jestjs.io/
