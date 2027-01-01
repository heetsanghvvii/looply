# Apple Wallet setup

Optional. The web card works on any phone without it.

**Status:** the code builds and signs a pass, but it has not been tested with real Apple certificates or on an iPhone. The static demo has no server, so Apple Wallet is off there.

## What is built

| Part | State |
|---|---|
| Pass content (`pass.json`), images and signing | Written, not tested with real certificates |
| Endpoints Apple uses to register a device and fetch a new pass | Written, not tested with a real device |
| Telling a phone that its pass changed (push) | Not built. The server logs the request and reports it as not sent |
| Real stamp balances on the pass | Not built. The server uses sample data, because stamps are saved in the browser |
| Lasting storage | Not built. Device registrations and pass secrets reset when the server restarts |

## What you need

1. An [Apple Developer](https://developer.apple.com) account, $99 a year.
2. A server that runs `server.ts` on a public https address.

## Steps

1. In **Certificates, Identifiers & Profiles**, add a **Pass Type ID**, for example `pass.com.example.looply`.
2. On a Mac, open **Keychain Access > Certificate Assistant > Request a Certificate from a Certificate Authority** and save the request file.
3. Upload that file under your Pass Type ID and download `pass.cer`.
4. Export the matching private key from Keychain as `pass_key.p12`.
5. Convert the files to PEM:

   ```bash
   openssl x509 -inform der -in pass.cer -out pass_cert.pem
   openssl pkcs12 -in pass_key.p12 -out pass_key.pem -nodes
   curl -o wwdr.cer https://www.apple.com/certificateauthority/AppleWWDRCAG4.cer
   openssl x509 -inform der -in wwdr.cer -out wwdr_cert.pem
   ```

6. Copy `.env.example` to `.env` and fill it in. Never commit `.env` or the key files.

| Name | What it is |
|---|---|
| `APP_URL` | Public https address of the server |
| `APPLE_PASS_TYPE_IDENTIFIER` | The Pass Type ID from step 1 |
| `APPLE_TEAM_IDENTIFIER` | Your 10-character team ID |
| `APPLE_PASS_CERT_PEM` | Contents of `pass_cert.pem` |
| `APPLE_PASS_KEY_PEM` | Contents of `pass_key.pem` |
| `APPLE_PASS_KEY_PASSPHRASE` | Key password, if it has one |
| `APPLE_WWDR_CERT_PEM` | Contents of `wwdr_cert.pem` |

7. Run `npm run dev`, then open **Settings > Apple Wallet > Details** to see which values are found and try a download.
