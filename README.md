# SCB SMS for Microsoft Entra

Deliver Microsoft Entra sign-in codes by SMS through SCB, using Microsoft's Bring Your Own Telephony (BYOT).

You run a small Azure Function in your own Azure subscription. It passes each code to SCB, and SCB sends the SMS.

> **Status:** in preparation. SCB cannot be selected in the installer yet. SCB will confirm when the first release is ready.

## How it works

1. A user signs in, and Microsoft Entra creates a code.
2. Microsoft Entra sends the encrypted request to your Azure Function.
3. The Function decrypts it and calls SCB over HTTPS.
4. SCB sends the SMS.
5. The user enters the code, and Microsoft Entra checks it.

SCB supports **SMS only**. Voice requests are refused. The Function never creates or checks codes.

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
2. SCB authorizes your application and links it to your account.
3. Test in evaluation mode, then send one SMS to an approved number.
4. Turn it on in your Microsoft Entra authentication policy. Setup does not do this for you.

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
