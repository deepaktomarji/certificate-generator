# Carbon Wallet

This repository holds the frontend for the Carbon Wallet dApp—a gamified tree-planting platform that rewards users with crypto.

## Structure

```
carbon-wallet/
├── README.md
├── src/
│   ├── index.html        # main HTML file
│   ├── css/
│   │   └── style.css     # extracted stylesheet
│   ├── js/
│   │   └── app.js        # core UI logic
│   └── contracts/        # solidity sources (placeholder)
└── carbon-wallet.html    # standalone single-file version (previous draft)
```

## Usage

To preview locally, serve the `src` folder with a static server, e.g.: 

```sh
cd src
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

The `src/js/app.js` contains all of the JavaScript logic, while styles have been moved to `src/css/style.css`.

The `src/contracts/GreenToken.sol` file (not included yet) will hold your smart contract code.

## Next Steps

- Implement wallet interactions in `wallet.js`/`contract.js`.
- Add tests under `test/`.
- Hook up a build/CI pipeline if needed.
