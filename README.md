<img src="docs/images/scb-header.gif" width="100%" alt="SCB Global: a sign-in code goes from Microsoft Entra to your Azure Function, then SCB OPTO T, then arrives on a phone by SMS">

# SCB SMS for Microsoft Entra

Deliver Microsoft Entra sign-in codes by SMS through SCB, using Microsoft's Bring Your Own Telephony (BYOT).

You run a small Azure Function in your own Azure subscription. It passes each code to SCB, and SCB sends the SMS.

> **Status:** in testing. Do not use it in production until SCB confirms the first release.

## How it works

```text
Microsoft Entra -> your Azure Function -> SCB -> carrier -> phone
```

1. A user signs in, and Microsoft Entra creates a code.
2. Microsoft Entra sends the code, encrypted, to the Function in your Azure subscription.
3. The Function decrypts it and calls SCB over HTTPS. It signs in with a managed identity, so there is no SCB password or key to store.
4. SCB checks that your application is authorized and within its limits, then sends the SMS.
5. The user enters the code, and Microsoft Entra checks it.

| Part | Runs in | Managed by |
| --- | --- | --- |
| Function, managed identity and decryption key | Your Azure subscription | You |
| SMS delivery, sender number and limits | SCB | SCB |
| Creating and checking codes | Microsoft Entra | Microsoft |

You run the installer once. It downloads its files from this repository and deploys the Function. After that, the Function does not use GitHub. To update it, run the installer again with the new version from SCB.

SCB supports **SMS only**. Voice requests are refused.

## Before you start

- PowerShell 7 and the Azure CLI
- A Microsoft Entra tenant and an Azure subscription
- The [Azure and Entra roles](setup/docs/README.md#prerequisites) needed for setup
- An SCB account with an approved sender

## Install

SCB gives you a command with the exact version filled in. It looks like this:

```powershell
$repository = 'SCB-Global/entra-byot-integration'
$revision   = '<commit-id>'

Invoke-WebRequest `
    -Uri "https://raw.githubusercontent.com/$repository/$revision/setup/Setup-Epp.ps1" `
    -OutFile .\Setup-Epp.ps1

.\Setup-Epp.ps1 -SourceRepository $repository -SourceRef $revision `
    -Provider scb -Language javascript `
    -PackagePath "https://github.com/$repository/releases/download/<release-tag>/released-package.zip"
```

Setup shows the full plan and changes nothing until you approve it.

## After installing

1. Send SCB your **tenant ID** and **application (client) ID** from the setup summary.
2. SCB authorizes your application, links it to your account and confirms when it is ready.
3. Turn on BYOT for SMS in your Microsoft Entra authentication policy, in evaluation mode. Setup does not do this for you. Evaluation checks the connection without sending through SCB.
4. Switch to live mode and send one code to an approved number before you add more users.

See Microsoft's [BYOT setup guide](docs/Set%20up%20SMS%20and%20voice%20with%20your%20own%20telephony%20provider%20by%20using%20APIs%20-%20BYOT.md) for the policy steps.

## Documentation

| Topic | Guide |
| --- | --- |
| Setup options | [Setup reference](setup/docs/README.md) |
| Problems during setup | [Troubleshooting](setup/docs/Troubleshooting.md) |
| Settings | [Technical reference](TECHNICAL.md) |
| Monitoring | [Monitoring](docs/MONITORING.md) |
| Azure costs | [Cost calculator](docs/COST-CALCULATOR.md) |
| Request format | [Send OTP API](docs/CONTRACT.md) |
| Development | [JavaScript](javascript/README.md) |

Some guides come from Microsoft's sample and also cover voice and other providers.

## Get help

Contact SCB support for SMS delivery and account questions. Contact Microsoft support for Microsoft Entra questions.

Never include passwords, keys, tokens, phone numbers or codes in an issue.

## License

Based on Microsoft's [ExternalPhoneProvider-AzureFunction-Sample](https://github.com/Azure-Samples/ExternalPhoneProvider-AzureFunction-Sample). See [LICENSE](LICENSE).
