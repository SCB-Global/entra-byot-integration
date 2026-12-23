'use strict';

const { OUTCOME, ProviderResult, classifyFailure } = require('../providerResult');

const OUTCOMES = new Map([
    ['accepted', OUTCOME.CONTINUE],
    ['blocked', OUTCOME.BLOCK],
    ['throttled', OUTCOME.FAIL],
    ['failed', OUTCOME.FAIL],
    ['unknown', OUTCOME.FAIL],
]);

const provider = Object.freeze({
    name: 'scb',
    authenticationMode: 'oauth',
    credentialSpec: Object.freeze({ mode: 'oauth' }),

    createRequest({ channel, endpoint, delivery, credential }) {
        if (channel !== 'sms') throw new Error('only the sms channel is supported');
        return {
            url: endpoint,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: ['Bearer', credential.accessToken].join(' '),
            },
            body: JSON.stringify({
                to: String(delivery.phoneNumber || '').replace(/[\s().-]/g, '').replace(/^\+*/, '+'),
                text: delivery.message,
                request_id: delivery.messageId || delivery.correlationId,
            }),
        };
    },

    interpretResponse(response) {
        const payload = response.json && typeof response.json === 'object' ? response.json : {};
        const statusRecognized = OUTCOMES.has(payload.status);
        const mappedOutcome = statusRecognized ? OUTCOMES.get(payload.status) : OUTCOME.FAIL;
        const outcome = !response.ok && mappedOutcome === OUTCOME.CONTINUE ? OUTCOME.FAIL : mappedOutcome;
        return new ProviderResult({
            outcome,
            statusRecognized,
            providerHttpStatus: response.providerHttpStatus,
            providerMessageId: typeof payload.id === 'string' && payload.id ? payload.id : null,
            providerStatusName: statusRecognized ? payload.status : 'UNKNOWN',
            failureReason: classifyFailure({
                providerHttpStatus: response.providerHttpStatus,
                outcome,
                statusRecognized,
                validJson: response.validJson,
            }),
        });
    },
});

module.exports = provider;
