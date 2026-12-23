'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { selectProvider } = require('../src/functions/providers');

const provider = selectProvider('scb');
const input = {
    channel: 'sms',
    endpoint: 'https://provider.example/api/messaging/otp/send',
    delivery: { phoneNumber: '+15551234567', message: '  Your code is 001234.\n', messageId: 'message-id' },
    credential: { mode: 'oauth', accessToken: 'token' },
    env: {},
};
const interpret = (json, providerHttpStatus, validJson = true) => provider.interpretResponse({
    json, providerHttpStatus, ok: providerHttpStatus >= 200 && providerHttpStatus < 300, validJson,
});

test('scb sends the original message without a sender or carrier', () => {
    const request = provider.createRequest(input);
    assert.equal(request.url, input.endpoint);
    assert.equal(request.headers.Authorization, 'Bearer token');
    assert.deepEqual(JSON.parse(request.body), {
        to: '+15551234567', text: '  Your code is 001234.\n', request_id: 'message-id',
    });
});

test('scb sends E.164 numbers when Entra includes separators', () => {
    const delivery = { ...input.delivery, phoneNumber: '+1 (555) 123-4567' };
    assert.equal(JSON.parse(provider.createRequest({ ...input, delivery }).body).to, '+15551234567');
});

test('scb rejects voice', () => {
    assert.throws(() => provider.createRequest({ ...input, channel: 'voice' }), /only the sms channel/);
});

test('scb maps each service response to one Entra status', () => {
    for (const [json, status, expected, reason] of [
        [{ status: 'accepted', id: 'usage-id' }, 200, 200, null],
        [{ status: 'blocked', reason: 'country_not_allowed' }, 422, 422, 'provider_http_error'],
        [{ status: 'throttled' }, 429, 429, 'provider_http_error'],
        [{ status: 'failed' }, 502, 502, 'provider_http_error'],
        [{ status: 'unknown' }, 504, 502, 'provider_http_error'],
        [{ status: 'accepted' }, 500, 502, 'provider_http_error'],
        [{ status: 'new-status' }, 200, 502, 'unrecognized_provider_status'],
        [{ title: 'Bad Request' }, 400, 400, 'provider_http_error'],
        [{}, 200, 502, 'unrecognized_provider_status'],
        [[], 200, 502, 'unrecognized_provider_status'],
    ]) {
        const result = interpret(json, status);
        assert.equal(result.httpStatus, expected, JSON.stringify(json));
        assert.equal(result.failureReason, reason, JSON.stringify(json));
    }
    assert.equal(interpret({ status: 'accepted', id: 'usage-id' }, 200).providerMessageId, 'usage-id');
    assert.equal(interpret(null, 401, false).httpStatus, 400);
    assert.equal(interpret(null, 200, false).httpStatus, 502);
});
