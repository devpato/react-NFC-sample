# REACT NFC Sample App

## About

This is a simple sample app demonstrating the usage of the [Web NFC API](https://w3c-cg.github.io/web-nfc/).

**To get the Web NFC API working you will need an Android Device with Google Chrome and your web app will need to be hosted using https.**

This is the [sample app](https://react-nfc-90146.web.app/) in action.

![alt nfc tag](scs.png)

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

If you want to see an Angular app using NFCs look at this video [example](https://twitter.com/manekinekko/status/1424697070015991808) and visit [this repo](https://github.com/manekinekko/puzzle-duo-nfc) by the awesome [Wassim](https://twitter.com/manekinekko). Thanks to him I was introduced to the Web NFC API.

### WTF is NFC?

NFC stands for **_Near-Field Communication_**. NFC is a set of communication protocols for communication between two electronic devices.

Electromagnetic fields can be used to transmit data or induce electrical currents in a receiving device. Passive NFC devices draw power from the fields produced by active devices, but the range is short.

![alt NFC Tag](nfc.jpg)

You can buy NFC Tags on [Amazon](https://www.amazon.com/gp/product/B0727NYX3B/ref=ppx_yo_dt_b_asin_title_o01_s00?ie=UTF8&psc=1). These NTAG215 tags hold 540 bytes in total (about 504 bytes are usable for your data), so keep messages short.

## Usages

NFCs can have multiple usages, some of the usages are:

- Making contactless payments like Google and Apple Pay
- Opening a door using your badge
- Opening a link
- Product control in a warehouse

To learn about the usages visit [this forum](https://nfc-forum.org/what-is-nfc/).

## Getting Started with the Web NFC API

Everything goes through one object, `NDEFReader`. This project uses all of it:

1. `ndef.scan({ signal })`: starts listening for tags. Resolves once scanning has started.
2. `ndef.onreading`: event handler, fired with `{ serialNumber, message }` each time a tag is read.
3. `ndef.onreadingerror`: event handler, fired when a tag was found but could not be read.
4. `ndef.write(message, { overwrite, signal })`: writes a string, an `ArrayBuffer` or a list of NDEF records to the next tag tapped.
5. `ndef.makeReadOnly({ signal })` **(new)**: permanently locks a tag so it can never be written again. See below.

All of these need Chrome on Android, HTTPS and a user gesture (a click) the first time, because they may show the NFC permission prompt.

## Using the Web NFC API methods

### Scan, Reading, Reading Error

Always pass an `AbortController` signal. Without one, a scan keeps running until the page is hidden, even after the user has closed your scanner.

```javascript
const controller = new AbortController();

const scan = async () => {
  if (!("NDEFReader" in window)) {
    console.log("Web NFC is not supported.");
    return;
  }
  try {
    const ndef = new NDEFReader();
    ndef.onreadingerror = () => {
      console.log("Cannot read data from the NFC tag. Try another one?");
    };
    ndef.onreading = (event) => {
      console.log("NDEF message read.");
      onReading(event); // Find function below
    };
    await ndef.scan({ signal: controller.signal });
    console.log("Scan started successfully.");
  } catch (error) {
    console.log(`Error! Scan failed to start: ${error}.`);
  }
};

// Later, to stop scanning:
controller.abort();
```

The **onReading** function gets the serial number and the message stored on the tag, then decodes each record in the message so a person can read it.

```javascript
const onReading = ({ message, serialNumber }) => {
  console.log(`Serial number: ${serialNumber}`);
  for (const record of message.records) {
    switch (record.recordType) {
      case "text": {
        const textDecoder = new TextDecoder(record.encoding);
        console.log(`Text (${record.lang}): ${textDecoder.decode(record.data)}`);
        break;
      }
      case "url": {
        const textDecoder = new TextDecoder();
        console.log(`URL: ${textDecoder.decode(record.data)}`);
        break;
      }
      case "mime":
        console.log(`MIME ${record.mediaType}: ${record.data.byteLength} bytes`);
        break;
      default:
        console.log(`Record of type ${record.recordType}`);
    }
  }
};
```

The app handles every record type in [src/nfc/records.js](src/nfc/records.js), including JSON, smart posters and external types.

### Write

```javascript
const onWrite = async (message) => {
  try {
    const ndef = new NDEFReader();
    await ndef.write({
      records: [{ recordType: "text", data: message }],
    });
    console.log("Value Saved!");
  } catch (error) {
    console.log(error);
  }
};
```

Pass `{ overwrite: false }` as the second argument to refuse to write over a tag that already holds data.

### Make a tag read-only (new)

`makeReadOnly()` was added after Web NFC first shipped (Chrome 89). It is available in **Chrome 100+ on Android**. It locks the tag for good: nobody, including you, can ever write to it again. That makes it handy for tags you stick on things in public (a poster, a product, a museum label), so nobody can overwrite your link with their own.

Feature-detect it first, since older Chrome versions only have `scan()` and `write()`:

```javascript
const writeAndLock = async (message) => {
  if (!("NDEFReader" in window && "makeReadOnly" in NDEFReader.prototype)) {
    console.log("makeReadOnly() is not supported in this browser.");
    return;
  }
  const ndef = new NDEFReader();
  try {
    await ndef.write(message);
    console.log("Message written.");
    await ndef.makeReadOnly();
    console.log("The tag is now permanently read-only.");
  } catch (error) {
    console.log(`Operation failed: ${error}`);
  }
};
```

In the app, open **Write** and tick **Make the tag read-only after writing**. The checkbox only shows when the browser supports `makeReadOnly()`. Use a spare tag to try it: it cannot be undone.

## Learn More & Resources

- https://developer.chrome.com/docs/capabilities/nfc
- https://www.androidauthority.com/what-is-nfc-270730/
- https://nfc-forum.org/what-is-nfc/
- https://whatwebcando.today/nfc.html
- https://caniuse.com/webnfc
- https://w3c-cg.github.io/web-nfc/

## Available Scripts

This project uses Create React App 4, which needs **Node 16** (see `.nvmrc`; run `nvm use`). Newer Node versions fail with `ERR_PACKAGE_PATH_NOT_EXPORTED` or an OpenSSL error.

In the project directory, you can run:

### `yarn start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `yarn test`

Runs the tests in watch mode.

### `yarn build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.
